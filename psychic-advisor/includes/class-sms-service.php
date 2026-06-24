<?php
defined( 'ABSPATH' ) || exit;

/**
 * Sends SMS via Twilio REST API.
 *
 * Settings required (stored in psychic_advisor_settings):
 *   twilio_sid   - Account SID
 *   twilio_token - Auth token
 *   twilio_from  - Twilio phone number (E.164)
 */
class Psychic_Advisor_SMS_Service {

    /**
     * Send an SMS message.
     *
     * @param string $to      Destination phone in E.164 format (+1XXXXXXXXXX)
     * @param string $message Message body
     * @return true|WP_Error
     */
    public static function send( $to, $message ) {
        $settings = get_option( 'psychic_advisor_settings', array() );

        $sid   = isset( $settings['twilio_sid'] )   ? trim( $settings['twilio_sid'] )   : '';
        $token = isset( $settings['twilio_token'] ) ? trim( $settings['twilio_token'] ) : '';
        $from  = isset( $settings['twilio_from'] )  ? trim( $settings['twilio_from'] )  : '';

        if ( ! $sid || ! $token || ! $from ) {
            self::log( 'SMS skipped — Twilio credentials not configured. To: ' . $to . ' | Msg: ' . $message );
            // Return true so the workflow continues even without SMS configured
            return true;
        }

        $url = 'https://api.twilio.com/2010-04-01/Accounts/' . $sid . '/Messages.json';

        $response = wp_remote_post( $url, array(
            'headers' => array(
                'Authorization' => 'Basic ' . base64_encode( $sid . ':' . $token ),
                'Content-Type'  => 'application/x-www-form-urlencoded',
            ),
            'body'    => array(
                'To'   => $to,
                'From' => $from,
                'Body' => $message,
            ),
            'timeout' => 15,
        ) );

        if ( is_wp_error( $response ) ) {
            self::log( 'SMS WP_Error: ' . $response->get_error_message() . ' | To: ' . $to );
            return $response;
        }

        $code = wp_remote_retrieve_response_code( $response );
        if ( $code < 200 || $code >= 300 ) {
            $body = wp_remote_retrieve_body( $response );
            self::log( 'SMS HTTP ' . $code . ' | To: ' . $to . ' | Response: ' . $body );
            return new WP_Error( 'sms_failed', 'Twilio returned HTTP ' . $code );
        }

        self::log( 'SMS sent OK | To: ' . $to );
        return true;
    }

    /**
     * Notify Harmony of a new lead.
     *
     * @param array $lead
     * @return true|WP_Error
     */
    public static function notify_harmony_lead( $lead ) {
        $settings = get_option( 'psychic_advisor_settings', array() );
        $harmony  = isset( $settings['harmony_phone'] ) ? trim( $settings['harmony_phone'] ) : '';

        if ( ! $harmony ) {
            self::log( 'notify_harmony_lead skipped — harmony_phone not set.' );
            return true;
        }

        $message = sprintf(
            "New reading request\nPhone: %s\nMethod: %s",
            $lead['phone'],
            strtoupper( $lead['method'] )
        );

        return self::send( $harmony, $message );
    }

    /**
     * Send confirmation SMS to user after lead capture.
     *
     * @param string $phone
     * @return true|WP_Error
     */
    public static function confirm_lead_to_user( $phone ) {
        $message = "Got your message ✨\nI'll reach out as soon as I'm ready. — Harmony";
        return self::send( $phone, $message );
    }

    /**
     * Send payment link to user after free period expires.
     *
     * @param string $phone
     * @param array  $payment_links  Keys: min15, min30, min60
     * @return true|WP_Error
     */
    public static function send_payment_link( $phone, $payment_links ) {
        $lines = array( "We can keep going here if you'd like:" );

        if ( ! empty( $payment_links['min15'] ) ) {
            $lines[] = '15 min $33 → ' . $payment_links['min15'];
        }
        if ( ! empty( $payment_links['min30'] ) ) {
            $lines[] = '30 min $55 → ' . $payment_links['min30'];
        }
        if ( ! empty( $payment_links['min60'] ) ) {
            $lines[] = '60 min $99 → ' . $payment_links['min60'];
        }

        return self::send( $phone, implode( "\n", $lines ) );
    }

    /**
     * Simple log helper — writes to WordPress debug log.
     *
     * @param string $message
     */
    private static function log( $message ) {
        if ( defined( 'WP_DEBUG_LOG' ) && WP_DEBUG_LOG ) {
            error_log( '[PsychicAdvisor SMS] ' . $message );
        }
    }
}
