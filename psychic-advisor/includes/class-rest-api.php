<?php
defined( 'ABSPATH' ) || exit;

/**
 * REST API endpoints for the front-end widget.
 *
 * Namespace: psychic-advisor/v1
 *
 * POST /start-contact   — Create session (online) or redirect to lead
 * POST /submit-lead     — Save lead (away state)
 * GET  /session/{id}    — Fetch session status
 * GET  /availability    — Get current Online/Away state
 */
class Psychic_Advisor_Rest_API {

    public function register_routes() {
        $ns = 'psychic-advisor/v1';

        register_rest_route( $ns, '/start-contact', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'start_contact' ),
            'permission_callback' => '__return_true',
            'args'                => array(
                'method' => array(
                    'required'          => true,
                    'sanitize_callback' => 'sanitize_text_field',
                    'validate_callback' => function( $val ) {
                        return in_array( $val, array( 'chat', 'whatsapp', 'call' ), true );
                    },
                ),
                'phone'  => array(
                    'sanitize_callback' => 'sanitize_text_field',
                    'default'           => '',
                ),
            ),
        ) );

        register_rest_route( $ns, '/submit-lead', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'submit_lead' ),
            'permission_callback' => '__return_true',
            'args'                => array(
                'method' => array(
                    'required'          => true,
                    'sanitize_callback' => 'sanitize_text_field',
                ),
                'phone'  => array(
                    'required'          => true,
                    'sanitize_callback' => 'sanitize_text_field',
                ),
            ),
        ) );

        register_rest_route( $ns, '/session/(?P<session_id>[a-f0-9\-]{36})', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_session' ),
            'permission_callback' => '__return_true',
            'args'                => array(
                'session_id' => array(
                    'sanitize_callback' => 'sanitize_text_field',
                ),
            ),
        ) );

        register_rest_route( $ns, '/availability', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_availability' ),
            'permission_callback' => '__return_true',
        ) );
    }

    // -------------------------------------------------------------------------
    // Handlers
    // -------------------------------------------------------------------------

    /**
     * POST /start-contact
     * Creates a session if online.  Rate-limited.
     */
    public function start_contact( WP_REST_Request $request ) {
        if ( $this->is_rate_limited( 'start_contact' ) ) {
            return new WP_REST_Response( array( 'error' => 'Too many requests. Please wait.' ), 429 );
        }

        $settings  = get_option( 'psychic_advisor_settings', array() );
        $available = ! empty( $settings['available'] );

        if ( ! $available ) {
            return new WP_REST_Response( array(
                'error'  => 'Advisor is currently away.',
                'away'   => true,
            ), 200 );
        }

        $method = $request->get_param( 'method' );
        $phone  = $request->get_param( 'phone' );

        $session = Psychic_Advisor_Session_Manager::create( $method, $phone );

        if ( is_wp_error( $session ) ) {
            return new WP_REST_Response( array( 'error' => $session->get_error_message() ), 400 );
        }

        $response_data = array(
            'sessionId'    => $session['session_id'],
            'status'       => $session['status'],
            'method'       => $session['method'],
            'freeEndsAt'   => $session['free_ends_at'],
            'secondsLeft'  => Psychic_Advisor_Session_Manager::seconds_remaining( $session ),
        );

        // For WhatsApp: add deep link
        if ( 'whatsapp' === $method ) {
            $wa_link = isset( $settings['whatsapp_link'] ) ? $settings['whatsapp_link'] : '';
            $response_data['whatsappLink'] = $wa_link;
        }

        // For Call: add tel link
        if ( 'call' === $method ) {
            $call_number = isset( $settings['call_number'] ) ? $settings['call_number'] : '';
            $response_data['callLink'] = 'tel:' . preg_replace( '/[^+0-9]/', '', $call_number );
        }

        return new WP_REST_Response( $response_data, 200 );
    }

    /**
     * POST /submit-lead
     * Saves lead, fires SMS. Rate-limited (anti-spam).
     */
    public function submit_lead( WP_REST_Request $request ) {
        if ( $this->is_rate_limited( 'submit_lead' ) ) {
            return new WP_REST_Response( array( 'error' => 'Too many requests. Please wait.' ), 429 );
        }

        $phone  = $request->get_param( 'phone' );
        $method = $request->get_param( 'method' );

        $lead = Psychic_Advisor_Lead_Manager::create( $phone, $method );

        if ( is_wp_error( $lead ) ) {
            return new WP_REST_Response( array( 'error' => $lead->get_error_message() ), 400 );
        }

        // Send SMS to Harmony (non-blocking — failure doesn't abort the request)
        Psychic_Advisor_SMS_Service::notify_harmony_lead( $lead );

        // Send confirmation to user
        Psychic_Advisor_SMS_Service::confirm_lead_to_user( $lead['phone'] );

        return new WP_REST_Response( array(
            'success' => true,
            'message' => "Got your message! Harmony will reach out soon.",
        ), 200 );
    }

    /**
     * GET /session/{session_id}
     */
    public function get_session( WP_REST_Request $request ) {
        $session_id = $request->get_param( 'session_id' );
        $session    = Psychic_Advisor_Session_Manager::get( $session_id );

        if ( ! $session ) {
            return new WP_REST_Response( array( 'error' => 'Session not found.' ), 404 );
        }

        $settings = get_option( 'psychic_advisor_settings', array() );

        return new WP_REST_Response( array(
            'sessionId'   => $session['session_id'],
            'status'      => $session['status'],
            'method'      => $session['method'],
            'freeEndsAt'  => $session['free_ends_at'],
            'secondsLeft' => Psychic_Advisor_Session_Manager::seconds_remaining( $session ),
            'payment'     => array(
                'min15' => isset( $settings['payment_15'] ) ? $settings['payment_15'] : '',
                'min30' => isset( $settings['payment_30'] ) ? $settings['payment_30'] : '',
                'min60' => isset( $settings['payment_60'] ) ? $settings['payment_60'] : '',
            ),
        ), 200 );
    }

    /**
     * GET /availability
     */
    public function get_availability( WP_REST_Request $request ) {
        $settings = get_option( 'psychic_advisor_settings', array() );
        return new WP_REST_Response( array(
            'available' => ! empty( $settings['available'] ),
        ), 200 );
    }

    // -------------------------------------------------------------------------
    // Rate limiting
    // -------------------------------------------------------------------------

    /**
     * Simple transient-based rate limiter (5 requests / 60 s per IP per action).
     *
     * @param string $action
     * @return bool True if limited.
     */
    private function is_rate_limited( $action ) {
        $ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'unknown';
        $key = 'pa_rate_' . $action . '_' . md5( $ip );

        $count = (int) get_transient( $key );
        if ( $count >= 5 ) {
            return true;
        }

        set_transient( $key, $count + 1, 60 );
        return false;
    }
}
