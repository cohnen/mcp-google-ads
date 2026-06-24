<?php
defined( 'ABSPATH' ) || exit;

/**
 * Admin panel: availability toggle, sessions list, leads list, settings.
 */
class Psychic_Advisor_Admin {

    public function __construct() {
        add_action( 'admin_menu', array( $this, 'register_menu' ) );
        add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
        add_action( 'wp_ajax_pa_set_availability', array( $this, 'ajax_set_availability' ) );
        add_action( 'wp_ajax_pa_start_session', array( $this, 'ajax_start_session' ) );
        add_action( 'wp_ajax_pa_end_session', array( $this, 'ajax_end_session' ) );
        add_action( 'wp_ajax_pa_send_payment_link', array( $this, 'ajax_send_payment_link' ) );
        add_action( 'wp_ajax_pa_save_settings', array( $this, 'ajax_save_settings' ) );
    }

    // -------------------------------------------------------------------------
    // Menu
    // -------------------------------------------------------------------------

    public function register_menu() {
        add_menu_page(
            'Psychic Advisor',
            'Psychic Advisor',
            'manage_options',
            'psychic-advisor',
            array( $this, 'render_dashboard' ),
            'dashicons-star-filled',
            58
        );
        add_submenu_page(
            'psychic-advisor',
            'Dashboard',
            'Dashboard',
            'manage_options',
            'psychic-advisor',
            array( $this, 'render_dashboard' )
        );
        add_submenu_page(
            'psychic-advisor',
            'Sessions',
            'Sessions',
            'manage_options',
            'psychic-advisor-sessions',
            array( $this, 'render_sessions' )
        );
        add_submenu_page(
            'psychic-advisor',
            'Leads',
            'Leads',
            'manage_options',
            'psychic-advisor-leads',
            array( $this, 'render_leads' )
        );
        add_submenu_page(
            'psychic-advisor',
            'Settings',
            'Settings',
            'manage_options',
            'psychic-advisor-settings',
            array( $this, 'render_settings' )
        );
        add_submenu_page(
            'psychic-advisor',
            'Setup Guide',
            '📖 Setup Guide',
            'manage_options',
            'psychic-advisor-guide',
            array( $this, 'render_guide' )
        );
    }

    // -------------------------------------------------------------------------
    // Assets
    // -------------------------------------------------------------------------

    public function enqueue_assets( $hook ) {
        $pages = array(
            'toplevel_page_psychic-advisor',
            'psychic-advisor_page_psychic-advisor-sessions',
            'psychic-advisor_page_psychic-advisor-leads',
            'psychic-advisor_page_psychic-advisor-settings',
            'psychic-advisor_page_psychic-advisor-guide',
        );
        if ( ! in_array( $hook, $pages, true ) ) {
            return;
        }

        wp_enqueue_style(
            'pa-admin',
            PSYCHIC_ADVISOR_URL . 'assets/css/admin.css',
            array(),
            PSYCHIC_ADVISOR_VERSION
        );

        wp_enqueue_script(
            'pa-admin',
            PSYCHIC_ADVISOR_URL . 'assets/js/admin.js',
            array( 'jquery' ),
            PSYCHIC_ADVISOR_VERSION,
            true
        );

        $settings = get_option( 'psychic_advisor_settings', array() );
        wp_localize_script( 'pa-admin', 'paAdmin', array(
            'ajaxUrl'   => admin_url( 'admin-ajax.php' ),
            'nonce'     => wp_create_nonce( 'pa_admin_nonce' ),
            'available' => ! empty( $settings['available'] ),
        ) );
    }

    // -------------------------------------------------------------------------
    // Dashboard
    // -------------------------------------------------------------------------

    public function render_dashboard() {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( 'Unauthorized' );
        }

        $settings  = get_option( 'psychic_advisor_settings', array() );
        $available = ! empty( $settings['available'] );

        // Active and pending sessions
        $active_sessions  = Psychic_Advisor_Session_Manager::list( array( 'status' => 'active', 'limit' => 10 ) );
        $pending_sessions = Psychic_Advisor_Session_Manager::list( array( 'status' => 'pending', 'limit' => 20 ) );
        $recent_leads     = Psychic_Advisor_Lead_Manager::list( array( 'limit' => 20, 'contacted' => false ) );

