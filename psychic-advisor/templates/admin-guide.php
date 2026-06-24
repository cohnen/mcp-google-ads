<?php defined( 'ABSPATH' ) || exit;
$settings_url  = admin_url( 'admin.php?page=psychic-advisor-settings' );
$dashboard_url = admin_url( 'admin.php?page=psychic-advisor' );
?>

<div class="pa-admin pa-guide wrap">

    <!-- ===== Page header ===== -->
    <div class="pa-guide__hero">
        <div class="pa-guide__hero-inner">
            <div class="pa-guide__hero-icon">✨</div>
            <div>
                <h1 class="pa-guide__hero-title">Setup &amp; Operating Guide</h1>
                <p class="pa-guide__hero-sub">Everything you need to go live with the Harmony Advisor system.</p>
            </div>
            <a href="<?php echo esc_url( $settings_url ); ?>" class="pa-guide__hero-cta">
                Open Settings →
            </a>
        </div>

        <!-- Progress checklist -->
        <?php
        $s              = get_option( 'psychic_advisor_settings', array() );
        $has_phone      = ! empty( $s['harmony_phone'] );
        $has_whatsapp   = ! empty( $s['whatsapp_link'] );
        $has_twilio     = ! empty( $s['twilio_sid'] ) && ! empty( $s['twilio_token'] ) && ! empty( $s['twilio_from'] );
        $has_payments   = ! empty( $s['payment_15'] ) || ! empty( $s['payment_30'] ) || ! empty( $s['payment_60'] );
        $all_done       = $has_phone && $has_whatsapp && $has_twilio && $has_payments;
        ?>
        <div class="pa-guide__checklist">
            <p class="pa-guide__checklist-title"><?php echo $all_done ? '🎉 You\'re all set!' : '⚡ Setup progress'; ?></p>
            <ul class="pa-guide__checklist-items">
                <li class="<?php echo $has_phone ? 'done' : ''; ?>">
                    <?php echo $has_phone ? '✅' : '⬜'; ?> Harmony's phone number saved
                </li>
                <li class="<?php echo $has_whatsapp ? 'done' : ''; ?>">
                    <?php echo $has_whatsapp ? '✅' : '⬜'; ?> WhatsApp link saved
                </li>
                <li class="<?php echo $has_twilio ? 'done' : ''; ?>">
                    <?php echo $has_twilio ? '✅' : '⬜'; ?> Twilio SMS configured
                </li>
                <li class="<?php echo $has_payments ? 'done' : ''; ?>">
                    <?php echo $has_payments ? '✅' : '⬜'; ?> At least one payment link added
                </li>
            </ul>
            <?php if ( ! $all_done ) : ?>
                <a href="<?php echo esc_url( $settings_url ); ?>" class="pa-guide__checklist-btn">Complete setup in Settings →</a>
            <?php endif; ?>
        </div>
    </div>

    <!-- ===== Steps nav ===== -->
    <div class="pa-guide__nav">
        <a href="#step-install"   class="pa-guide__nav-item">1. Install</a>
        <a href="#step-settings"  class="pa-guide__nav-item">2. Settings</a>
        <a href="#step-widget"    class="pa-guide__nav-item">3. Add Widget</a>
        <a href="#step-daily"     class="pa-guide__nav-item">4. Daily Use</a>
        <a href="#step-methods"   class="pa-guide__nav-item">5. Chat / WhatsApp / Call</a>
        <a href="#step-leads"     class="pa-guide__nav-item">6. Leads</a>
        <a href="#step-troubleshoot" class="pa-guide__nav-item">7. Troubleshoot</a>
        <a href="#step-cheatsheet"   class="pa-guide__nav-item">8. Cheat Sheet</a>
    </div>

    <!-- ===== 1. Install ===== -->
    <div class="pa-guide__section" id="step-install">
        <div class="pa-guide__section-header">
            <span class="pa-guide__step-num">1</span>
            <h2>Installation</h2>
        </div>
        <div class="pa-guide__body">
            <p>If you're reading this, the plugin is already installed and active. ✅</p>
            <p>If you ever need to reinstall:</p>
            <ol class="pa-guide__steps">
                <li>Go to <strong>Plugins → Add New → Upload Plugin</strong></li>
                <li>Select the <code>psychic-advisor.zip</code> file</li>
                <li>Click <strong>Install Now</strong>, then <strong>Activate Plugin</strong></li>
            </ol>
            <div class="pa-guide__tip">
                <span class="pa-guide__tip-icon">💡</span>
                The plugin creates its own database tables on activation. Your data is preserved if you deactivate and reactivate.
            </div>
        </div>
    </div>

    <!-- ===== 2. Settings ===== -->
    <div class="pa-guide__section" id="step-settings">
        <div class="pa-guide__section-header">
            <span class="pa-guide__step-num">2</span>
            <h2>Configure Settings</h2>
        </div>
        <div class="pa-guide__body">
            <p>Go to <a href="<?php echo esc_url( $settings_url ); ?>"><strong>Psychic Advisor → Settings</strong></a> and fill in each section.</p>

            <!-- Contact info -->
            <h3 class="pa-guide__subsection">📞 Harmony's Contact Info</h3>
            <div class="pa-guide__field-explain">
                <div class="pa-guide__field-row">
                    <div class="pa-guide__field-label">Harmony's Phone Number</div>
                    <div class="pa-guide__field-desc">
                        <p>Your mobile number in <strong>E.164 format</strong>. This is where SMS alerts will be sent when a visitor leaves their number.</p>
                        <p class="pa-guide__format-example"><strong>Format:</strong> <code>+15551234567</code> &nbsp;(+ country code + 10 digits, no spaces or dashes)</p>
                        <p>US numbers: <code>+1</code> followed by the area code and number.</p>
                    </div>
                </div>

                <div class="pa-guide__field-row">
                    <div class="pa-guide__field-label">WhatsApp Link</div>
                    <div class="pa-guide__field-desc">
                        <p>The link that opens a WhatsApp chat with you directly. When a visitor clicks "WhatsApp" on your site, they'll land here.</p>
                        <p class="pa-guide__format-example"><strong>Format:</strong> <code>https://wa.me/15551234567</code> &nbsp;(no + sign in the URL)</p>
                        <a href="https://wa.me/" target="_blank" class="pa-guide__ext-link">
                            Open wa.me to verify your link ↗
                        </a>
                    </div>
                </div>

                <div class="pa-guide__field-row">
                    <div class="pa-guide__field-label">Call Number</div>
                    <div class="pa-guide__field-desc">
                        <p>The phone number that opens the visitor's dialer when they click "Call". Same E.164 format as above.</p>
                        <p class="pa-guide__format-example"><strong>Format:</strong> <code>+15551234567</code></p>
                    </div>
                </div>
            </div>

            <!-- Twilio -->
            <h3 class="pa-guide__subsection">💬 Twilio SMS — Step by Step</h3>
            <div class="pa-guide__callout pa-guide__callout--info">
                Twilio is the service that sends text messages. It has a free trial that includes enough credits to get started. You only pay a small fee per SMS after that (~$0.0075/message).
            </div>

            <ol class="pa-guide__steps">
                <li>
                    Go to <a href="https://www.twilio.com/try-twilio" target="_blank" class="pa-guide__ext-link">twilio.com/try-twilio ↗</a> and create a free account.
                </li>
                <li>
                    After signing up, you'll land on the <strong>Console Dashboard</strong>. You'll see your <strong>Account SID</strong> and <strong>Auth Token</strong> right at the top.
                    <div class="pa-guide__screenshot-hint">
                        Account SID looks like: <code>ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx</code><br>
                        Auth Token: click "Show" to reveal it.
                    </div>
                </li>
                <li>
                    Get a phone number: go to <strong>Phone Numbers → Manage → Buy a Number</strong>. Pick any US number with SMS capability. It costs ~$1/month.
                </li>
                <li>
                    Copy the three values into <a href="<?php echo esc_url( $settings_url ); ?>">Settings</a>:
                    <ul>
                        <li><strong>Account SID</strong> → paste into "Twilio Account SID"</li>
                        <li><strong>Auth Token</strong> → paste into "Twilio Auth Token"</li>
                        <li><strong>Your Twilio number</strong> (E.164 format) → "Twilio From Number"</li>
                    </ul>
                </li>
            </ol>

            <div class="pa-guide__tip">
                <span class="pa-guide__tip-icon">💡</span>
                On Twilio's free trial, you can only send SMS to <strong>verified numbers</strong>. Verify your own number first under "Verified Caller IDs" to test. Upgrade to a paid account to send to any number.
            </div>

            <!-- Payment links -->
            <h3 class="pa-guide__subsection">💳 Payment Links</h3>
            <p>Create simple payment links at any checkout service. When a visitor's 3 free minutes expire, these links appear as buttons on their screen <em>and</em> get texted to them.</p>

            <div class="pa-guide__payment-options">
                <div class="pa-guide__payment-card">
                    <div class="pa-guide__payment-logo">Stripe</div>
                    <p>Best option. Create "Payment Links" directly from the Stripe dashboard — no code needed.</p>
                    <a href="https://dashboard.stripe.com/payment-links" target="_blank" class="pa-guide__ext-link">Stripe Payment Links ↗</a>
                </div>
                <div class="pa-guide__payment-card">
                    <div class="pa-guide__payment-logo">Square</div>
                    <p>Create a checkout link from your Square dashboard under "Online Checkout".</p>
                    <a href="https://squareup.com/dashboard/online-checkout" target="_blank" class="pa-guide__ext-link">Square Online Checkout ↗</a>
                </div>
                <div class="pa-guide__payment-card">
                    <div class="pa-guide__payment-logo">PayPal</div>
                    <p>Use PayPal.me or create a "Pay Now" button from your PayPal business account.</p>
                    <a href="https://www.paypal.com/paymentslanding" target="_blank" class="pa-guide__ext-link">PayPal Payments ↗</a>
                </div>
            </div>

            <p>Create three separate links — one for each package:</p>
            <table class="pa-guide__table">
                <thead><tr><th>Package</th><th>Price</th><th>Setting field</th></tr></thead>
                <tbody>
                    <tr><td>15 minutes</td><td>$33</td><td>Payment Link — 15 min</td></tr>
                    <tr><td>30 minutes</td><td>$55</td><td>Payment Link — 30 min</td></tr>
                    <tr><td>60 minutes</td><td>$99</td><td>Payment Link — 60 min</td></tr>
                </tbody>
            </table>
        </div>
    </div>

    <!-- ===== 3. Add widget ===== -->
    <div class="pa-guide__section" id="step-widget">
        <div class="pa-guide__section-header">
            <span class="pa-guide__step-num">3</span>
            <h2>Place the Widget on Your Site</h2>
        </div>
        <div class="pa-guide__body">
            <p>Add this shortcode to any page or post:</p>
            <div class="pa-guide__shortcode">
                <code>[harmony_advisor]</code>
                <button class="pa-guide__copy-btn" data-copy="[harmony_advisor]">Copy</button>
            </div>

            <ol class="pa-guide__steps">
                <li>Go to <strong>Pages → Add New</strong> (or edit an existing page)</li>
                <li>Type <code>[harmony_advisor]</code> anywhere in the content</li>
                <li>Publish or Update the page</li>
                <li>Visit the page on your site — the widget will appear</li>
            </ol>

            <div class="pa-guide__tip">
                <span class="pa-guide__tip-icon">✨</span>
                <strong>Recommended:</strong> Create a page called "Book a Reading" or "Connect Now" and add the shortcode there. Then link to it from your homepage hero section and navigation menu.
            </div>
        </div>
    </div>

    <!-- ===== 4. Daily use ===== -->
    <div class="pa-guide__section" id="step-daily">
        <div class="pa-guide__section-header">
            <span class="pa-guide__step-num">4</span>
            <h2>Daily Use</h2>
        </div>
        <div class="pa-guide__body">

            <div class="pa-guide__day-flow">
                <div class="pa-guide__day-block pa-guide__day-block--morning">
                    <div class="pa-guide__day-title">☀️ Morning — Going Online</div>
                    <ol class="pa-guide__steps">
                        <li>Go to <a href="<?php echo esc_url( $dashboard_url ); ?>">Psychic Advisor → Dashboard</a></li>
                        <li>Click the green <strong>Go Online</strong> button</li>
                        <li>The widget on your site immediately shows Chat / WhatsApp / Call buttons</li>
                    </ol>
                </div>

                <div class="pa-guide__day-block pa-guide__day-block--active">
                    <div class="pa-guide__day-title">🔴 While Active — Monitor Dashboard</div>
                    <ol class="pa-guide__steps">
                        <li>Watch <strong>Pending Sessions</strong> — new WhatsApp/Call sessions appear here</li>
                        <li>Click <strong>Start Timer</strong> when a real conversation begins</li>
                        <li>Watch <strong>Active Sessions</strong> for the live countdown</li>
                        <li>After time expires, click <strong>Send Payment Link</strong></li>
                    </ol>
                </div>

                <div class="pa-guide__day-block pa-guide__day-block--evening">
                    <div class="pa-guide__day-title">🌙 End of Day — Going Away</div>
                    <ol class="pa-guide__steps">
                        <li>Click <strong>Go Away</strong> on the Dashboard</li>
                        <li>The widget switches to the phone-capture form automatically</li>
                        <li>Check <strong>Psychic Advisor → Leads</strong> for any missed visitors</li>
                        <li>Call or text them back to follow up</li>
                    </ol>
                </div>
            </div>
        </div>
    </div>

    <!-- ===== 5. Contact methods ===== -->
    <div class="pa-guide__section" id="step-methods">
        <div class="pa-guide__section-header">
            <span class="pa-guide__step-num">5</span>
            <h2>How Each Contact Method Works</h2>
        </div>
        <div class="pa-guide__body">

            <div class="pa-guide__method-cards">

                <div class="pa-guide__method-card pa-guide__method-card--chat">
                    <div class="pa-guide__method-icon">💬</div>
                    <h3>Chat</h3>
                    <ol class="pa-guide__steps">
                        <li>Visitor clicks <strong>Chat</strong></li>
                        <li>3-minute timer starts <strong>automatically</strong></li>
                        <li>A countdown appears on their screen</li>
                        <li>At 0:00 → payment options appear on their screen</li>
                    </ol>
                    <div class="pa-guide__method-note">
                        <strong>Your role:</strong> Chat with them through your existing chat tool. The timer and payment prompt are handled automatically.
                    </div>
                </div>

                <div class="pa-guide__method-card pa-guide__method-card--whatsapp">
                    <div class="pa-guide__method-icon">📱</div>
                    <h3>WhatsApp</h3>
                    <ol class="pa-guide__steps">
                        <li>Visitor clicks <strong>WhatsApp</strong></li>
                        <li>Their WhatsApp opens with your number loaded</li>
                        <li>Session appears in <strong>Pending</strong> on your Dashboard</li>
                        <li>When the real conversation begins, click <strong>Start Timer</strong></li>
                        <li>After 3 min, click <strong>Send Payment Link</strong> to text them options</li>
                    </ol>
                    <div class="pa-guide__method-note">
                        <strong>Why manual start?</strong> WhatsApp doesn't tell the plugin when a conversation begins. You start the timer yourself so the 3 minutes are accurate.
                    </div>
                </div>

                <div class="pa-guide__method-card pa-guide__method-card--call">
                    <div class="pa-guide__method-icon">📞</div>
                    <h3>Call</h3>
                    <ol class="pa-guide__steps">
                        <li>Visitor clicks <strong>Call</strong></li>
                        <li>Their phone dialer opens with your number</li>
                        <li>Session appears in <strong>Pending</strong> on your Dashboard</li>
                        <li>When the call connects, click <strong>Start Timer</strong></li>
                        <li>After 3 min, click <strong>Send Payment Link</strong> to text them options</li>
                    </ol>
                    <div class="pa-guide__method-note">
                        <strong>Same rule as WhatsApp:</strong> you control when the clock starts. The system tracks it — not the phone network.
                    </div>
                </div>

            </div>

            <div class="pa-guide__callout pa-guide__callout--away">
                <strong>When you're Away:</strong> All three buttons route the visitor to a simple phone-number form instead. They enter their number, get a confirmation text, and you get an alert. Follow up from the Leads page.
            </div>
        </div>
    </div>

    <!-- ===== 6. Leads ===== -->
    <div class="pa-guide__section" id="step-leads">
        <div class="pa-guide__section-header">
            <span class="pa-guide__step-num">6</span>
            <h2>Managing Leads</h2>
        </div>
        <div class="pa-guide__body">
            <p>Go to <strong>Psychic Advisor → Leads</strong> to see everyone who left their number while you were Away.</p>

            <div class="pa-guide__flow-diagram">
                <div class="pa-guide__flow-step">Visitor clicks Chat / WhatsApp / Call</div>
                <div class="pa-guide__flow-arrow">↓</div>
                <div class="pa-guide__flow-step">They see the phone-number form</div>
                <div class="pa-guide__flow-arrow">↓</div>
                <div class="pa-guide__flow-step">They submit their number</div>
                <div class="pa-guide__flow-arrow">↓</div>
                <div class="pa-guide__flow-step pa-guide__flow-step--split">
                    <span>📲 You get an SMS alert</span>
                    <span>📲 They get a confirmation text</span>
                </div>
                <div class="pa-guide__flow-arrow">↓</div>
                <div class="pa-guide__flow-step">Lead saved in Leads page</div>
                <div class="pa-guide__flow-arrow">↓</div>
                <div class="pa-guide__flow-step pa-guide__flow-step--action">You follow up when ready</div>
            </div>

            <h3 class="pa-guide__subsection">SMS messages that go out automatically</h3>
            <div class="pa-guide__sms-examples">
                <div class="pa-guide__sms-bubble pa-guide__sms-bubble--to-you">
                    <div class="pa-guide__sms-label">To you (Harmony)</div>
                    <div class="pa-guide__sms-text">
                        New reading request<br>
                        Phone: +15551234567<br>
                        Method: CHAT
                    </div>
                </div>
                <div class="pa-guide__sms-bubble pa-guide__sms-bubble--to-visitor">
                    <div class="pa-guide__sms-label">To the visitor</div>
                    <div class="pa-guide__sms-text">
                        Got your message ✨<br>
                        I'll reach out as soon as I'm ready. — Harmony
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- ===== 7. Troubleshoot ===== -->
    <div class="pa-guide__section" id="step-troubleshoot">
        <div class="pa-guide__section-header">
            <span class="pa-guide__step-num">7</span>
            <h2>Troubleshooting</h2>
        </div>
        <div class="pa-guide__body">

            <div class="pa-guide__faq">

                <details class="pa-guide__faq-item">
                    <summary>Widget isn't showing on my page</summary>
                    <div class="pa-guide__faq-answer">
                        <ul>
                            <li>Make sure the shortcode <code>[harmony_advisor]</code> is on the page (exact spelling, with brackets)</li>
                            <li>Make sure the plugin is <strong>Activated</strong> under Plugins</li>
                            <li>Some page builders require shortcodes to be inside a "Shortcode block" — add one from the block inserter</li>
                        </ul>
                    </div>
                </details>

                <details class="pa-guide__faq-item">
                    <summary>SMS messages aren't being sent</summary>
                    <div class="pa-guide__faq-answer">
                        <ul>
                            <li>Check that your Twilio Account SID and Auth Token are copied correctly (no extra spaces)</li>
                            <li>Make sure your Twilio "From" number is in E.164 format: <code>+15550009999</code></li>
                            <li>On a Twilio <strong>free trial</strong>, you can only text verified numbers. Go to Twilio → Verified Caller IDs and add the destination number</li>
                            <li>Make sure your Twilio account has a positive balance</li>
                        </ul>
                    </div>
                </details>

                <details class="pa-guide__faq-item">
                    <summary>Payment options aren't appearing after 3 minutes</summary>
                    <div class="pa-guide__faq-answer">
                        <ul>
                            <li>The countdown runs in the visitor's browser. If they close the tab, the prompt won't appear when they return</li>
                            <li>As a backup: go to the Dashboard → Active Sessions and click <strong>Send Payment Link</strong> to text them the options directly</li>
                            <li>Make sure you've saved at least one payment URL in Settings</li>
                        </ul>
                    </div>
                </details>

                <details class="pa-guide__faq-item">
                    <summary>WhatsApp opens but the wrong number loads</summary>
                    <div class="pa-guide__faq-answer">
                        <ul>
                            <li>Go to <a href="<?php echo esc_url( $settings_url ); ?>">Settings</a> and check the WhatsApp Link field</li>
                            <li>Format must be: <code>https://wa.me/15551234567</code> — no + sign, no spaces, no dashes</li>
                        </ul>
                    </div>
                </details>

                <details class="pa-guide__faq-item">
                    <summary>Session timer shows "Expired" immediately</summary>
                    <div class="pa-guide__faq-answer">
                        <ul>
                            <li>If you're viewing an old session that started a while ago, this is normal — it expired while you were away</li>
                            <li>If it expires immediately on creation, check that your server time is set to UTC</li>
                        </ul>
                    </div>
                </details>

                <details class="pa-guide__faq-item">
                    <summary>Visitor submitted a phone number but I didn't get an SMS</summary>
                    <div class="pa-guide__faq-answer">
                        <ul>
                            <li>The lead is still saved in <strong>Leads</strong> even if the SMS failed — check there first</li>
                            <li>Verify your Twilio configuration in Settings</li>
                            <li>If you're on Twilio's free trial, verify your own number under Verified Caller IDs</li>
                        </ul>
                    </div>
                </details>

            </div>
        </div>
    </div>

    <!-- ===== 8. Cheat sheet ===== -->
    <div class="pa-guide__section" id="step-cheatsheet">
        <div class="pa-guide__section-header">
            <span class="pa-guide__step-num">8</span>
            <h2>Quick Reference</h2>
        </div>
        <div class="pa-guide__body">

            <div class="pa-guide__cheatsheet">

                <div class="pa-guide__cheat-block">
                    <h3>Shortcode</h3>
                    <div class="pa-guide__shortcode pa-guide__shortcode--sm">
                        <code>[harmony_advisor]</code>
                        <button class="pa-guide__copy-btn" data-copy="[harmony_advisor]">Copy</button>
                    </div>
                </div>

                <div class="pa-guide__cheat-block">
                    <h3>Phone number format</h3>
                    <p><code>+15551234567</code><br><small>+ country code + digits, no spaces</small></p>
                </div>

                <div class="pa-guide__cheat-block">
                    <h3>WhatsApp link format</h3>
                    <p><code>https://wa.me/15551234567</code><br><small>no + in the URL</small></p>
                </div>

                <div class="pa-guide__cheat-block">
                    <h3>Timer rules</h3>
                    <ul>
                        <li><strong>Chat</strong> → auto-starts on click</li>
                        <li><strong>WhatsApp</strong> → you click Start Timer</li>
                        <li><strong>Call</strong> → you click Start Timer</li>
                    </ul>
                </div>

                <div class="pa-guide__cheat-block">
                    <h3>Admin quick links</h3>
                    <ul>
                        <li><a href="<?php echo esc_url( $dashboard_url ); ?>">Dashboard</a></li>
                        <li><a href="<?php echo esc_url( admin_url( 'admin.php?page=psychic-advisor-sessions' ) ); ?>">Sessions</a></li>
                        <li><a href="<?php echo esc_url( admin_url( 'admin.php?page=psychic-advisor-leads' ) ); ?>">Leads</a></li>
                        <li><a href="<?php echo esc_url( $settings_url ); ?>">Settings</a></li>
                    </ul>
                </div>

                <div class="pa-guide__cheat-block">
                    <h3>Useful external links</h3>
                    <ul>
                        <li><a href="https://www.twilio.com/console" target="_blank">Twilio Console ↗</a></li>
                        <li><a href="https://dashboard.stripe.com/payment-links" target="_blank">Stripe Payment Links ↗</a></li>
                        <li><a href="https://wa.me/" target="_blank">WhatsApp link builder ↗</a></li>
                    </ul>
                </div>

            </div>
        </div>
    </div>

</div><!-- /.pa-guide -->
