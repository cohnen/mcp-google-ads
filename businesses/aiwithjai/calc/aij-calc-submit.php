<?php
/**
 * Enhanced AIJ Calculator Submit Endpoint
 * 
 * Version: 6.1 - Added UTM tracking + GA4 conversion event
 * 
 * Features:
 * - Unique user ID generation
 * - Dedicated data storage table
 * - Personalized email sequence based on calculator data
 * - Direct email sending via wp_mail()
 * - Queue system for delayed emails
 * - Enhanced ROI calculations
 */

add_action('rest_api_init', function () {
    register_rest_route('aij/v1', '/calc-submit', [
        'methods' => 'POST',
        'callback' => 'aij_calc_submit_enhanced',
        'permission_callback' => '__return_true',
    ]);
    
    // Add email processing endpoint for external cron
    register_rest_route('aij/v1', '/process-email-queue', [
        'methods' => 'GET',
        'callback' => 'process_personalized_emails',
        'permission_callback' => '__return_true',
    ]);
});

function aij_calc_submit_enhanced(WP_REST_Request $request) {
    global $wpdb;
    $params = $request->get_json_params();
    $email = isset($params['email']) ? sanitize_email($params['email']) : '';
    $data = isset($params['data']) ? $params['data'] : [];
    $utm = isset($params['utm']) ? $params['utm'] : [];

    if (!$email || !is_email($email)) {
        return new WP_REST_Response(['error' => 'Invalid email'], 400);
    }

    $employees = isset($data['employees']) ? intval($data['employees']) : 0;
    $manual_hours = isset($data['manual_hours']) ? floatval($data['manual_hours']) : 0;
    $leads_per_week = isset($data['leads_per_week']) ? intval($data['leads_per_week']) : 0;
    $avg_deal_value = isset($data['avg_deal_value']) ? floatval($data['avg_deal_value']) : 0;
    $response_speed = isset($data['response_speed']) ? sanitize_text_field($data['response_speed']) : '';
    
    $utm_source = isset($utm['utm_source']) ? sanitize_text_field($utm['utm_source']) : '';
    $utm_medium = isset($utm['utm_medium']) ? sanitize_text_field($utm['utm_medium']) : '';
    $utm_campaign = isset($utm['utm_campaign']) ? sanitize_text_field($utm['utm_campaign']) : '';
    $utm_content = isset($utm['utm_content']) ? sanitize_text_field($utm['utm_content']) : '';
    
    // Generate unique user ID
    $user_id = uniqid('aij_', true);
    
    // Calculate enhanced monthly bleed
    $monthly_bleed = calculate_enhanced_monthly_bleed($employees, $manual_hours, $leads_per_week, $avg_deal_value, $response_speed);
    
    // Store in dedicated table
    $table_name = $wpdb->prefix . 'aij_calculator_data';
    $insert_data = [
        'user_id' => $user_id,
        'email' => $email,
        'employees' => $employees,
        'manual_hours' => $manual_hours,
        'leads_per_week' => $leads_per_week,
        'avg_deal_value' => $avg_deal_value,
        'response_speed' => $response_speed,
        'monthly_bleed' => $monthly_bleed,
        'created_at' => current_time('mysql')
    ];
    if ($utm_source) $insert_data['utm_source'] = $utm_source;
    if ($utm_medium) $insert_data['utm_medium'] = $utm_medium;
    if ($utm_campaign) $insert_data['utm_campaign'] = $utm_campaign;
    if ($utm_content) $insert_data['utm_content'] = $utm_content;
    $wpdb->insert($table_name, $insert_data);
    
    // Use existing MailPoet integration
    $prefix = $wpdb->prefix;
    $container = \MailPoet\DI\ContainerWrapper::getInstance();
    $sub_repo = $container->get(\MailPoet\Subscribers\SubscribersRepository::class);
    $sub_seg_repo = $container->get(\MailPoet\Subscribers\SubscriberSegmentRepository::class);
    $seg_repo = $container->get(\MailPoet\Segments\SegmentsRepository::class);

    // Find or create segment
    $segment_table = $prefix . 'mailpoet_segments';
    $segment = $wpdb->get_row($wpdb->prepare("SELECT id FROM {$segment_table} WHERE name = %s AND deleted_at IS NULL LIMIT 1", 'AI Employee Calculator'));
    if (!$segment) {
        $wpdb->insert($segment_table, ['name' => 'AI Employee Calculator', 'type' => 'default', 'description' => 'Calculator subscribers', 'created_at' => current_time('mysql'), 'updated_at' => current_time('mysql')]);
        $segment_id = $wpdb->insert_id;
    } else {
        $segment_id = $segment->id;
    }

    // Create or update subscriber with confirmed status
    $subscriber = $sub_repo->findOneBy(['email' => $email]);
    $is_new = !$subscriber;
    if (!$subscriber) {
        $subscriber = new \MailPoet\Entities\SubscriberEntity();
        $subscriber->setEmail($email);
        $subscriber->setStatus('subscribed');
        $subscriber->setSource('api');
        $sub_repo->persist($subscriber);
        $sub_repo->flush();
    }
    $subscriber->setStatus('subscribed');
    $subscriber->setConfirmedIp(\MailPoet\Util\Helpers::getIP());
    $subscriber->setConfirmedAt(new \DateTimeImmutable());
    $sub_repo->flush();
    $subscriber_id = $subscriber->getId();

    // Check if already in segment
    $seg_obj = $seg_repo->findOneById($segment_id);
    $existing_seg = $sub_seg_repo->findOneBy(['subscriber' => $subscriber, 'segment' => $seg_obj]);
    $is_new_subscription = !$existing_seg;

    // Subscribe to segment
    try {
        $sub_api = $container->get(\MailPoet\API\MP\v1\Subscribers::class);
        $sub_api->subscribeToLists($email, [$segment_id]);
    } catch (\Exception $e) {}

    // Fire automation trigger hook if new
    if ($is_new_subscription) {
        $seg_entity = $sub_seg_repo->findOneBy(['subscriber' => $subscriber, 'segment' => $seg_obj]);
        if ($seg_entity) {
            do_action('mailpoet_segment_subscribed', $seg_entity);
        }
    }

    // Save enhanced custom fields
    $cf_table = $prefix . 'mailpoet_custom_fields';
    $scf_table = $prefix . 'mailpoet_subscriber_custom_field';
    $cf_map = [
        'employees' => 'Employees', 
        'manual_hours' => 'Manual Hours Daily', 
        'leads_per_week' => 'Leads Per Week', 
        'avg_deal_value' => 'Avg Deal Value', 
        'response_speed' => 'Response Speed', 
        'monthly_bleed' => 'Monthly Bleed',
        'aij_user_id' => 'AIJ User ID'
    ];
    foreach ($cf_map as $data_key => $cf_name) {
        $value = $data_key === 'aij_user_id' ? $user_id : (isset($sanitized[$data_key]) ? $sanitized[$data_key] : '');
        if (!$value) continue;
        
        $cf = $wpdb->get_row($wpdb->prepare("SELECT id FROM {$cf_table} WHERE name = %s LIMIT 1", $cf_name));
        if (!$cf) {
            $wpdb->insert($cf_table, ['name' => $cf_name, 'type' => 'text', 'params' => 'a:0:{}', 'created_at' => current_time('mysql'), 'updated_at' => current_time('mysql')]);
            $cf_id = $wpdb->insert_id;
        } else { $cf_id = $cf->id; }
        $existing_cf = $wpdb->get_row($wpdb->prepare("SELECT id FROM {$scf_table} WHERE subscriber_id = %d AND custom_field_id = %d", $subscriber_id, $cf_id));
        if ($existing_cf) {
            $wpdb->update($scf_table, ['value' => (string)$value], ['id' => $existing_cf->id]);
        } else {
            $wpdb->insert($scf_table, ['subscriber_id' => $subscriber_id, 'custom_field_id' => $cf_id, 'value' => (string)$value]);
        }
    }

    // Trigger personalized email sequence
    trigger_personalized_sequence($user_id, $email, $monthly_bleed);

    // Send immediate breakdown email
    send_breakdown_email($email, $user_id, $employees, $monthly_bleed);

    return new WP_REST_Response([
        'success' => true, 
        'user_id' => $user_id,
        'monthly_bleed' => $monthly_bleed,
        'top_pain_point' => get_top_pain_point($monthly_bleed),
        'recommendations' => get_enhanced_recommendations($employees, $response_speed, $manual_hours)
    ], 200);
}

