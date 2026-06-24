# GA4 Event Tracking: AI Employee Setup Landing Page

> **Task**: AIJ-304 — Track clicks from X → landing page → Stripe/Calendly
> **Status**: Draft — needs Jai to add to WordPress
> **Date**: 2026-05-23

## What This Tracks

| Event Name | Trigger | Parameters |
|------------|---------|------------|
| `begin_checkout` | Stripe payment button click | `item_id: audit-setup`, `value: 999`, `currency: USD` |
| `schedule_call` | Calendly booking button click | `source: landing_page`, `cta_location: hero \| pricing \| faq` |
| `cta_click` | Any CTA button click | `cta_type: stripe \| calendly`, `cta_location: hero \| pricing \| faq \| bottom` |
| `utm_source_capture` | On page load if UTM params present | `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` |

## Implementation

Add this to WordPress **Appearance → Theme File Editor → header.php** (inside `<head>`), or use a custom HTML widget/plugin like "Insert Headers and Footers":

```html
<!-- GA4 Base + AI Employee Event Tracking -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX', {
    page_title: 'AI Employee Setup',
    page_location: window.location.href
  });

  // Capture UTM params on load
  (function() {
    var params = new URLSearchParams(window.location.search);
    var utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
    var hasUtm = utmKeys.some(function(k) { return params.get(k); });
    if (hasUtm) {
      gtag('event', 'utm_source_capture', {
        utm_source: params.get('utm_source') || '(none)',
        utm_medium: params.get('utm_medium') || '(none)',
        utm_campaign: params.get('utm_campaign') || '(none)',
        utm_content: params.get('utm_content') || '(none)'
      });
    }
  })();

  // Track all CTA clicks
  document.addEventListener('click', function(e) {
    var link = e.target.closest('a');
    if (!link) return;
    var href = (link.href || '').toLowerCase();
    var text = (link.textContent || '').trim().substring(0, 100);
    
    // Detect CTA type
    var ctaType = '';
    if (href.includes('stripe.com') || href.includes('buy.stripe.com')) ctaType = 'stripe';
    else if (href.includes('calendly.com')) ctaType = 'calendly';
    
    if (!ctaType) return;
    
    // Detect location on page
    var ctaLocation = 'unknown';
    var rect = link.getBoundingClientRect();
    var pageHeight = document.documentElement.scrollHeight;
    var clickPercent = (rect.top + window.scrollY) / pageHeight;
    if (clickPercent < 0.25) ctaLocation = 'hero';
    else if (clickPercent < 0.6) ctaLocation = 'mid';
    else ctaLocation = 'bottom';

    // Fire generic CTA event
    gtag('event', 'cta_click', {
      cta_type: ctaType,
      cta_location: ctaLocation,
      cta_text: text
    });

    // Fire platform-specific events
    if (ctaType === 'stripe') {
      gtag('event', 'begin_checkout', {
        item_id: 'audit-setup',
        value: 999,
        currency: 'USD',
        cta_location: ctaLocation
      });
    } else if (ctaType === 'calendly') {
      gtag('event', 'schedule_call', {
        source: 'landing_page',
        cta_location: ctaLocation
      });
    }
  });
</script>
```

## Setup Steps (for Jai)

1. **Replace `G-XXXXXXXXXX`** with your actual GA4 Measurement ID from Google Analytics
2. If you don't have GA4 yet: go to analytics.google.com → Create property → Get Measurement ID
3. Add the script to WordPress:
   - **Option A**: Install "Insert Headers and Footers" plugin → paste in Header section
   - **Option B**: Appearance → Theme File Editor → header.php → paste before `</head>`
4. Test by visiting the page and clicking buttons — check Realtime report in GA4
5. UTM links from X threads (e.g. `?utm_source=x&utm_medium=thread&utm_campaign=audit-offer&utm_content=thread-2`) will auto-capture

## Conversion Funnel in GA4

Once installed, create a funnel in GA4 Explorations:

```
X thread click (UTM capture) → Landing page view → CTA click (stripe/calendly) → Checkout/Booking
```

## UTM Links Already Deployed

Threads 2-7 in the X posting queue already have UTM params:
- `utm_source=x`
- `utm_medium=thread`
- `utm_campaign=audit-offer`
- `utm_content=thread-N` (where N = thread number)

This script will capture those automatically on page load.
