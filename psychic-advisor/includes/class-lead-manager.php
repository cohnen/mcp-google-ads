<?php
defined( 'ABSPATH' ) || exit;

/**
 * Manages lead capture when Harmony is Away.
 */
class Psychic_Advisor_Lead_Manager {

    /**
     * Save a new lead.
     *
     * @param string $phone
     * @param string $method  chat|whatsapp|call
     * @return array|WP_Error
     */
    public static function create( $phone, $method ) {
        global $wpdb;

        $allowed = array( 'chat', 'whatsapp', 'call' );
        if ( ! in_array( $method, $allowed, true ) ) {
            return new WP_Error( 'invalid_method', 'Invalid contact method.' );
        }

        $phone = sanitize_text_field( $phone );
        if ( empty( $phone ) ) {
            return new WP_Error( 'missing_phone', 'Phone number is required.' );
        }

        // Basic format check — must start with + and contain only digits/spaces after
        if ( ! preg_match( '/^\+?[1-9]\d{6,14}$/', preg_replace( '/\s/', '', $phone ) ) ) {
            return new WP_Error( 'invalid_phone', 'Please enter a valid phone number.' );
        }

        $lead_id = wp_generate_uuid4();
        $now     = current_time( 'mysql', true );

        $inserted = $wpdb->insert(
            Psychic_Advisor_Database::leads_table(),
            array(
                'lead_id'    => $lead_id,
                'phone'      => $phone,
                'method'     => $method,
                'created_at' => $now,
            ),
            array( '%s', '%s', '%s', '%s' )
        );

        if ( false === $inserted ) {
            return new WP_Error( 'db_error', 'Could not save lead.' );
        }

        return self::get( $lead_id );
    }

    /**
     * Get a lead by UUID.
     *
     * @param string $lead_id
     * @return array|null
     */
    public static function get( $lead_id ) {
        global $wpdb;
        $table = Psychic_Advisor_Database::leads_table();
        return $wpdb->get_row(
            $wpdb->prepare( "SELECT * FROM {$table} WHERE lead_id = %s LIMIT 1", $lead_id ),
            ARRAY_A
        );
    }

    /**
     * Mark a lead as contacted.
     *
     * @param string $lead_id
     * @return bool
     */
    public static function mark_contacted( $lead_id ) {
        global $wpdb;
        $result = $wpdb->update(
            Psychic_Advisor_Database::leads_table(),
            array( 'contacted_at' => current_time( 'mysql', true ) ),
            array( 'lead_id'      => $lead_id ),
            array( '%s' ),
            array( '%s' )
        );
        return false !== $result;
    }

    /**
     * List leads, most recent first.
     *
     * @param array $args  Optional: limit, offset, contacted (true/false/null).
     * @return array
     */
    public static function list( $args = array() ) {
        global $wpdb;
        $table  = Psychic_Advisor_Database::leads_table();
        $limit  = isset( $args['limit'] ) ? (int) $args['limit'] : 50;
        $offset = isset( $args['offset'] ) ? (int) $args['offset'] : 0;
        $where  = 'WHERE 1=1';

        if ( isset( $args['contacted'] ) ) {
            if ( true === $args['contacted'] ) {
                $where .= ' AND contacted_at IS NOT NULL';
            } elseif ( false === $args['contacted'] ) {
                $where .= ' AND contacted_at IS NULL';
            }
        }

        return $wpdb->get_results(
            "SELECT * FROM {$table} {$where} ORDER BY created_at DESC LIMIT {$limit} OFFSET {$offset}",
            ARRAY_A
        );
    }
}
