/**
 * Harmony Advisor — Admin Panel JS
 *
 * Handles:
 *  - Go Online / Go Away toggle
 *  - Start Session / End Session / Send Payment Link
 *  - Settings save (AJAX)
 *  - Active session countdown timers
 *  - Copy-to-clipboard buttons on the Guide page
 */
(function ($) {
    'use strict';

    var Admin = {

        init: function () {
            Admin.bindAvailability();
            Admin.bindSessionActions();
            Admin.bindSettings();
            Admin.startActiveTimers();
            Admin.bindCopyButtons();
        },

        // ------------------------------------------------------------------
        // Availability toggle
        // ------------------------------------------------------------------

        bindAvailability: function () {
            $('#pa-go-online').on('click', function () {
                Admin.setAvailability(true);
            });
            $('#pa-go-away').on('click', function () {
                Admin.setAvailability(false);
            });
        },

        setAvailability: function (available) {
            var $online = $('#pa-go-online');
            var $away   = $('#pa-go-away');
            var $badge  = $('#pa-availability-badge');

            $online.prop('disabled', true);
            $away.prop('disabled', true);

            $.ajax({
                url: paAdmin.ajaxUrl,
                method: 'POST',
                data: {
                    action:    'pa_set_availability',
                    nonce:     paAdmin.nonce,
                    available: available ? '1' : '0'
                },
                success: function (res) {
                    if (res.success) {
                        if (available) {
                            $badge
                                .removeClass('pa-status-badge--away')
                                .addClass('pa-status-badge--online')
                                .html('<span class="pa-status-dot"></span> Online');
                        } else {
                            $badge
                                .removeClass('pa-status-badge--online')
                                .addClass('pa-status-badge--away')
                                .html('<span class="pa-status-dot"></span> Away');
                        }
                    }
                    $online.prop('disabled', false);
                    $away.prop('disabled', false);
                },
                error: function () {
                    $online.prop('disabled', false);
                    $away.prop('disabled', false);
                }
            });
        },

        // ------------------------------------------------------------------
        // Session actions (Start / End / Send Payment Link)
        // ------------------------------------------------------------------

        bindSessionActions: function () {
            $(document).on('click', '.pa-action-start', function () {
                var sessionId = $(this).data('session-id');
                var $btn      = $(this);
                if (window.confirm('Start the free 3-minute timer for this session?')) {
                    Admin.sessionAction('pa_start_session', sessionId, $btn, 'Starting\u2026');
                }
            });

            $(document).on('click', '.pa-action-end', function () {
                var sessionId = $(this).data('session-id');
                var $btn      = $(this);
                if (window.confirm('End this session?')) {
                    Admin.sessionAction('pa_end_session', sessionId, $btn, 'Ending\u2026');
                }
            });

            $(document).on('click', '.pa-action-pay-link', function () {
                var sessionId = $(this).data('session-id');
                var $btn      = $(this);
                if (window.confirm('Send the payment link via SMS?')) {
                    Admin.sessionAction('pa_send_payment_link', sessionId, $btn, 'Sending\u2026');
                }
            });
        },

        sessionAction: function (action, sessionId, $btn, loadingText) {
            var originalText = $btn.text();
            $btn.prop('disabled', true).html('<span class="pa-spinner"></span> ' + loadingText);

            $.ajax({
                url: paAdmin.ajaxUrl,
                method: 'POST',
                data: {
                    action:     action,
                    nonce:      paAdmin.nonce,
                    session_id: sessionId
                },
                success: function (res) {
                    if (res.success) {
                        window.location.reload();
                    } else {
                        alert((res.data && res.data.message) || 'Action failed.');
                        $btn.prop('disabled', false).text(originalText);
                    }
                },
                error: function () {
                    alert('Request failed. Please try again.');
                    $btn.prop('disabled', false).text(originalText);
                }
            });
        },

        // ------------------------------------------------------------------
        // Settings save
        // ------------------------------------------------------------------

        bindSettings: function () {
            $('#pa-settings-form').on('submit', function (e) {
                e.preventDefault();
                Admin.saveSettings();
            });
        },

        saveSettings: function () {
            var $form   = $('#pa-settings-form');
            var $btn    = $form.find('.pa-btn--save');
            var $notice = $('#pa-settings-notice');

            $btn.prop('disabled', true).html('<span class="pa-spinner"></span> Saving\u2026');
            $notice.removeClass('visible pa-notice--success pa-notice--error');

            var data = $form.serializeArray().reduce(function (obj, item) {
                obj[item.name] = item.value;
                return obj;
            }, {});

            data.action = 'pa_save_settings';
            data.nonce  = paAdmin.nonce;

            $.ajax({
                url: paAdmin.ajaxUrl,
                method: 'POST',
                data: data,
                success: function (res) {
                    $btn.prop('disabled', false).html('&#10003;&nbsp; Save Settings');
                    if (res.success) {
                        $notice.addClass('visible pa-notice--success').text(res.data.message || 'Settings saved.');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                        $notice.addClass('visible pa-notice--error').text(
                            (res.data && res.data.message) || 'Save failed.'
                        );
                    }
                },
                error: function () {
                    $btn.prop('disabled', false).html('&#10003;&nbsp; Save Settings');
                    $notice.addClass('visible pa-notice--error').text('Request failed. Please try again.');
                }
            });
        },

        // ------------------------------------------------------------------
        // Copy-to-clipboard (used on the Guide page)
        // ------------------------------------------------------------------

        bindCopyButtons: function () {
            $(document).on('click', '.pa-guide__copy-btn', function () {
                var text = $(this).data('copy');
                var $btn = $(this);

                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(function () {
                        $btn.text('Copied!').addClass('copied');
                        setTimeout(function () { $btn.text('Copy').removeClass('copied'); }, 2000);
                    });
                } else {
                    var $tmp = $('<input>').val(text).appendTo('body').select();
                    document.execCommand('copy');
                    $tmp.remove();
                    $btn.text('Copied!').addClass('copied');
                    setTimeout(function () { $btn.text('Copy').removeClass('copied'); }, 2000);
                }
            });
        },

        // ------------------------------------------------------------------
        // Active session countdown timers (dashboard + sessions list)
        // ------------------------------------------------------------------

        startActiveTimers: function () {
            $('.pa-active-countdown').each(function () {
                var $el    = $(this);
                var endsAt = new Date($el.data('free-ends-at')).getTime();

                function tick() {
                    var diff = Math.floor((endsAt - Date.now()) / 1000);
                    if (diff <= 0) {
                        $el.text('Expired').addClass('pa-active-timer--expired');
                        clearInterval(interval);
                        return;
                    }
                    var m = Math.floor(diff / 60);
                    var s = diff % 60;
                    $el.text((m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s);
                }

                var interval = setInterval(tick, 1000);
                tick();
            });
        }
    };

    $(document).ready(function () {
        Admin.init();
    });

})(jQuery);
