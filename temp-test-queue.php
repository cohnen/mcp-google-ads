<?php
// Manual queue test - add as Code Snippet to test queue processing
add_action('rest_api_init', function() {
    register_rest_route('aij/v1', '/test-queue', [
        'methods' => 'POST',
        'callback' => function() {
            global $wpdb;
            $table = $wpdb->prefix . 'aij_email_queue';
            
            // Process queue manually (same as shutdown hook)
            $now = current_time('mysql');
            $pending = $wpdb->get_results($wpdb->prepare("SELECT * FROM {$table} WHERE sent = 0 AND send_at <= %s LIMIT 10", $now));
            
            $results = [];
            if (!empty($pending)) {
                $emails = aij_get_sequence_emails();
                foreach ($pending as $item) {
                    if (isset($emails[$item->email_num])) {
                        $e = $emails[$item->email_num];
                        $sent = wp_mail($item->email, $e['subject'], $e['body'], ['Content-Type: text/plain; charset=UTF-8', 'From: Jairo <jairo@ai.withjai.com>']);
                        if ($sent) {
                            $wpdb->update($table, ['sent' => 1], ['id' => $item->id]);
                            $results[] = "Sent email {$item->email_num} to {$item->email}";
                        } else {
                            $results[] = "Failed to send email {$item->email_num} to {$item->email}";
                        }
                    }
                }
            }
            
            return [
                'processed' => count($results),
                'results' => $results,
                'still_pending' => $wpdb->get_var("SELECT COUNT(*) FROM {$table} WHERE sent = 0")
            ];
        },
        'permission_callback' => '__return_true',
    ]);
});

function aij_get_sequence_emails() {
    return [
        1 => ['subject' => 'Your monthly bleed breakdown is here', 'body' => "Hey,\\n\\nYou just ran the AI Employee Calculator. Here's what it found..."],
        2 => ['subject' => 'The follow-up that cost \$47,000', 'body' => "A founder I talked to last month had a deal sitting in his inbox for 3 days..."],
        3 => ['subject' => 'How a real estate agency stopped losing leads in 48 hours', 'body' => "A real estate team (12 agents) was spending 90 minutes every morning processing leads..."],
        4 => ['subject' => 'Your #1 fix, based on your calculator result', 'body' => "Based on what the calculator showed, here's what I'd fix first..."],
        5 => ['subject' => 'Ready to have this done for you?', 'body' => "Here's the deal..."],
    ];
}
?>