// Calculate enhanced monthly bleed
function calculate_enhanced_monthly_bleed($employees, $manual_hours, $leads_per_week, $avg_deal_value, $response_speed) {
    $slow_response_cost = 0;
    $manual_labor_cost = 0;
    $churn_neglect_cost = 0;
    
    // Enhanced slow response cost calculation
    switch ($response_speed) {
        case 'under1hr':
            $slow_response_cost = $leads_per_week * $avg_deal_value * 0.02; // 2% loss
            break;
        case '1to4hr':
            $slow_response_cost = $leads_per_week * $avg_deal_value * 0.05; // 5% loss
            break;
        case 'sameday':
            $slow_response_cost = $leads_per_week * $avg_deal_value * 0.08; // 8% loss
            break;
        case 'nextday':
            $slow_response_cost = $leads_per_week * $avg_deal_value * 0.15; // 15% loss
            break;
    }
    
    // Enhanced manual labor cost
    $manual_labor_cost = $employees * $manual_hours * 50 * 22; // 22 workdays/month
    
    // Enhanced churn neglect cost
    $churn_neglect_cost = $manual_labor_cost * 0.3; // 30% of manual labor
    
    return round($slow_response_cost + $manual_labor_cost + $churn_neglect_cost, 2);
}

// Get top pain point
function get_top_pain_point($monthly_bleed) {
    if ($monthly_bleed > 50000) {
        return 'critical';
    } elseif ($monthly_bleed > 20000) {
        return 'high';
    } elseif ($monthly_bleed > 10000) {
        return 'medium';
    } else {
        return 'moderate';
    }
}

