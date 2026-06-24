<?php
// Test enhanced calculator functionality directly

// Mock WordPress environment
if (!defined('ABSPATH')) {
    define('ABSPATH', '/Users/clawdbot/clawd/');
}

// Mock global variables
global $wpdb;

// Mock database functions
$wpdb = new stdClass();
$wpdb->prefix = 'wp_';
$wpdb->get_var = function($query) {
    return false; // Table doesn't exist yet
};
$wpdb->get_charset_collate = function() {
    return 'utf8mb4_unicode_ci';
};

// Mock WordPress functions
function current_time($format = 'mysql') {
    return '2026-05-25 23:51:24';
}

function wp_mail($to, $subject, $message) {
    echo "Email sent to: $to\n";
    echo "Subject: $subject\n";
    echo "Message: $message\n";
    echo "---\n";
    return true;
}

function rest_ensure_response($data) {
    return $data;
}

function add_action($hook, $callback) {
    echo "Action added: $hook\n";
}

// Include the enhanced calculator code
require_once('skills/mailpoet-automation-bypass/simple-deployment.php');

echo "Enhanced calculator test complete!\n";
?>