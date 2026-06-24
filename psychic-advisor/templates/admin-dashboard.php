<?php defined( 'ABSPATH' ) || exit; ?>

<div class="pa-admin wrap">
    <h1>Harmony — Advisor Dashboard</h1>

    <!-- ===== Availability ===== -->
    <div class="pa-card">
        <h2>&#127757; Availability</h2>
        <div class="pa-availability">
            <span
                id="pa-availability-badge"
                class="pa-status-badge <?php echo $available ? 'pa-status-badge--online' : 'pa-status-badge--away'; ?>"
            >
                <span class="pa-status-dot"></span>
                <?php echo $available ? 'Online' : 'Away'; ?>
            </span>

            <button id="pa-go-online" class="pa-btn-admin pa-btn--go-online" <?php echo $available ? 'disabled' : ''; ?>>
                &#9654; Go Online
            </button>
            <button id="pa-go-away" class="pa-btn-admin pa-btn--go-away" <?php echo ! $available ? 'disabled' : ''; ?>>
                &#9679; Go Away
            </button>
        </div>
    </div>

    <!-- ===== Active sessions ===== -->
    <div class="pa-card">
        <h2>&#9200; Active Sessions</h2>

        <?php if ( empty( $active_sessions ) ) : ?>
            <p class="pa-empty">No active sessions right now.</p>
        <?php else : ?>
            <table class="pa-table">
                <thead>
                    <tr>
                        <th>Session ID</th>
                        <th>Phone</th>
                        <th>Method</th>
                        <th>Timer</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ( $active_sessions as $s ) : ?>
                        <tr>
                            <td><code><?php echo esc_html( substr( $s['session_id'], 0, 8 ) ); ?>…</code></td>
                            <td><?php echo esc_html( $s['phone'] ?: '—' ); ?></td>
                            <td><span class="pa-pill pa-pill--<?php echo esc_attr( $s['method'] ); ?>"><?php echo esc_html( $s['method'] ); ?></span></td>
                            <td>
                                <?php if ( ! empty( $s['free_ends_at'] ) && 'active' === $s['status'] ) : ?>
                                    <span
                                        class="pa-active-timer pa-active-countdown"
                                        data-free-ends-at="<?php echo esc_attr( $s['free_ends_at'] ); ?>"
                                    >—</span>
                                <?php else : ?>
                                    <span class="pa-pill pa-pill--<?php echo esc_attr( $s['status'] ); ?>"><?php echo esc_html( $s['status'] ); ?></span>
                                <?php endif; ?>
                            </td>
                            <td>
                                <div class="pa-actions">
                                    <button
                                        class="pa-btn-admin pa-btn--end pa-action-end"
                                        data-session-id="<?php echo esc_attr( $s['session_id'] ); ?>"
                                    >End</button>
                                    <?php if ( $s['phone'] ) : ?>
                                        <button
                                            class="pa-btn-admin pa-btn--pay-link pa-action-pay-link"
                                            data-session-id="<?php echo esc_attr( $s['session_id'] ); ?>"
                                        >Send Payment Link</button>
                                    <?php endif; ?>
                                </div>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        <?php endif; ?>
    </div>

    <!-- ===== Pending sessions ===== -->
    <div class="pa-card">
        <h2>&#9203; Pending Sessions (WhatsApp / Call)</h2>

        <?php if ( empty( $pending_sessions ) ) : ?>
            <p class="pa-empty">No pending sessions.</p>
        <?php else : ?>
            <table class="pa-table">
                <thead>
                    <tr>
                        <th>Session ID</th>
                        <th>Phone</th>
                        <th>Method</th>
                        <th>Created</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ( $pending_sessions as $s ) : ?>
                        <tr>
                            <td><code><?php echo esc_html( substr( $s['session_id'], 0, 8 ) ); ?>…</code></td>
                            <td><?php echo esc_html( $s['phone'] ?: '—' ); ?></td>
                            <td><span class="pa-pill pa-pill--<?php echo esc_attr( $s['method'] ); ?>"><?php echo esc_html( $s['method'] ); ?></span></td>
                            <td><?php echo esc_html( date_i18n( 'M j, g:i a', strtotime( $s['created_at'] ) ) ); ?></td>
                            <td>
                                <div class="pa-actions">
                                    <button
                                        class="pa-btn-admin pa-btn--start pa-action-start"
                                        data-session-id="<?php echo esc_attr( $s['session_id'] ); ?>"
                                    >Start Timer</button>
                                    <button
                                        class="pa-btn-admin pa-btn--end pa-action-end"
                                        data-session-id="<?php echo esc_attr( $s['session_id'] ); ?>"
                                    >End</button>
                                </div>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        <?php endif; ?>
    </div>

    <!-- ===== Uncontacted leads ===== -->
    <div class="pa-card">
        <h2>&#128241; Uncontacted Leads</h2>

        <?php if ( empty( $recent_leads ) ) : ?>
            <p class="pa-empty">No uncontacted leads.</p>
        <?php else : ?>
            <table class="pa-table">
                <thead>
                    <tr>
                        <th>Phone</th>
                        <th>Method</th>
                        <th>Submitted</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ( $recent_leads as $lead ) : ?>
                        <tr>
                            <td><?php echo esc_html( $lead['phone'] ); ?></td>
                            <td><span class="pa-pill pa-pill--<?php echo esc_attr( $lead['method'] ); ?>"><?php echo esc_html( $lead['method'] ); ?></span></td>
                            <td><?php echo esc_html( date_i18n( 'M j, g:i a', strtotime( $lead['created_at'] ) ) ); ?></td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
            <p style="margin-top:10px;font-size:.85rem;color:#888;">
                <a href="<?php echo esc_url( admin_url( 'admin.php?page=psychic-advisor-leads' ) ); ?>">View all leads &rarr;</a>
            </p>
        <?php endif; ?>
    </div>

</div>