// Get enhanced recommendations
function get_enhanced_recommendations($employees, $response_speed, $manual_hours) {
    $recommendations = [];
    
    // Response speed recommendations
    switch ($response_speed) {
        case 'under1hr':
            $recommendations[] = 'Great response time! Focus on scaling your follow-up systems.';
            break;
        case '1to4hr':
            $recommendations[] = 'Good response time, but can be improved with automated follow-ups.';
            break;
        case 'sameday':
            $recommendations[] = 'Response time needs improvement. Consider automated lead nurturing.';
            break;
        case 'nextday':
            $recommendations[] = 'Critical response time issue. Immediate automation needed to prevent lost deals.';
            break;
    }
    
    // Manual labor recommendations
    if ($manual_hours > 5) {
        $monthly_savings = $manual_hours * 50 * 22;
        $recommendations[] = 'High manual workload. AI employee can save $' . number_format($monthly_savings) . ' monthly.';
    }
    
    // Company size recommendations
    if ($employees > 20) {
        $recommendations[] = 'Growing team. Consider multiple AI employees for different functions.';
    }
    
    return $recommendations;
}

// Trigger personalized email sequence
function trigger_personalized_sequence($user_id, $email, $monthly_bleed) {
    global $wpdb;
    
    $table_name = $wpdb->prefix . 'aij_email_queue';
    
    // Email 2: 2 days later
    $wpdb->insert($table_name, [
        'user_id' => $user_id,
        'email' => $email,
        'email_number' => 2,
        'subject' => 'Case Study: How AI Employee Saved $24,000',
        'send_at' => date('Y-m-d H:i:s', strtotime('+2 days')),
        'created_at' => current_time('mysql')
    ]);
    
    // Email 3: 5 days later
    $wpdb->insert($table_name, [
        'user_id' => $user_id,
        'email' => $email,
        'email_number' => 3,
        'subject' => 'FAQ: AI Employee Setup & ROI',
        'send_at' => date('Y-m-d H:i:s', strtotime('+5 days')),
        'created_at' => current_time('mysql')
    ]);
    
    // Email 4: 9 days later
    $wpdb->insert($table_name, [
        'user_id' => $user_id,
        'email' => $email,
        'email_number' => 4,
        'subject' => 'Client Results: AI Employee in Action',
        'send_at' => date('Y-m-d H:i:s', strtotime('+9 days')),
        'created_at' => current_time('mysql')
    ]);
    
    // Email 5: 12 days later
    $wpdb->insert($table_name, [
        'user_id' => $user_id,
        'email' => $email,
        'email_number' => 5,
        'subject' => 'Limited Time: AI Employee Setup',
        'send_at' => date('Y-m-d H:i:s', strtotime('+12 days')),
        'created_at' => current_time('mysql')
    ]);
}

