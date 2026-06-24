/**
 * Harmony Advisor — Front-end Widget JS
 *
 * Handles:
 *  - Screen transitions (online / away / chat / pending / payment / success)
 *  - Session creation via REST API
 *  - Lead submission via REST API
 *  - 3-minute countdown timer (client-side display, server-validated)
 *  - Payment prompt on expiry
 */
(function ($) {
    'use strict';

    var PA = {
        sessionId: null,
        timerInterval: null,
        pollInterval: null,
        secondsLeft: 0,
        method: null,

        init: function () {
            PA.bindButtons();
        },

        // ------------------------------------------------------------------
        // Navigation
        // ------------------------------------------------------------------

        showScreen: function (screenId) {
            $('.pa-screen').removeClass('active');
            $('#' + screenId).addClass('active');
        },

        showError: function (msg) {
            $('.pa-error').text(msg).addClass('visible');
        },

        clearError: function () {
            $('.pa-error').text('').removeClass('visible');
        },

        // ------------------------------------------------------------------
        // Button binding
        // ------------------------------------------------------------------

        bindButtons: function () {
            // Online contact buttons
            $('.pa-btn--chat').on('click', function () {
                PA.method = 'chat';
                PA.startContact('chat');
            });

            $('.pa-btn--whatsapp').on('click', function () {
                PA.method = 'whatsapp';
                PA.startContact('whatsapp');
            });

            $('.pa-btn--call').on('click', function () {
                PA.method = 'call';
                PA.startContact('call');
            });

            // Away form submit
            $('#pa-lead-form').on('submit', function (e) {
                e.preventDefault();
                PA.submitLead();
            });
        },

        // ------------------------------------------------------------------
        // Start contact (online flow)
        // ------------------------------------------------------------------

        startContact: function (method) {
            PA.clearError();
            var $btn = $('.pa-btn--' + method);
            $btn.prop('disabled', true).html('<span class="pa-spinner"></span>');

            $.ajax({
                url: paWidget.restUrl + '/start-contact',
                method: 'POST',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('X-WP-Nonce', paWidget.nonce);
                },
                data: { method: method },
                success: function (data) {
                    $btn.prop('disabled', false);
                    PA.restoreButton($btn, method);

                    if (data.away) {
                        PA.showScreen('pa-screen-away');
                        return;
                    }

                    PA.sessionId = data.sessionId;

                    if (method === 'chat') {
                        PA.secondsLeft = data.secondsLeft || 180;
                        PA.showScreen('pa-screen-chat');
                        PA.startTimer();
                        PA.startPolling();
                    } else if (method === 'whatsapp') {
                        PA.showScreen('pa-screen-pending');
                        $('#pa-pending-icon').text('💬');
                        $('#pa-pending-title').text('Opening WhatsApp…');
                        $('#pa-pending-msg').text(
                            'Your session is created. Harmony will start your timer when she joins.'
                        );
                        if (data.whatsappLink) {
                            window.open(data.whatsappLink, '_blank');
                        }
                        PA.startPolling();
                    } else if (method === 'call') {
                        PA.showScreen('pa-screen-pending');
                        $('#pa-pending-icon').text('📞');
                        $('#pa-pending-title').text('Opening dialer…');
                        $('#pa-pending-msg').text(
                            'Your session is created. Harmony will start your 3 free minutes when the call begins.'
                        );
                        if (data.callLink) {
                            window.location.href = data.callLink;
                        }
                        PA.startPolling();
                    }
                },
                error: function (xhr) {
                    $btn.prop('disabled', false);
                    PA.restoreButton($btn, method);
                    var msg = xhr.responseJSON && xhr.responseJSON.error
                        ? xhr.responseJSON.error
                        : 'Something went wrong. Please try again.';
                    PA.showError(msg);
                }
            });
        },

        restoreButton: function ($btn, method) {
            var labels = {
                chat: '💬 Chat',
                whatsapp: '📱 WhatsApp',
                call: '📞 Call'
            };
            $btn.html(labels[method] || method);
        },

        // ------------------------------------------------------------------
        // Lead submission (away flow)
        // ------------------------------------------------------------------

        submitLead: function () {
            PA.clearError();
            var phone  = $('#pa-lead-phone').val().trim();
            var method = $('#pa-lead-method').val() || 'chat';

            if (!phone) {
                PA.showError('Please enter your phone number.');
                return;
            }

            var $btn = $('#pa-lead-submit');
            $btn.prop('disabled', true).html('<span class="pa-spinner"></span> Sending…');

            $.ajax({
                url: paWidget.restUrl + '/submit-lead',
                method: 'POST',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('X-WP-Nonce', paWidget.nonce);
                },
                data: { phone: phone, method: method },
                success: function (data) {
                    $btn.prop('disabled', false).text('Notify Me');
                    if (data.success) {
                        PA.showScreen('pa-screen-success');
                    } else {
                        PA.showError(data.error || 'Submission failed. Please try again.');
                    }
                },
                error: function (xhr) {
                    $btn.prop('disabled', false).text('Notify Me');
                    var msg = xhr.responseJSON && xhr.responseJSON.error
                        ? xhr.responseJSON.error
                        : 'Submission failed. Please try again.';
                    PA.showError(msg);
                }
            });
        },

        // ------------------------------------------------------------------
        // Countdown timer
        // ------------------------------------------------------------------

        startTimer: function () {
            PA.renderTimer(PA.secondsLeft);
            PA.timerInterval = setInterval(function () {
                PA.secondsLeft--;
                if (PA.secondsLeft <= 0) {
                    PA.secondsLeft = 0;
                    PA.renderTimer(0);
                    PA.clearTimer();
                    PA.triggerPaymentPrompt();
                } else {
                    PA.renderTimer(PA.secondsLeft);
                }
            }, 1000);
        },

        renderTimer: function (seconds) {
            var m = Math.floor(seconds / 60);
            var s = seconds % 60;
            var display = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
            $('#pa-timer').text(display);
        },

        clearTimer: function () {
            if (PA.timerInterval) {
                clearInterval(PA.timerInterval);
                PA.timerInterval = null;
            }
        },

        // ------------------------------------------------------------------
        // Session polling (for WhatsApp / Call to detect active state)
        // ------------------------------------------------------------------

        startPolling: function () {
            // Poll every 5 seconds to check server-side session status
            PA.pollInterval = setInterval(function () {
                PA.pollSession();
            }, 5000);
        },

        stopPolling: function () {
            if (PA.pollInterval) {
                clearInterval(PA.pollInterval);
                PA.pollInterval = null;
            }
        },

        pollSession: function () {
            if (!PA.sessionId) {
                return;
            }

            $.ajax({
                url: paWidget.restUrl + '/session/' + PA.sessionId,
                method: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('X-WP-Nonce', paWidget.nonce);
                },
                success: function (data) {
                    if (data.status === 'expired') {
                        PA.stopPolling();
                        PA.clearTimer();
                        PA.triggerPaymentPrompt();
                    } else if (data.status === 'active' && PA.method !== 'chat') {
                        // WhatsApp/Call session became active (Harmony started it)
                        if (!PA.timerInterval && data.secondsLeft > 0) {
                            PA.secondsLeft = data.secondsLeft;
                            PA.showScreen('pa-screen-chat');
                            PA.startTimer();
                        }
                    } else if (data.status === 'ended' || data.status === 'paid') {
                        PA.stopPolling();
                        PA.clearTimer();
                    }
                }
            });
        },

        // ------------------------------------------------------------------
        // Payment prompt
        // ------------------------------------------------------------------

        triggerPaymentPrompt: function () {
            PA.stopPolling();
            PA.clearTimer();

            var payment = paWidget.payment || {};
            var $opts   = $('#pa-payment-options').empty();

            if (payment.min15) {
                $opts.append(PA.payBtn('15 min', '$33', payment.min15));
            }
            if (payment.min30) {
                $opts.append(PA.payBtn('30 min', '$55', payment.min30));
            }
            if (payment.min60) {
                $opts.append(PA.payBtn('60 min', '$99', payment.min60));
            }

            if (!payment.min15 && !payment.min30 && !payment.min60) {
                $opts.html('<p style="color:#888;font-size:.9rem;">Payment options not configured yet. Please contact the advisor directly.</p>');
            }

            PA.showScreen('pa-screen-payment');
        },

        payBtn: function (label, price, url) {
            return $('<a>')
                .addClass('pa-btn pa-btn--pay')
                .attr('href', url)
                .attr('target', '_blank')
                .html(
                    '<span class="pa-btn__label">' + label + '</span>' +
                    '<span class="pa-btn__price">' + price + '</span>'
                );
        }
    };

    $(document).ready(function () {
        PA.init();
    });

})(jQuery);
