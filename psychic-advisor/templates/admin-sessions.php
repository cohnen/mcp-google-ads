<?php defined( 'ABSPATH' ) || exit; ?>

<div class="pa-admin wrap">
    <h1>Sessions</h1>

    <div class="pa-card">
        <?php if ( empty( $sessions ) ) : ?>
            <p class="pa-empty">No sessions yet.</p>
        <?php else : ?>
            <table class="pa-table">
                <thead>
                    <tr>
                        <th>Session ID</th>
                        <th>Phone</th>
                        <th>Method</th>
                        <th>Status</th>
                        <th>Started</th>
                        <th>Free Ends / Ended</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ( $sessions as $s ) : ?>
                        <tr>
                            <td><code><?php echo esc_html( $s['session_id'] ); ?></code></td>
                            <td><?php echo esc_html( $s['phone'] ?: '—' ); ?></td>
                            <td><span class="pa-pill pa-pill--<?php echo esc_attr( $s['method'] ); ?>"><?php echo esc_html( $s['method'] ); ?></span></td>
                            <td><span class="pa-pill pa-pill--<?php echo esc_attr( $s['status'] ); ?>"><?php echo esc_html( $s['status'] ); ?></span></td>
                            <td><?php echo $s['started_at'] ? esc_html( date_i18n( 'M j, g:i a', strtotime( $s['started_at'] ) ) ) : '—'; ?></td>
                            <td>
                                <?php if ( 'active' === $s['status'] && $s['free_ends_at'] ) : ?>
                                    <span class="pa-active-countdown" data-free-ends-at="<?php echo esc_attr( $s['free_ends_at'] ); ?>">—</span>
                                <?php elseif ( $s['ended_at'] ) : ?>
                                    <?php echo esc_html( date_i18n( 'M j, g:i a', strtotime( $s['ended_at'] ) ) ); ?>
                                <?php elseif ( $s['free_ends_at'] ) : ?>
                                    <?php echo esc_html( date_i18n( 'M j, g:i a', strtotime( $s['free_ends_at'] ) ) ); ?>
                                <?php else : ?>
                                    —
                                <?php endif; ?>
                            </td>
                            <td>
                                <div class="pa-actions">
                                    <?php if ( 'pending' === $s['status'] ) : ?>
                                        <button class="pa-btn-admin pa-btn--start pa-action-start" data-session-id="<?php echo esc_attr( $s['session_id'] ); ?>">Start Timer</button>
                                    <?php endif; ?>
                                    <?php if ( in_array( $s['status'], array( 'active', 'expired', 'pending' ), true ) ) : ?>
                                        <button class="pa-btn-admin pa-btn--end pa-action-end" data-session-id="<?php echo esc_attr( $s['session_id'] ); ?>">End</button>
                                    <?php endif; ?>
                                    <?php if ( in_array( $s['status'], array( 'active', 'expired' ), true ) && $s['phone'] ) : ?>
                                        <button class="pa-btn-admin pa-btn--pay-link pa-action-pay-link" data-session-id="<?php echo esc_attr( $s['session_id'] ); ?>">Send Payment Link</button>
                                    <?php endif; ?>
                                </div>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        <?php endif; ?>
    </div>
</div>