        include PSYCHIC_ADVISOR_DIR . 'templates/admin-dashboard.php';
    }

    // -------------------------------------------------------------------------
    // Sessions list
    // -------------------------------------------------------------------------

    public function render_sessions() {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( 'Unauthorized' );
        }
        $sessions = Psychic_Advisor_Session_Manager::list( array( 'limit' => 100 ) );
        include PSYCHIC_ADVISOR_DIR . 'templates/admin-sessions.php';
    }

    // -------------------------------------------------------------------------
    // Leads list
    // -------------------------------------------------------------------------

    public function render_leads() {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( 'Unauthorized' );
        }
        $leads = Psychic_Advisor_Lead_Manager::list( array( 'limit' => 100 ) );
        include PSYCHIC_ADVISOR_DIR . 'templates/admin-leads.php';
    }

    // -------------------------------------------------------------------------
    // Settings
    // -------------------------------------------------------------------------

    public function render_settings() {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( 'Unauthorized' );
        }
        $settings = get_option( 'psychic_advisor_settings', array() );
        include PSYCHIC_ADVISOR_DIR . 'templates/admin-settings.php';
    }

    // -------------------------------------------------------------------------
    // AJAX handlers
    // -------------------------------------------------------------------------

    /**
     * Toggle Online / Away.
     */
    public function ajax_set_availability() {
        $this->verify_nonce();

        $available = isset( $_POST['available'] ) && '1' === $_POST['available'];
        $settings  = get_option( 'psychic_advisor_settings', array() );
        $settings['available'] = $available;
        update_option( 'psychic_advisor_settings', $settings );

        wp_send_json_success( array( 'available' => $available ) );
    }

    /**
     * Start session timer (WhatsApp / Call).
     */
    public function ajax_start_session() {
        $this->verify_nonce();

        $session_id = isset( $_POST['session_id'] ) ? sanitize_text_field( $_POST['session_id'] ) : '';
        $result     = Psychic_Advisor_Session_Manager::start( $session_id );

        if ( is_wp_error( $result ) ) {
            wp_send_json_error( array( 'message' => $result->get_error_message() ) );
        }

        wp_send_json_success( $result );
    }

    /**
     * End a session.
     */
    public function ajax_end_session() {
        $this->verify_nonce();

        $session_id = isset( $_POST['session_id'] ) ? sanitize_text_field( $_POST['session_id'] ) : '';
        $result     = Psychic_Advisor_Session_Manager::end( $session_id );

        if ( is_wp_error( $result ) ) {
            wp_send_json_error( array( 'message' => $result->get_error_message() ) );
        }

        wp_send_json_success( $result );
    }

    /**
     * Send payment link via SMS.
     */
    public function ajax_send_payment_link() {
        $this->verify_nonce();

        $session_id = isset( $_POST['session_id'] ) ? sanitize_text_field( $_POST['session_id'] ) : '';
        $session    = Psychic_Advisor_Session_Manager::get( $session_id );

        if ( ! $session ) {
            wp_send_json_error( array( 'message' => 'Session not found.' ) );
        }

        $settings = get_option( 'psychic_advisor_settings', array() );
        $links    = array(
            'min15' => isset( $settings['payment_15'] ) ? $settings['payment_15'] : '',
            'min30' => isset( $settings['payment_30'] ) ? $settings['payment_30'] : '',
            'min60' => isset( $settings['payment_60'] ) ? $settings['payment_60'] : '',
        );

        $result = Psychic_Advisor_SMS_Service::send_payment_link( $session['phone'], $links );

        if ( is_wp_error( $result ) ) {
            wp_send_json_error( array( 'message' => $result->get_error_message() ) );
        }

        wp_send_json_success( array( 'message' => 'Payment link sent.' ) );
    }

    /**
     * Save plugin settings.
     */
    public function ajax_save_settings() {
        $this->verify_nonce();

        $settings = get_option( 'psychic_advisor_settings', array() );

        $fields = array(
            'harmony_phone', 'whatsapp_link', 'call_number',
            'twilio_sid', 'twilio_token', 'twilio_from',
            'payment_15', 'payment_30', 'payment_60',
        );

        foreach ( $fields as $field ) {
            if ( isset( $_POST[ $field ] ) ) {
                $settings[ $field ] = sanitize_text_field( wp_unslash( $_POST[ $field ] ) );
            }
        }

        update_option( 'psychic_advisor_settings', $settings );
        wp_send_json_success( array( 'message' => 'Settings saved.' ) );
    }

    // -------------------------------------------------------------------------
    // Guide
    // -------------------------------------------------------------------------

    public function render_guide() {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( 'Unauthorized' );
        }
        include PSYCHIC_ADVISOR_DIR . 'templates/admin-guide.php';
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    private function verify_nonce() {
        if ( ! isset( $_POST['nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['nonce'] ) ), 'pa_admin_nonce' ) ) {
            wp_send_json_error( array( 'message' => 'Security check failed.' ), 403 );
        }
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_send_json_error( array( 'message' => 'Unauthorized.' ), 403 );
        }
    }
}
