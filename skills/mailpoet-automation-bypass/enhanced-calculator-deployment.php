<?php
/**
 * Enhanced Calculator Deployment Script
 * 
 * This script deploys the enhanced calculator with:
 * - Unique user ID generation
 * - Dedicated data storage table
 * - Personalized email sequence
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

// Create dedicated table if it doesn't exist
function create_enhanced_calculator_table() {
    global $wpdb;
    
    $table_name = $wpdb->prefix . 'aij_calculator_data';
    
    if ($wpdb->get_var("SHOW TABLES LIKE '$table_name'") != $table_name) {
        $charset_collate = $wpdb->get_charset_collate();
        
        $sql = "CREATE TABLE $table_name (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            user_id varchar(255) NOT NULL,
            email varchar(255) NOT NULL,
            employees int(11) NOT NULL,
            manual_hours decimal(10,2) NOT NULL,
            leads_per_week int(11) NOT NULL,
            avg_deal_value decimal(10,2) NOT NULL,
            response_speed varchar(50) NOT NULL,
            monthly_bleed decimal(10,2) NOT NULL,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id),
            UNIQUE KEY user_id (user_id),
            KEY email (email)
        ) $charset_collate;";
        
        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
        dbDelta($sql);
        
        return "Table created successfully";
    }
    
    return "Table already exists";
}

// Add MailPoet custom field for user ID
function add_mailpoet_user_id_field() {
    $custom_fields = get_option('mailpoet_custom_fields', []);
    
    $new_field = [
        'name' => 'aij_user_id',
        'type' => 'text',
        'label' => 'AIJ User ID',
        'params' => [
            'unique' => true,
            'readonly' => true
        ]
    ];
    
    // Check if field already exists
    $field_exists = false;
    foreach ($custom_fields as $field) {
        if ($field['name'] === 'aij_user_id') {
            $field_exists = true;
            break;
        }
    }
    
    if (!$field_exists) {
        $custom_fields[] = $new_field;
        update_option('mailpoet_custom_fields', $custom_fields);
        return "User ID field added successfully";
    }
    
    return "User ID field already exists";
}

// Enhanced calculator endpoint
function enhanced_calculator_endpoint($request) {
    global $wpdb;
    
    $params = $request->get_params();
    
    // Basic validation
    if (empty($params['email']) || !is_email($params['email'])) {
        return new WP_Error('invalid_email', 'Valid email required', ['status' => 400]);
    }
    
    // Sanitize data
    $email = sanitize_email($params['email']);
    $employees = !empty($params['employees']) ? intval($params['employees']) : 0;
    $manual_hours = !empty($params['manual_hours']) ? floatval($params['manual_hours']) : 0;
    $leads_per_week = !empty($params['leads_per_week']) ? intval($params['leads_per_week']) : 0;
    $avg_deal_value = !empty($params['avg_deal_value']) ? floatval($params['avg_deal_value']) : 0;
    $response_speed = !empty($params['response_speed']) ? sanitize_text_field($params['response_speed']) : '';
    
    // Generate unique user ID
    $user_id = uniqid('aij_', true);
    
    // Calculate monthly bleed
    $monthly_bleed = calculate_monthly_bleed($employees, $manual_hours, $leads_per_week, $avg_deal_value, $response_speed);
    
    // Store in dedicated table
    $table_name = $wpdb->prefix . 'aij_calculator_data';
    $wpdb->insert($table_name, [
        'user_id' => $user_id,
        'email' => $email,
        'employees' => $employees,
        'manual_hours' => $manual_hours,
        'leads_per_week' => $leads_per_week,
        'avg_deal_value' => $avg_deal_value,
        'response_speed' => $response_speed,
        'monthly_bleed' => $monthly_bleed
    ]);
    
    // Get MailPoet segment
    $segment_id = get_segment_id();
    if (!$segment_id) {
        return new WP_Error('segment_not_found', 'Calculator segment not found', ['status' => 500]);
    }
    
    // Create or update subscriber
    $subscriber_data = [
        'email' => $email,
        'status' => 'subscribed',
        'first_name' => '',
        'last_name' => '',
        'confirmed_ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
        'confirmed_at' => current_time('mysql'),
        'source' => 'ai_calculator'
    ];
    
    // Add user ID to custom fields
    $custom_fields = [
        'aij_user_id' => $user_id,
        'Employees' => $employees,
        'Manual Hours Daily' => $manual_hours,
        'Leads Per Week' => $leads_per_week,
        'Avg Deal Value' => $avg_deal_value,
        'Response Speed' => $response_speed,
        'Monthly Bleed' => $monthly_bleed
    ];
    
    // Handle subscriber creation/update
    $subscriber_id = handle_subscriber($subscriber_data, $custom_fields);
    
    if (!$subscriber_id) {
        return new WP_Error('subscriber_error', 'Failed to create subscriber', ['status' => 500]);
    }
    
    // Add to segment
    add_subscriber_to_segment($subscriber_id, $segment_id);
    
    // Trigger personalized email sequence
    trigger_personalized_sequence($user_id, $email);
    
    return rest_ensure_response([
        'success' => true,
        'user_id' => $user_id,
        'monthly_bleed' => $monthly_bleed,
        'top_pain_point' => get_top_pain_point($monthly_bleed),
        'recommendations' => get_recommendations($employees, $response_speed, $manual_hours)
    ]);
}

// Calculate monthly bleed
function calculate_monthly_bleed($employees, $manual_hours, $leads_per_week, $avg_deal_value, $response_speed) {
    $slow_response_cost = 0;
    $manual_labor_cost = 0;
    $churn_neglect_cost = 0;
    
    // Calculate slow response cost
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
    
    // Calculate manual labor cost (assuming $50/hr average)
    $manual_labor_cost = $employees * $manual_hours * 50 * 22; // 22 workdays/month
    
    // Calculate churn neglect cost (based on manual hours)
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

// Get personalized recommendations
function get_recommendations($employees, $response_speed, $manual_hours) {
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
        $recommendations[] = 'High manual workload. AI employee can save ' . ($manual_hours * 50 * 22) . ' monthly.';
    }
    
    // Company size recommendations
    if ($employees > 20) {
        $recommendations[] = 'Growing team. Consider multiple AI employees for different functions.';
    }
    
    return $recommendations;
}

// Trigger personalized email sequence
function trigger_personalized_sequence($user_id, $email) {
    global $wpdb;
    
    $table_name = $wpdb->prefix . 'aij_email_queue';
    
    // Email 1: Immediate breakdown
    $wpdb->insert($table_name, [
        'user_id' => $user_id,
        'email' => $email,
        'email_number' => 1,
        'subject' => 'Your AI Employee Breakdown',
        'send_at' => current_time('mysql'),
        'created_at' => current_time('mysql')
    ]);
    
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

// Process personalized emails
function process_personalized_emails() {
    global $wpdb;
    
    $table_name = $wpdb->prefix . 'aij_email_queue';
    
    // Get emails to send
    $emails = $wpdb->get_results($wpdb->prepare(
        "SELECT * FROM $table_name WHERE sent_at IS NULL AND send_at <= %s",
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
}

// Get user data for email personalization
function get_user_calculator_data($user_id) {
    global $wpdb;
    
    $table_name = $wpdb->prefix . 'aij_calculator_data';
    
    return $wpdb->get_row($wpdb->prepare(
        "SELECT * FROM $table_name WHERE user_id = %s",
        $user_id
    ));
}

// Generate personalized email content
function generate_personalized_email($email_number, $user_data) {
    $monthly_bleed = $user_data->monthly_bleed;
    $employees = $user_data->employees;
    $response_speed = $user_data->response_speed;
    $manual_hours = $user_data->manual_hours;
    $leads_per_week = $user_data->leads_per_week;
    $avg_deal_value = $user_data->avg_deal_value;
    
    $content = '';
    
    switch ($email_number) {
        case 1:
            $content = generate_breakdown_email($user_data);
            break;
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

// Generate breakdown email
function generate_breakdown_email($user_data) {
    $monthly_bleed = $user_data->monthly_bleed;
    $employees = $user_data->employees;
    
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

// Initialize enhanced calculator
function init_enhanced_calculator() {
    // Create table
    $table_result = create_enhanced_calculator_table();
    
    // Add MailPoet field
    $field_result = add_mailpoet_user_id_field();
    
    // Register enhanced endpoint
    add_action('rest_api_init', function() {
        register_rest_route('aij/v1', '/calc-submit', [
            'methods' => 'POST',
            'callback' => 'enhanced_calculator_endpoint',
            'permission_callback' => '__return_true'
        ]);
        
        // Add email processing endpoint
        register_rest_route('aij/v1', '/process-email-queue', [
            'methods' => 'GET',
            'callback' => function() {
                process_personalized_emails();
                return ['success' => true, 'processed' => true];
            },
            'permission_callback' => '__return_true'
        ]);
    });
    
    // Add shutdown hook for email processing
    add_action('shutdown', 'process_personalized_emails');
    
    return [
        'table' => $table_result,
        'field' => $field_result,
        'endpoint' => 'Enhanced calculator endpoint registered'
    ];
}

// Run initialization if this file is accessed directly
if (defined('WP_CLI') && WP_CLI) {
    // WP-CLI command for deployment
    WP_CLI::add_command('aij-enhanced-calculator', function() {
        $results = init_enhanced_calculator();
        foreach ($results as $key => $result) {
            WP_CLI::success("$key: $result");
        }
    });
} else {
    // Initialize on load
    init_enhanced_calculator();
}
?>