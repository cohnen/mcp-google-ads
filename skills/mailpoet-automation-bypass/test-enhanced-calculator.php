<?php
/**
 * Test script for enhanced calculator functionality
 * 
 * This script tests the enhanced calculator features:
 * - User data storage
 * - Personalized email generation
 * - Queue processing
 */

// Test data
$test_user = [
    'email' => 'test@enhanced-calculator.com',
    'employees' => 12,
    'manual_hours' => 5,
    'leads_per_week' => 25,
    'avg_deal_value' => 8000,
    'response_speed' => '1to4hr'
];

echo "Testing Enhanced Calculator\n";
echo "=========================\n\n";

// Test 1: Calculate monthly bleed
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

$monthly_bleed = calculate_monthly_bleed(
    $test_user['employees'],
    $test_user['manual_hours'],
    $test_user['leads_per_week'],
    $test_user['avg_deal_value'],
    $test_user['response_speed']
);

echo "Test 1: Monthly Bleed Calculation\n";
echo "Input: " . json_encode($test_user, JSON_PRETTY_PRINT) . "\n";
echo "Monthly Bleed: $" . number_format($monthly_bleed) . "\n\n";

// Test 2: Personalized email generation
function generate_personalized_email($email_number, $user_data) {
    $monthly_bleed = $user_data['monthly_bleed'];
    $employees = $user_data['employees'];
    $response_speed = $user_data['response_speed'];
    
    $content = '';
    
    switch ($email_number) {
        case 1:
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
            break;
            
        case 2:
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
            break;
    }
    
    return $content;
}

$user_data_with_bleed = array_merge($test_user, ['monthly_bleed' => $monthly_bleed]);

echo "Test 2: Personalized Email Generation\n";
echo "Email 1:\n" . generate_personalized_email(1, $user_data_with_bleed) . "\n\n";
echo "Email 2:\n" . generate_personalized_email(2, $user_data_with_bleed) . "\n\n";

// Test 3: Queue simulation
echo "Test 3: Email Queue Simulation\n";
$queue = [];
$user_id = uniqid('aij_', true);

for ($i = 1; $i <= 5; $i++) {
    $send_at = date('Y-m-d H:i:s', strtotime("+$i days"));
    $queue[] = [
        'user_id' => $user_id,
        'email' => $test_user['email'],
        'email_number' => $i,
        'subject' => "Email $i Subject",
        'send_at' => $send_at,
        'created_at' => date('Y-m-d H:i:s')
    ];
}

echo "Queue created with " . count($queue) . " emails:\n";
foreach ($queue as $email) {
    echo "  Email {$email['email_number']}: {$email['subject']} ({$email['send_at']})\n";
}

echo "\nTest Complete!\n";
echo "==============\n";
echo "The enhanced calculator would:\n";
echo "1. Store user data in dedicated table\n";
echo "2. Generate personalized emails based on user data\n";
echo "3. Queue emails with proper timing\n";
echo "4. Process queue on page loads\n";
?>