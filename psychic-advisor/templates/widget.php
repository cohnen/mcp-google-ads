<?php defined( 'ABSPATH' ) || exit; ?>

<div class="pa-widget" id="pa-widget">

    <!-- Header -->
    <div class="pa-widget__header">
        <h2>Connect with Harmony</h2>
        <p>Your personal psychic advisor</p>

        <?php if ( $available ) : ?>
            <span class="pa-widget__status pa-widget__status--online">
                <span class="pa-widget__status__dot"></span>
                Online &amp; Available
            </span>
        <?php else : ?>
            <span class="pa-widget__status pa-widget__status--away">
                <span class="pa-widget__status__dot"></span>
                Currently Away
            </span>
        <?php endif; ?>
    </div>

    <!-- Body -->
    <div class="pa-widget__body">

        <!-- Error message (shared) -->
        <div class="pa-error" id="pa-error" role="alert"></div>

        <!-- ===== ONLINE STATE: Choose contact method ===== -->
        <div class="pa-screen <?php echo $available ? 'active' : ''; ?>" id="pa-screen-online">
            <div class="pa-buttons">
                <button class="pa-btn pa-btn--chat" type="button">
                    <span class="pa-btn__icon">💬</span> Chat — 3 Free Minutes
                </button>
                <button class="pa-btn pa-btn--whatsapp" type="button">
                    <span class="pa-btn__icon">📱</span> WhatsApp
                </button>
                <button class="pa-btn pa-btn--call" type="button">
                    <span class="pa-btn__icon">📞</span> Call
                </button>
            </div>
            <p style="margin:14px 0 0;font-size:.82rem;color:#aaa;text-align:center;">
                Every session includes 3 free minutes.
            </p>
        </div>

        <!-- ===== AWAY STATE: Phone capture form ===== -->
        <div class="pa-screen <?php echo ! $available ? 'active' : ''; ?>" id="pa-screen-away">
            <form class="pa-away-form" id="pa-lead-form" novalidate>
                <p>Harmony is away right now. Leave your number and she'll reach out as soon as she's back.</p>

                <input
                    type="tel"
                    id="pa-lead-phone"
                    name="phone"
                    placeholder="+1 (555) 000-0000"
                    autocomplete="tel"
                    required
                />

                <!-- Carry the method the user chose, default to chat -->
                <input type="hidden" id="pa-lead-method" name="method" value="chat" />

                <button type="submit" id="pa-lead-submit" class="pa-btn pa-btn--submit">
                    Notify Me When Available
                </button>
            </form>
        </div>

        <!-- ===== CHAT / TIMER SCREEN ===== -->
        <div class="pa-screen" id="pa-screen-chat">
            <div class="pa-chat-screen">
                <div id="pa-timer-wrap">
                    <div class="pa-timer" id="pa-timer">3:00</div>
                    <p class="pa-timer-label">Free minutes remaining</p>
                </div>
                <p class="pa-chat-message">
                    You're connected! Ask Harmony your question now.
                </p>
            </div>
        </div>

        <!-- ===== PENDING SCREEN (WhatsApp / Call) ===== -->
        <div class="pa-screen" id="pa-screen-pending">
            <div class="pa-pending-screen">
                <span class="pa-icon-big" id="pa-pending-icon">💬</span>
                <h3 id="pa-pending-title">Connecting…</h3>
                <p id="pa-pending-msg">
                    Your session is created. Harmony will start your 3 free minutes when she joins.
                </p>
            </div>
        </div>

        <!-- ===== PAYMENT SCREEN ===== -->
        <div class="pa-screen" id="pa-screen-payment">
            <div class="pa-payment-screen">
                <p>Your 3 free minutes are up! We can keep going if you'd like:</p>
                <div class="pa-payment-options" id="pa-payment-options">
                    <!-- Populated dynamically by widget.js -->
                </div>
            </div>
        </div>

        <!-- ===== SUCCESS (lead captured) ===== -->
        <div class="pa-screen" id="pa-screen-success">
            <div class="pa-success-screen">
                <span class="pa-icon-big">✨</span>
                <h3>Got your message!</h3>
                <p>Harmony will reach out as soon as she's ready. Check your phone for a confirmation text.</p>
            </div>
        </div>

    </div><!-- /.pa-widget__body -->

    <div class="pa-widget__footer">
        Secure &amp; private · All readings are confidential
    </div>

</div><!-- /.pa-widget -->
