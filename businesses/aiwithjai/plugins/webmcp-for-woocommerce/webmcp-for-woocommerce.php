<?php
/**
 * Plugin Name: WebMCP for WooCommerce
 * Plugin URI: https://aiwithjai.com/plugins/webmcp-for-woocommerce
 * Description: Registers WooCommerce shopping tools via the WordPress Abilities API and client-side WebMCP, enabling AI agents (Claude, ChatGPT, Perplexity) to browse, search, compare, and purchase products on any WooCommerce store.
 * Version: 0.1.0
 * Requires at least: 6.5
 * Requires PHP: 8.2
 * WC requires at least: 10.3
 * Author: aiwithjai
 * License: GPL v2
 * Text Domain: webmcp-for-woocommerce
 */

defined('ABSPATH') || exit;

define('WEBMCP_WC_VERSION', '0.1.0');
define('WEBMCP_WC_FILE', __FILE__);
define('WEBMCP_WC_DIR', plugin_dir_path(__FILE__));
define('WEBMCP_WC_URL', plugin_dir_url(__FILE__));

add_action('before_woocommerce_init', function () {
    if (class_exists(\Automattic\WooCommerce\Utilities\FeaturesUtil::class)) {
        \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('custom_order_tables', __FILE__, true);
    }
});

add_action('plugins_loaded', 'webmcp_wc_bootstrap');

function webmcp_wc_bootstrap(): void {
    if (!class_exists('WooCommerce')) {
        add_action('admin_notices', function () {
            echo '<div class="notice notice-warning"><p>';
            esc_html_e('WebMCP for WooCommerce requires WooCommerce 10.3 or higher.', 'webmcp-for-woocommerce');
            echo '</p></div>';
        });
        return;
    }

    require_once WEBMCP_WC_DIR . 'includes/class-product-data-provider.php';
    require_once WEBMCP_WC_DIR . 'includes/class-abilities-registry.php';
    require_once WEBMCP_WC_DIR . 'includes/class-webmcp-enqueue.php';

    new WebMCP_WC_Abilities_Registry();
    new WebMCP_WC_Enqueue();

    if (is_admin()) {
        require_once WEBMCP_WC_DIR . 'includes/class-admin-settings.php';
        new WebMCP_WC_Admin_Settings();
    }
}
