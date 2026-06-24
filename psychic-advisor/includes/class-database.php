<?php
defined( 'ABSPATH' ) || exit;

/**
 * Handles DB table creation and schema.
 */
class Psychic_Advisor_Database {

    const DB_VERSION_OPTION = 'psychic_advisor_db_version';
    const DB_VERSION        = '1.0.0';

    /**
     * Called on plugin activation.
     */
    public static function install() {
        global $wpdb;
        $charset = $wpdb->get_charset_collate();

        // Sessions table
        $sessions_table = $wpdb->prefix . 'harmony_sessions';
        $sessions_sql   = "CREATE TABLE {$sessions_table} (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            session_id VARCHAR(36) NOT NULL,
            phone VARCHAR(30) NOT NULL DEFAULT '',
            method ENUM('chat','whatsapp','call') NOT NULL DEFAULT 'chat',
            status ENUM('pending','active','expired','paid','ended') NOT NULL DEFAULT 'pending',
            started_at DATETIME DEFAULT NULL,
            free_ends_at DATETIME DEFAULT NULL,
            created_at DATETIME NOT NULL,
            ended_at DATETIME DEFAULT NULL,
            paid_at DATETIME DEFAULT NULL,
            PRIMARY KEY (id),
            UNIQUE KEY session_id (session_id),
            KEY status (status),
            KEY created_at (created_at)
        ) {$charset};";

        // Leads table
        $leads_table = $wpdb->prefix . 'harmony_leads';
        $leads_sql   = "CREATE TABLE {$leads_table} (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            lead_id VARCHAR(36) NOT NULL,
            phone VARCHAR(30) NOT NULL,
            method ENUM('chat','whatsapp','call') NOT NULL DEFAULT 'chat',
            created_at DATETIME NOT NULL,
            contacted_at DATETIME DEFAULT NULL,
            PRIMARY KEY (id),
            UNIQUE KEY lead_id (lead_id),
            KEY created_at (created_at)
        ) {$charset};";

        require_once ABSPATH . 'wp-admin/includes/upgrade.php';
        dbDelta( $sessions_sql );
        dbDelta( $leads_sql );

        update_option( self::DB_VERSION_OPTION, self::DB_VERSION );

        // Seed default settings if missing
        if ( ! get_option( 'psychic_advisor_settings' ) ) {
            update_option( 'psychic_advisor_settings', array(
                'available'       => false,
                'harmony_phone'   => '',
                'whatsapp_link'   => '',
                'call_number'     => '',
                'twilio_sid'      => '',
                'twilio_token'    => '',
                'twilio_from'     => '',
                'payment_15'      => '',
                'payment_30'      => '',
                'payment_60'      => '',
            ) );
        }
    }

    /**
     * Called on plugin deactivation (does NOT drop tables — data is preserved).
     */
    public static function deactivate() {
        // No-op for now; data preserved.
    }

    /**
     * Helper: sessions table name.
     */
    public static function sessions_table() {
        global $wpdb;
        return $wpdb->prefix . 'harmony_sessions';
    }

    /**
     * Helper: leads table name.
     */
    public static function leads_table() {
        global $wpdb;
        return $wpdb->prefix . 'harmony_leads';
    }
}
