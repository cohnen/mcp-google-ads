<?php
defined( 'ABSPATH' ) || exit;

/**
 * Front-end shortcode widget.
 *
 * Usage: [harmony_advisor]
 *
 * The widget renders differently based on availability:
 *   Online → Chat / WhatsApp / Call buttons
 *   Away   → Phone number capture form
 */
class Psychic_Advisor_Widget {

    public function __construct() {
        add_shortcode( 'harmony_advisor', array( $this, 'render' ) );
        add_action( 'wp_enqueue_scripts', array( $this, 'enqueue_assets' ) );
    }

    // -------------------------------------------------------------------------
    // Assets
    // -------------------------------------------------------------------------

    public function enqueue_assets() {
        wp_enqueue_style(
            'pa-widget',
            PSYCHIC_ADVISOR_URL . 'assets/css/widget.css',
            array(),
            PSYCHIC_ADVISOR_VERSION
        );

        wp_enqueue_script(
            'pa-widget',
            PSYCHIC_ADVISOR_URL . 'assets/js/widget.js',
            array( 'jquery' ),
            PSYCHIC_ADVISOR_VERSION,
            true
        );

        $settings = get_option( 'psychic_advisor_settings', array() );

        wp_localize_script( 'pa-widget', 'paWidget', array(
            'restUrl'    => esc_url_raw( rest_url( 'psychic-advisor/v1' ) ),
            'nonce'      => wp_create_nonce( 'wp_rest' ),
            'available'  => ! empty( $settings['available'] ),
            'payment'    => array(
                'min15' => isset( $settings['payment_15'] ) ? esc_url( $settings['payment_15'] ) : '',
                'min30' => isset( $settings['payment_30'] ) ? esc_url( $settings['payment_30'] ) : '',
                'min60' => isset( $settings['payment_60'] ) ? esc_url( $settings['payment_60'] ) : '',
            ),
        ) );
    }

    // -------------------------------------------------------------------------
    // Shortcode output
    // -------------------------------------------------------------------------

    public function render( $atts ) {
        $settings  = get_option( 'psychic_advisor_settings', array() );
        $available = ! empty( $settings['available'] );

        ob_start();
        include PSYCHIC_ADVISOR_DIR . 'templates/widget.php';
        return ob_get_clean();
    }
}
