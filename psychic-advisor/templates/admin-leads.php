<?php defined( 'ABSPATH' ) || exit; ?>

<div class="pa-admin wrap">
    <h1>Leads</h1>

    <div class="pa-card">
        <?php if ( empty( $leads ) ) : ?>
            <p class="pa-empty">No leads captured yet.</p>
        <?php else : ?>
            <table class="pa-table">
                <thead>
                    <tr>
                        <th>Lead ID</th>
                        <th>Phone</th>
                        <th>Method</th>
                        <th>Submitted</th>
                        <th>Contacted</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ( $leads as $lead ) : ?>
                        <tr>
                            <td><code><?php echo esc_html( substr( $lead['lead_id'], 0, 8 ) ); ?>…</code></td>
                            <td><?php echo esc_html( $lead['phone'] ); ?></td>
                            <td><span class="pa-pill pa-pill--<?php echo esc_attr( $lead['method'] ); ?>"><?php echo esc_html( $lead['method'] ); ?></span></td>
                            <td><?php echo esc_html( date_i18n( 'M j, g:i a', strtotime( $lead['created_at'] ) ) ); ?></td>
                            <td>
                                <?php if ( $lead['contacted_at'] ) : ?>
                                    <span style="color:#1e8449;">&#10003; <?php echo esc_html( date_i18n( 'M j, g:i a', strtotime( $lead['contacted_at'] ) ) ); ?></span>
                                <?php else : ?>
                                    <span style="color:#aaa;">Not yet</span>
                                <?php endif; ?>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        <?php endif; ?>
    </div>
</div>
