<?php
defined( 'ABSPATH' ) || exit;

/**
 * Manages session lifecycle: create, start, expire, end, pay.
 *
 * Session statuses:
 *   pending  - created, timer not yet started
 *   active   - timer running
 *   expired  - free window ended, payment prompt shown
 *   paid     - user paid
 *   ended    - closed without payment or after completion
 *
 * Timer rule:
 *   Chat  → auto-starts on creation
 *   WhatsApp / Call → Harmony manually starts via admin
 */
class Psychic_Advisor_Session_Manager {

    const FREE_WINDOW_MS = 180; // 3 minutes in seconds

    /**
     * Create a new session.
     *
     * @param string $method  chat|whatsapp|call
     * @param string $phone   User phone (optional for chat)
     * @return array|WP_Error
     */
    public static function create( $method, $phone = '' ) {
        global $wpdb;

        $allowed = array( 'chat', 'whatsapp', 'call' );
        if ( ! in_array( $method, $allowed, true ) ) {
            return new WP_Error( 'invalid_method', 'Invalid contact method.' );
        }

        $session_id = wp_generate_uuid4();
        $now        = current_time( 'mysql', true ); // UTC
        $status     = 'pending';

        // Chat auto-starts timer
        $started_at   = null;
        $free_ends_at = null;
        if ( 'chat' === $method ) {
            $status       = 'active';
            $started_at   = $now;
            $free_ends_at = gmdate( 'Y-m-d H:i:s', strtotime( $now ) + self::FREE_WINDOW_MS );
        }

        $inserted = $wpdb->insert(
            Psychic_Advisor_Database::sessions_table(),
            array(
                'session_id'   => $session_id,
                'phone'        => sanitize_text_field( $phone ),
                'method'       => $method,
                'status'       => $status,
                'started_at'   => $started_at,
                'free_ends_at' => $free_ends_at,
                'created_at'   => $now,
            ),
            array( '%s', '%s', '%s', '%s', '%s', '%s', '%s' )
        );

        if ( false === $inserted ) {
            return new WP_Error( 'db_error', 'Could not create session.' );
        }

        return self::get( $session_id );
    }

    /**
     * Get a session by session_id UUID.
     *
     * @param string $session_id
     * @return array|null
     */
    public static function get( $session_id ) {
        global $wpdb;
        $table = Psychic_Advisor_Database::sessions_table();
        $row   = $wpdb->get_row(
            $wpdb->prepare( "SELECT * FROM {$table} WHERE session_id = %s LIMIT 1", $session_id ),
            ARRAY_A
        );
        return $row ? self::maybe_expire( $row ) : null;
    }

    /**
     * Get session by DB ID.
     *
     * @param int $id
     * @return array|null
     */
    public static function get_by_id( $id ) {
        global $wpdb;
        $table = Psychic_Advisor_Database::sessions_table();
        $row   = $wpdb->get_row(
            $wpdb->prepare( "SELECT * FROM {$table} WHERE id = %d LIMIT 1", $id ),
            ARRAY_A
        );
        return $row ? self::maybe_expire( $row ) : null;
    }

    /**
     * Start the timer for a pending session (WhatsApp / Call).
     *
     * @param string $session_id
     * @return array|WP_Error
     */
    public static function start( $session_id ) {
        global $wpdb;

        $session = self::get( $session_id );
        if ( ! $session ) {
            return new WP_Error( 'not_found', 'Session not found.' );
        }
        if ( 'pending' !== $session['status'] ) {
            return new WP_Error( 'invalid_state', 'Session is not in pending state.' );
        }

        $now          = current_time( 'mysql', true );
        $free_ends_at = gmdate( 'Y-m-d H:i:s', strtotime( $now ) + self::FREE_WINDOW_MS );

        $wpdb->update(
            Psychic_Advisor_Database::sessions_table(),
            array(
                'status'       => 'active',
                'started_at'   => $now,
                'free_ends_at' => $free_ends_at,
            ),
            array( 'session_id' => $session_id ),
            array( '%s', '%s', '%s' ),
            array( '%s' )
        );

        return self::get( $session_id );
    }

    /**
     * End a session.
     *
     * @param string $session_id
     * @return array|WP_Error
     */
    public static function end( $session_id ) {
        global $wpdb;

        $session = self::get( $session_id );
        if ( ! $session ) {
            return new WP_Error( 'not_found', 'Session not found.' );
        }

        $now = current_time( 'mysql', true );
        $wpdb->update(
            Psychic_Advisor_Database::sessions_table(),
            array(
                'status'   => 'ended',
                'ended_at' => $now,
            ),
            array( 'session_id' => $session_id ),
            array( '%s', '%s' ),
            array( '%s' )
        );

        return self::get( $session_id );
    }

    /**
     * Mark session as paid.
     *
     * @param string $session_id
     * @return array|WP_Error
     */
    public static function mark_paid( $session_id ) {
        global $wpdb;

        $session = self::get( $session_id );
        if ( ! $session ) {
            return new WP_Error( 'not_found', 'Session not found.' );
        }

        $now = current_time( 'mysql', true );
        $wpdb->update(
            Psychic_Advisor_Database::sessions_table(),
            array(
                'status'  => 'paid',
                'paid_at' => $now,
            ),
            array( 'session_id' => $session_id ),
            array( '%s', '%s' ),
            array( '%s' )
        );

        return self::get( $session_id );
    }

    /**
     * List sessions, most recent first.
     *
     * @param array $args  Optional: status, limit, offset.
     * @return array
     */
    public static function list( $args = array() ) {
        global $wpdb;
        $table  = Psychic_Advisor_Database::sessions_table();
        $limit  = isset( $args['limit'] ) ? (int) $args['limit'] : 50;
        $offset = isset( $args['offset'] ) ? (int) $args['offset'] : 0;
        $where  = '';

        if ( ! empty( $args['status'] ) ) {
            $where = $wpdb->prepare( 'WHERE status = %s', $args['status'] );
        }

        $rows = $wpdb->get_results(
            "SELECT * FROM {$table} {$where} ORDER BY created_at DESC LIMIT {$limit} OFFSET {$offset}",
            ARRAY_A
        );

        return array_map( array( __CLASS__, 'maybe_expire' ), $rows );
    }

    /**
     * Server-side expiry check: if active and free window is over, update status to expired.
     *
     * @param array $session
     * @return array
     */
    private static function maybe_expire( $session ) {
        if ( 'active' !== $session['status'] ) {
            return $session;
        }
        if ( empty( $session['free_ends_at'] ) ) {
            return $session;
        }

        $now       = time();
        $ends_at   = strtotime( $session['free_ends_at'] );

        if ( $now >= $ends_at ) {
            global $wpdb;
            $wpdb->update(
                Psychic_Advisor_Database::sessions_table(),
                array( 'status' => 'expired' ),
                array( 'session_id' => $session['session_id'] ),
                array( '%s' ),
                array( '%s' )
            );
            $session['status'] = 'expired';
        }

        return $session;
    }

    /**
     * Seconds remaining in the free window (0 if expired or not started).
     *
     * @param array $session
     * @return int
     */
    public static function seconds_remaining( $session ) {
        if ( 'active' !== $session['status'] || empty( $session['free_ends_at'] ) ) {
            return 0;
        }
        $remaining = strtotime( $session['free_ends_at'] ) - time();
        return max( 0, $remaining );
    }
}
