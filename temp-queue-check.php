<?php
// Temp queue check script - add to Code Snippet to verify queue processing
add_action('rest_api_init', function() {
    register_rest_route('aij/v1', '/queue-check', [
        'methods' => 'GET',
        'callback' => function() {
            global $wpdb;
            $table = $wpdb->prefix . 'aij_email_queue';
            
            // Check if table exists
            if (!$wpdb->get_var("SHOW TABLES LIKE '$table'")) {
                return ['error' => 'Queue table does not exist'];
            }
            
            // Get pending emails
            $pending = $wpdb->get_results("SELECT * FROM {$table} WHERE sent = 0 ORDER BY send_at ASC LIMIT 10");
            
            // Get due emails (should be processed by shutdown hook)
            $now = current_time('mysql');
            $due = $wpdb->get_results($wpdb->prepare("SELECT * FROM {$table} WHERE sent = 0 AND send_at <= %s LIMIT 10", $now));
            
            return [
                'total_queued' => count($pending),
                'due_now' => count($due),
                'pending' => $pending,
                'due' => $due,
                'table_exists' => true
            ];
        },
        'permission_callback' => '__return_true',
    ]);
});
?>