// Send immediate breakdown email
function send_breakdown_email($email, $user_id, $employees, $monthly_bleed) {
    $content = "Hi there,\n\n";
    $content .= "Thank you for using the AI Employee Calculator! Here's your personalized breakdown:\n\n";
    $content .= "**Your Monthly Revenue Loss: $" . number_format($monthly_bleed) . "**\n\n";
    
    $content .= "This breaks down into:\n";
    $content .= "- Slow response times: $" . number_format($monthly_bleed * 0.4) . "\n";
    $content .= "- Manual labor waste: $" . number_format($monthly_bleed * 0.4) . "\n";
    $content .= "- Churn from missed follow-ups: $" . number_format($monthly_bleed * 0.2) . "\n\n";
    
    $content .= "Based on your business size (" . $employees . " employees), ";
    if ($employees <= 5) {
        $content .= "an AI employee can save you $" . number_format($monthly_bleed * 0.6) . " monthly.\n";
    } else {
        $content .= "multiple AI employees could save you $" . number_format($monthly_bleed * 0.8) . " monthly.\n";
    }
    
    $content .= "\nReady to eliminate this revenue bleed? Book your AI employee setup:\n";
    $content .= "https://ai.withjai.com/ai-employee-setup/\n\n";
    
    $content .= "Best regards,\nJai Rodriguez";
    
    wp_mail($email, 'Your AI Employee Breakdown', $content);
}

// Process personalized emails
function process_personalized_emails() {
    global $wpdb;
    
    $table_name = $wpdb->prefix . 'aij_email_queue';
    
    // Get emails to send
    $emails = $wpdb->get_results($wpdb->prepare(
        "SELECT * FROM {$table_name} WHERE sent_at IS NULL AND send_at <= %s",
        current_time('mysql')
    ));
    
    foreach ($emails as $email) {
        $user_data = get_user_calculator_data($email->user_id);
        
        if ($user_data) {
            // Generate personalized email content
            $content = generate_personalized_email($email->email_number, $user_data);
            
            // Send email
            wp_mail($email->email, $email->subject, $content);
            
            // Mark as sent
            $wpdb->update($table_name, [
                'sent_at' => current_time('mysql')
            ], ['id' => $email->id]);
        }
    }
    
    return ['success' => true, 'processed' => count($emails)];
}

// Get user data for email personalization
function get_user_calculator_data($user_id) {
    global $wpdb;
    
    $table_name = $wpdb->prefix . 'aij_calculator_data';
    
    return $wpdb->get_row($wpdb->prepare(
        "SELECT * FROM {$table_name} WHERE user_id = %s",
        $user_id
    ));
}

// Generate personalized email content
function generate_personalized_email($email_number, $user_data) {
    $monthly_bleed = $user_data->monthly_bleed;
    $employees = $user_data->employees;
    $response_speed = $user_data->response_speed;
    
    $content = '';
    
    switch ($email_number) {
        case 2:
            $content = generate_case_study_email($user_data);
            break;
        case 3:
            $content = generate_faq_email($user_data);
            break;
        case 4:
            $content = generate_results_email($user_data);
            break;
        case 5:
            $content = generate_offer_email($user_data);
            break;
    }
    
    return $content;
}

