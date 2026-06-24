<?php defined( 'ABSPATH' ) || exit;
$guide_url = admin_url( 'admin.php?page=psychic-advisor-guide' );
?>

<div class="pa-admin wrap">
    <h1>&#9881; Settings</h1>

    <div id="pa-settings-notice" class="pa-notice"></div>

    <form class="pa-settings-form" id="pa-settings-form">

        <!-- ================================================================
             SECTION 1 — Contact info
             ================================================================ -->
        <div class="pa-card">
            <div class="pa-card__step-label">Step 1 of 3</div>
            <h2>&#128222; Your Contact Details</h2>
            <p class="pa-card__intro">These control where visitors land when they click Chat, WhatsApp, or Call &mdash; and where you receive SMS alerts.</p>

            <div class="pa-field">
                <label for="pa-harmony-phone">Your mobile number <span class="pa-required">*</span></label>
                <input type="tel" id="pa-harmony-phone" name="harmony_phone"
                    value="<?php echo esc_attr( isset( $settings['harmony_phone'] ) ? $settings['harmony_phone'] : '' ); ?>"
                    placeholder="+15550001234"
                />
                <p class="pa-field__help">
                    You'll get an SMS here whenever a visitor leaves their number while you're Away.
                    Must start with <code>+</code> then your country code and number &mdash; no spaces, no dashes.
                    <strong>US example:</strong> <code>+15551234567</code>
                </p>
            </div>

            <div class="pa-field">
                <label for="pa-whatsapp-link">WhatsApp link <span class="pa-required">*</span></label>
                <input type="url" id="pa-whatsapp-link" name="whatsapp_link"
                    value="<?php echo esc_attr( isset( $settings['whatsapp_link'] ) ? $settings['whatsapp_link'] : '' ); ?>"
                    placeholder="https://wa.me/15550001234"
                />
                <p class="pa-field__help">
                    When a visitor clicks &ldquo;WhatsApp&rdquo;, this URL opens their app with your number ready.
                    Format: <code>https://wa.me/</code> followed by your number &mdash; <strong>no + sign, no spaces</strong>.
                    <strong>Example:</strong> <code>https://wa.me/15551234567</code>
                    &nbsp;&bull;&nbsp;
                    <a href="https://wa.me/" target="_blank" rel="noopener">Test your link at wa.me &#8599;</a>
                </p>
            </div>

            <div class="pa-field">
                <label for="pa-call-number">Call number <span class="pa-required">*</span></label>
                <input type="tel" id="pa-call-number" name="call_number"
                    value="<?php echo esc_attr( isset( $settings['call_number'] ) ? $settings['call_number'] : '' ); ?>"
                    placeholder="+15550001234"
                />
                <p class="pa-field__help">
                    When a visitor clicks &ldquo;Call&rdquo;, their dialer opens with this number pre-filled.
                    Usually the same as your mobile number above.
                    Same format: <code>+15551234567</code>
                </p>
            </div>
        </div>

        <!-- ================================================================
             SECTION 2 — Twilio SMS
             ================================================================ -->
        <div class="pa-card">
            <div class="pa-card__step-label">Step 2 of 3</div>
            <h2>&#128172; Twilio SMS</h2>
            <p class="pa-card__intro">
                Twilio sends text messages &mdash; alerts to you when leads come in, and payment links to visitors after their free session.
                No account? <a href="https://www.twilio.com/try-twilio" target="_blank" rel="noopener"><strong>Sign up free at twilio.com &#8599;</strong></a>
                (no credit card required for the trial).
            </p>

            <div class="pa-info-box">
                <strong>Where to find these values:</strong> Go to
                <a href="https://www.twilio.com/console" target="_blank" rel="noopener">twilio.com/console &#8599;</a>.
                Your <strong>Account SID</strong> and <strong>Auth Token</strong> are on the homepage of the dashboard.
                Your phone number is under <strong>Phone Numbers &rarr; Manage &rarr; Active Numbers</strong>.
            </div>

            <div class="pa-field">
                <label for="pa-twilio-sid">Account SID</label>
                <input type="text" id="pa-twilio-sid" name="twilio_sid"
                    value="<?php echo esc_attr( isset( $settings['twilio_sid'] ) ? $settings['twilio_sid'] : '' ); ?>"
                    placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    autocomplete="off" spellcheck="false"
                />
                <p class="pa-field__help">
                    Starts with <code>AC</code>, 34 characters total. Found on the top of your
                    <a href="https://www.twilio.com/console" target="_blank" rel="noopener">Twilio Console &#8599;</a>.
                </p>
            </div>

            <div class="pa-field">
                <label for="pa-twilio-token">Auth Token</label>
                <input type="password" id="pa-twilio-token" name="twilio_token"
                    value="<?php echo esc_attr( isset( $settings['twilio_token'] ) ? $settings['twilio_token'] : '' ); ?>"
                    autocomplete="new-password" spellcheck="false"
                />
                <p class="pa-field__help">
                    Next to the Account SID on the Console &mdash; click &ldquo;Show&rdquo; to reveal it.
                    Keep this private; treat it like a password.
                    <a href="https://www.twilio.com/console" target="_blank" rel="noopener">Open Console &#8599;</a>
                </p>
            </div>

            <div class="pa-field">
                <label for="pa-twilio-from">Twilio &ldquo;from&rdquo; number</label>
                <input type="tel" id="pa-twilio-from" name="twilio_from"
                    value="<?php echo esc_attr( isset( $settings['twilio_from'] ) ? $settings['twilio_from'] : '' ); ?>"
                    placeholder="+15550009999"
                />
                <p class="pa-field__help">
                    The Twilio number that <em>sends</em> the texts &mdash; <strong>not</strong> your personal phone.
                    It&rsquo;s the number you bought inside Twilio.
                    Find it under
                    <a href="https://www.twilio.com/console/phone-numbers/incoming" target="_blank" rel="noopener">Phone Numbers &rarr; Active Numbers &#8599;</a>.
                    Format: <code>+15550009999</code>
                </p>
            </div>

            <div class="pa-info-box pa-info-box--warning">
                &#9888;&nbsp; On the <strong>free trial</strong>, Twilio can only text numbers you've verified.
                Add your own number at
                <a href="https://www.twilio.com/console/phone-numbers/verified" target="_blank" rel="noopener">Verified Caller IDs &#8599;</a>
                to test. Upgrade to a paid account (&sim;$1&ndash;2/mo) to text any number.
            </div>
        </div>

        <!-- ================================================================
             SECTION 3 — Payment links
             ================================================================ -->
        <div class="pa-card">
            <div class="pa-card__step-label">Step 3 of 3</div>
            <h2>&#128179; Payment Links</h2>
            <p class="pa-card__intro">
                When a visitor&rsquo;s 3 free minutes run out, these links appear as buttons on their screen
                <em>and</em> get texted to them automatically.
                Create the links at your payment provider, then paste each URL below.
            </p>

            <div class="pa-payment-providers">
                <a href="https://dashboard.stripe.com/payment-links" target="_blank" rel="noopener" class="pa-provider-btn">
                    <strong>Stripe</strong> &mdash; Dashboard &rarr; Payment Links &#8599;
                </a>
                <a href="https://squareup.com/dashboard/online-checkout" target="_blank" rel="noopener" class="pa-provider-btn">
                    <strong>Square</strong> &mdash; Online Checkout &#8599;
                </a>
                <a href="https://www.paypal.com/paymentslanding" target="_blank" rel="noopener" class="pa-provider-btn">
                    <strong>PayPal</strong> &mdash; Pay Now &#8599;
                </a>
            </div>

            <div class="pa-field">
                <label for="pa-payment-15">15-minute reading &mdash; $33</label>
                <input type="url" id="pa-payment-15" name="payment_15"
                    value="<?php echo esc_attr( isset( $settings['payment_15'] ) ? $settings['payment_15'] : '' ); ?>"
                    placeholder="https://buy.stripe.com/your-15min-link"
                />
                <p class="pa-field__help">Paste the direct checkout URL for your 15-minute package. Leave blank if you don&rsquo;t offer this.</p>
            </div>

            <div class="pa-field">
                <label for="pa-payment-30">30-minute reading &mdash; $55</label>
                <input type="url" id="pa-payment-30" name="payment_30"
                    value="<?php echo esc_attr( isset( $settings['payment_30'] ) ? $settings['payment_30'] : '' ); ?>"
                    placeholder="https://buy.stripe.com/your-30min-link"
                />
                <p class="pa-field__help">Paste the direct checkout URL for your 30-minute package. Leave blank if you don&rsquo;t offer this.</p>
            </div>

            <div class="pa-field">
                <label for="pa-payment-60">60-minute reading &mdash; $99</label>
                <input type="url" id="pa-payment-60" name="payment_60"
                    value="<?php echo esc_attr( isset( $settings['payment_60'] ) ? $settings['payment_60'] : '' ); ?>"
                    placeholder="https://buy.stripe.com/your-60min-link"
                />
                <p class="pa-field__help">Paste the direct checkout URL for your 60-minute package. Leave blank if you don&rsquo;t offer this.</p>
            </div>
        </div>

        <!-- Save -->
        <div class="pa-settings-footer">
            <button type="submit" class="pa-btn-admin pa-btn--save">&#10003;&nbsp; Save Settings</button>
            <a href="<?php echo esc_url( $guide_url ); ?>" class="pa-settings-guide-link">
                &#128218; Full setup guide &rarr;
            </a>
        </div>

    </form>

    <!-- Shortcode reminder -->
    <div class="pa-card" style="margin-top:24px;">
        <h2>&#128278; Widget Shortcode</h2>
        <p>Paste this into any page or post to display the advisor widget:</p>
        <div class="pa-shortcode-display">
            <code>[harmony_advisor]</code>
        </div>
    </div>

</div>
