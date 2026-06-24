<?php

defined('ABSPATH') || exit;

class WebMCP_WC_Admin_Settings {

    private string $option_group = 'webmcp_wc_settings';

    public function __construct() {
        add_filter('woocommerce_get_settings_pages', [$this, 'add_settings_page']);
        add_action('admin_enqueue_scripts', [$this, 'admin_styles']);
    }

    public function add_settings_page(array $pages): array {
        $pages[] = $this;
        return $pages;
    }

    public function get_id(): string {
        return 'webmcp-wc';
    }

    public function get_label(): string {
        return __('WebMCP', 'webmcp-for-woocommerce');
    }

    public function get_sections(): array {
        return [
            '' => __('General', 'webmcp-for-woocommerce'),
        ];
    }

    public function get_settings(?string $section = ''): array {
        $settings = [
            [
                'title' => __('WebMCP for WooCommerce', 'webmcp-for-woocommerce'),
                'type' => 'title',
                'desc' => __('Configure how AI agents interact with your WooCommerce store.', 'webmcp-for-woocommerce'),
                'id' => 'webmcp_wc_section',
            ],
            [
                'title' => __('Tool Namespace', 'webmcp-for-woocommerce'),
                'desc' => __('Prefix for tool names (e.g. "shop" makes tools like "shop/search_products").', 'webmcp-for-woocommerce'),
                'id' => 'webmcp_wc_tool_prefix',
                'default' => 'shop',
                'type' => 'text',
                'css' => 'width: 200px;',
            ],
            [
                'title' => __('Enable Server-Side MCP', 'webmcp-for-woocommerce'),
                'desc' => __('Register tools via the WordPress Abilities API for server-side AI agents (Claude API, custom MCP clients).', 'webmcp-for-woocommerce'),
                'id' => 'webmcp_wc_enable_abilities',
                'default' => 'yes',
                'type' => 'checkbox',
            ],
            [
                'title' => __('Enable Client-Side WebMCP', 'webmcp-for-woocommerce'),
                'desc' => __('Inject WebMCP JavaScript for browser-based AI agents (Claude browser, ChatGPT with web search).', 'webmcp-for-woocommerce'),
                'id' => 'webmcp_wc_enable_webmcp',
                'default' => 'yes',
                'type' => 'checkbox',
            ],
            [
                'title' => __('Require Login for Purchases', 'webmcp-for-woocommerce'),
                'desc' => __('Require customer login before add_to_cart, request_quote, and contact_sales tools can execute.', 'webmcp-for-woocommerce'),
                'id' => 'webmcp_wc_require_login',
                'default' => 'yes',
                'type' => 'checkbox',
            ],
            [
                'type' => 'sectionend',
                'id' => 'webmcp_wc_section',
            ],
            [
                'title' => __('Status', 'webmcp-for-woocommerce'),
                'type' => 'title',
                'desc' => $this->render_status(),
                'id' => 'webmcp_wc_status_section',
            ],
            [
                'type' => 'sectionend',
                'id' => 'webmcp_wc_status_section',
            ],
        ];

        return $settings;
    }

    private function render_status(): string {
        $wc_version = defined('WC_VERSION') ? WC_VERSION : 'unknown';
        $mcp_enabled = get_option('woocommerce_feature_mcp_integration_enabled') === 'yes';
        $prefix = get_option('webmcp_wc_tool_prefix', 'shop');

        $statuses = [
            ['label' => 'WooCommerce Version', 'value' => $wc_version],
            ['label' => 'MCP Adapter', 'value' => $mcp_enabled ? 'Enabled' : 'Disabled'],
            ['label' => 'Abilities API Available', 'value' => function_exists('wp_register_ability') ? 'Yes' : 'No'],
            ['label' => 'Tool Namespace', 'value' => $prefix],
        ];

        $html = '<table class="widefat striped" style="max-width: 600px; margin-top: 10px;">';
        $html .= '<thead><tr><th>Check</th><th>Status</th></tr></thead><tbody>';
        foreach ($statuses as $s) {
            $color = in_array($s['value'], ['Enabled', 'Yes']) ? 'green' : '#cc0000';
            $html .= '<tr><td>' . esc_html($s['label']) . '</td><td style="color:' . $color . ';font-weight:600;">' . esc_html($s['value']) . '</td></tr>';
        }
        $html .= '</tbody></table>';

        return $html;
    }

    public function admin_styles(string $hook): void {
        if ($hook !== 'woocommerce_page_wc-settings') return;
        wp_add_inline_style('woocommerce_admin_styles', '
            .woocommerce table.form-table th label { font-weight: 600; }
        ');
    }
}