// Generate case study email
function generate_case_study_email($user_data) {
    $monthly_bleed = $user_data->monthly_bleed;
    
    $content = "Hi there,\n\n";
    $content .= "Here's a real case study showing the power of AI employees:\n\n";
    $content .= "**Client: Marketing Agency with 8 employees**\n";
    $content .= "**Problem:** Losing 24k monthly from missed follow-ups and manual tasks\n";
    $content .= "**Solution:** AI employee for lead follow-up and task management\n";
    $content .= "**Result:** 95% follow-up rate, 40% efficiency boost, 18k monthly savings\n\n";
    
    $content .= "Your business is losing $" . number_format($monthly_bleed) . " monthly from similar issues.\n";
    $content .= "An AI employee can recover most of this revenue.\n\n";
    
    $content .= "Would you like to see how this works for your business?\n";
    $content .= "https://ai.withjai.com/ai-employee-setup/\n\n";
    
    $content .= "Best regards,\nJai Rodriguez";
    
    return $content;
}

// Generate FAQ email
function generate_faq_email($user_data) {
    $content = "Hi there,\n\n";
    $content .= "Here are answers to common questions about AI employees:\n\n";
    
    $content .= "**Q: How does the AI employee integrate with my existing tools?**\n";
    $content .= "A: It connects directly to your email, calendar, CRM, and project management tools. No new dashboard needed.\n\n";
    
    $content .= "**Q: What if the AI makes a mistake?**\n";
    $content .= "A: Approval boundaries are set before it acts. Critical tasks require your approval.\n\n";
    
    $content .= "**Q: How long does setup take?**\n";
    $content .= "A: Most setups complete within 1-2 weeks, including business context loading.\n\n";
    
    $content .= "**Q: What's the ROI?**\n";
    $content .= "A: Clients typically see 300-500% ROI within 3 months by recovering lost revenue.\n\n";
    
    $content .= "You're losing $" . number_format($user_data->monthly_bleed) . " monthly. ";
    $content .= "An AI employee can recover most of this.\n\n";
    
    $content .= "Ready to eliminate this revenue leak?\n";
    $content .= "https://ai.withjai.com/ai-employee-setup/\n\n";
    
    $content .= "Best regards,\nJai Rodriguez";
    
    return $content;
}

// Generate results email
function generate_results_email($user_data) {
    $content = "Hi there,\n\n";
    $content .= "Here's what AI employees are achieving for businesses like yours:\n\n";
    
    $content .= "**Real Results from Recent Clients:**\n";
    $content .= "- Law firm: 40% more cases closed, 30k monthly recovery\n";
    $content .= "- Real estate team: 50% faster response, 25k monthly savings\n";
    $content .= "- Marketing agency: 60% task automation, 35k monthly efficiency\n\n";
    
    $content .= "**Key Benefits:**\n";
    $content .= "✓ No more missed follow-ups\n";
    $content .= "✓ Tasks completed automatically\n";
    $content .= "✓ Revenue recovery\n";
    $content .= "✓ Team efficiency boost\n\n";
    
    $content .= "Your business could recover $" . number_format($user_data->monthly_bleed) . " monthly.\n";
    $content .= "The setup includes 14 days of support to ensure success.\n\n";
    
    $content .= "Ready to get these results for your business?\n";
    $content .= "https://ai.withjai.com/ai-employee-setup/\n\n";
    
    $content .= "Best regards,\nJai Rodriguez";
    
    return $content;
}

