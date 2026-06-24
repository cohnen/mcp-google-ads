<?php
/**
 * Plugin Name: Psychic Advisors Live Reading System
 * Plugin URI:  https://example.com
 * Description: Lets visitors connect with Harmony via Chat, WhatsApp, or Call. Captures leads when away. Tracks free 3-minute sessions.
 * Version:     1.0.0
 * Author:      Your Name
 * License:     GPL-2.0+
 * Text Domain: psychic-advisor
 */

defined( 'ABSPATH' ) || exit;

// Constants
define( 'PSYCHIC_ADVISOR_VERSION', '1.0.0' );
define( 'PSYCHIC_ADVISOR_DIR', plugin_dir_path( __FILE__ ) );
define( 'PSYCHIC_ADVISOR_URL', plugin_dir_url( __FILE__ ) );
define( 'PSYCHIC_ADVISOR_PLUGIN_FILE', __FILE__ );

// Autoload classes
require_once PSYCHIC_ADVISOR_DIR . 'includes/class-database.php';
require_once PSYCHIC_ADVISOR_DIR . 'includes/class-session-manager.php';
require_once PSYCHIC_ADVISOR_DIR . 'includes/class-lead-manager.php';
require_once PSYCHIC_ADVISOR_DIR . 'includes/class-sms-service.php';
require_once PSYCHIC_ADVISOR_DIR . 'includes/class-admin.php';
require_once PSYCHIC_ADVISOR_DIR . 'includes/class-widget.php';
require_once PSYCHIC_ADVISOR_DIR . 'includes/class-rest-api.php';

// Activation / Deactivation
register_activation_hook( __FILE__, array( 'Psychic_Advisor_Database', 'install' ) );
register_deactivation_hook( __FILE__, array( 'Psychic_Advisor_Database', 'deactivate' ) );

/**
 * Boot the plugin.
 */
function psychic_advisor_boot() {
    // Admin panel
    if ( is_admin() ) {
        new Psychic_Advisor_Admin();
    }

    // Frontend widget
    new Psychic_Advisor_Widget();

    // REST API
    add_action( 'rest_api_init', array( new Psychic_Advisor_Rest_API(), 'register_routes' ) );
}
add_action( 'plugins_loaded', 'psychic_advisor_boot' );
