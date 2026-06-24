<?php
/**
 * Plugin Name: AIJ Calculator Submit Endpoint
 * Description: REST endpoint for the AI Employee Dollar Bleed Calculator.
 * Version: 5.1
 */

add_action('rest_api_init', function () {
    register_rest_route('aij/v1', '/calc-submit', [
        'methods' => 'POST',
        'callback' => 'aij_calc_submit',
        'permission_callback' => '__return_true',
    ]);
});

function aij_calc_submit(WP_REST_Request $request) {
    global $wpdb;
    $params = $request->get_json_params();
    $email = isset($params['email']) ? sanitize_email($params['email']) : '';
    $data = isset($params['data']) ? $params['data'] : [];

    if (!$email || !is_email($email)) {
        return new WP_REST_Response(['error' => 'Invalid email'], 400);
    }

    $allowed_keys = ['employees', 'manual_hours', 'leads_per_week', 'avg_deal_value', 'response_speed', 'monthly_bleed'];
    $sanitized = [];
    foreach ($allowed_keys as $key) {
        if (isset($data[$key])) {
            $sanitized[$key] = is_numeric($data[$key]) ? floatval($data[$key]) : sanitize_text_field($data[$key]);
        }
    }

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

    // Save custom fields
    $cf_table = $prefix . 'mailpoet_custom_fields';
    $scf_table = $prefix . 'mailpoet_subscriber_custom_field';
    $cf_map = ['employees' => 'Employees', 'manual_hours' => 'Manual Hours Daily', 'leads_per_week' => 'Leads Per Week', 'avg_deal_value' => 'Avg Deal Value', 'response_speed' => 'Response Speed', 'monthly_bleed' => 'Monthly Bleed'];
    foreach ($cf_map as $data_key => $cf_name) {
        if (!isset($sanitized[$data_key])) continue;
        $cf = $wpdb->get_row($wpdb->prepare("SELECT id FROM {$cf_table} WHERE name = %s LIMIT 1", $cf_name));
        if (!$cf) {
            $wpdb->insert($cf_table, ['name' => $cf_name, 'type' => 'text', 'params' => 'a:0:{}', 'created_at' => current_time('mysql'), 'updated_at' => current_time('mysql')]);
            $cf_id = $wpdb->insert_id;
        } else { $cf_id = $cf->id; }
        $existing_cf = $wpdb->get_row($wpdb->prepare("SELECT id FROM {$scf_table} WHERE subscriber_id = %d AND custom_field_id = %d", $subscriber_id, $cf_id));
        if ($existing_cf) {
            $wpdb->update($scf_table, ['value' => (string)$sanitized[$data_key]], ['id' => $existing_cf->id]);
        } else {
            $wpdb->insert($scf_table, ['subscriber_id' => $subscriber_id, 'custom_field_id' => $cf_id, 'value' => (string)$sanitized[$data_key]]);
        }
    }

    return new WP_REST_Response(['success' => true], 200);
}
