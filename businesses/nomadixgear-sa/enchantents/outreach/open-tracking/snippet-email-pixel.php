<?php
/**
 * Code Snippet: Email Open Tracking Pixel
 * Site: enchantents.com
 * 
 * Endpoint: /wp-json/ench/v1/track?t={token}
 * Returns: 1x1 transparent PNG
 * Logs: date, token, IP, user-agent to wp_ench_email_opens table
 *
 * Install: WordPress Admin → Code Snippets → Add New → paste this → activate
 */

add_action('rest_api_init', function () {
    register_rest_route('ench/v1', '/track', [
        'methods' => 'GET',
        'callback' => 'ench_track_email_open',
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('ench/v1', '/opens', [
        'methods' => 'GET',
        'callback' => 'ench_get_opens',
        'permission_callback' => function () {
            return current_user_can('manage_options');
        },
    ]);
});

function ench_track_email_open(WP_REST_Request $request) {
    global $wpdb;

    $token = sanitize_text_field($request->get_param('t'));
    if (empty($token) || strlen($token) > 128) {
        return ench_return_pixel();
    }

    $table = $wpdb->prefix . 'ench_email_opens';

    $charset = $wpdb->get_charset_collate();
    $sql = "CREATE TABLE IF NOT EXISTS $table (
        id bigint(20) NOT NULL AUTO_INCREMENT,
        token varchar(128) NOT NULL,
        ip varchar(45) DEFAULT '',
        ua varchar(512) DEFAULT '',
        opened_at datetime DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_token (token),
        KEY idx_opened_at (opened_at)
    ) $charset;";
    require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
    dbDelta($sql);

    $wpdb->insert($table, [
        'token' => $token,
        'ip' => $request->get_param('REMOTE_ADDR') ?: $_SERVER['REMOTE_ADDR'] ?? '',
        'ua' => substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 512),
        'opened_at' => current_time('mysql'),
    ]);

    return ench_return_pixel();
}

function ench_return_pixel() {
    header('Content-Type: image/png');
    header('Content-Length: 68');
    header('Cache-Control: no-store, no-cache, must-revalidate');
    header('Pragma: no-cache');
    header('Expires: 0');
    echo base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVQI12NgAAIABQABNjN9GQAAAABJRUEFTkSuQmCC');
    exit;
}

function ench_get_opens(WP_REST_Request $request) {
    global $wpdb;
    $table = $wpdb->prefix . 'ench_email_opens';
    $since = sanitize_text_field($request->get_param('since'));
    $where = '';
    if ($since) {
        $where = $wpdb->prepare('WHERE opened_at >= %s', $since);
    }
    $rows = $wpdb->get_results("SELECT token, ip, ua, opened_at FROM $table $where ORDER BY opened_at DESC LIMIT 500");
    return rest_ensure_response($rows);
}