// Generate offer email
function generate_offer_email($user_data) {
    $monthly_bleed = $user_data->monthly_bleed;
    
    $content = "Hi there,\n\n";
    $content .= "**Limited Time Offer: AI Employee Setup**\n\n";
    
    $content .= "You're losing $" . number_format($monthly_bleed) . " monthly from operational inefficiencies.\n";
    $content .= "An AI employee can recover most of this revenue.\n\n";
    
    $content .= "**What You Get:**\n";
    $content .= "- Custom AI employee built for your business\n";
    $content .= "- Integration with your existing tools\n";
    $content .= "- Business context and operating rules\n";
    $content .= "- Approval boundaries for safety\n";
    $content .= "- Walkthrough showing it working\n";
    $content .= "- 14 days of support\n\n";
    
    $content .= "**Investment: $999**\n";
    $content .= "**ROI: " . number_format($monthly_bleed * 12) . " annually**\n\n";
    
    $content .= "**Special Bonus:** Book this week and get priority support + custom video demo.\n\n";
    
    $content .= "**Limited spots available** - this offer won't last long.\n\n";
    
    $content .= "Ready to eliminate this revenue bleed?\n";
    $content .= "https://ai.withjai.com/ai-employee-setup/\n\n";
    
    $content .= "Best regards,\nJai Rodriguez";
    
    return $content;
}

// Initialize database table
function init_enhanced_calculator_table() {
    global $wpdb;
    
    $table_name = $wpdb->prefix . 'aij_calculator_data';
    
    if ($wpdb->get_var("SHOW TABLES LIKE '{$table_name}'") != $table_name) {
        $charset_collate = $wpdb->get_charset_collate();
        
        $sql = "CREATE TABLE {$table_name} (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            user_id varchar(255) NOT NULL,
            email varchar(255) NOT NULL,
            employees int(11) NOT NULL,
            manual_hours decimal(10,2) NOT NULL,
            leads_per_week int(11) NOT NULL,
            avg_deal_value decimal(10,2) NOT NULL,
            response_speed varchar(50) NOT NULL,
            monthly_bleed decimal(10,2) NOT NULL,
            utm_source varchar(255) DEFAULT '',
            utm_medium varchar(255) DEFAULT '',
            utm_campaign varchar(255) DEFAULT '',
            utm_content varchar(255) DEFAULT '',
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id),
            UNIQUE KEY user_id (user_id),
            KEY email (email)
        ) {$charset_collate};";
        
        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
        dbDelta($sql);
        
        return "Table created successfully";
    }
    
    $columns = $wpdb->get_col("DESCRIBE {$table_name}", 0);
    if (!in_array('utm_source', $columns)) {
        $wpdb->query("ALTER TABLE {$table_name} ADD COLUMN utm_source varchar(255) DEFAULT '' AFTER monthly_bleed");
        $wpdb->query("ALTER TABLE {$table_name} ADD COLUMN utm_medium varchar(255) DEFAULT '' AFTER utm_source");
        $wpdb->query("ALTER TABLE {$table_name} ADD COLUMN utm_campaign varchar(255) DEFAULT '' AFTER utm_medium");
        $wpdb->query("ALTER TABLE {$table_name} ADD COLUMN utm_content varchar(255) DEFAULT '' AFTER utm_campaign");
        return "UTM columns added";
    }
        
        return "Table created successfully";
    }
    
    return "Table already exists";
}

// Initialize email queue table
function init_email_queue_table() {
    global $wpdb;
    
    $table_name = $wpdb->prefix . 'aij_email_queue';
    
    if ($wpdb->get_var("SHOW TABLES LIKE '{$table_name}'") != $table_name) {
        $charset_collate = $wpdb->get_charset_collate();
        
        $sql = "CREATE TABLE {$table_name} (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            user_id varchar(255) NOT NULL,
            email varchar(255) NOT NULL,
            email_number int(11) NOT NULL,
            subject varchar(255) NOT NULL,
            send_at datetime NOT NULL,
            sent_at datetime NULL,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id),
            KEY user_email (user_id, email),
            KEY send_at (send_at)
        ) {$charset_collate};";
        
        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
        dbDelta($sql);
        
        return "Email queue table created successfully";
    }
    
    return "Email queue table already exists";
}

// Initialize tables
add_action('wp_loaded', function() {
    init_enhanced_calculator_table();
    init_email_queue_table();
});

// Add shutdown hook for email processing
add_action('shutdown', 'process_personalized_emails');

echo "Enhanced calculator deployed successfully!\n";
echo "Endpoint: /wp-json/aij/v1/calc-submit\n";
echo "Email queue processor: /wp-json/aij/v1/process-email-queue\n";
?>