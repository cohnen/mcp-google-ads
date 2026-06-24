# FAQ Schema + Pricing FAQ for AI Employee Page

> **Task**: AIJ-406 — Add FAQ schema + pricing FAQ to /ai-employee/ (page ID 602)
> **Target query**: "How much does AI employee setup cost?"
> **Created**: 2026-05-30
> **Status**: Draft ready for Jai to add to WordPress

---

## JSON-LD FAQ Schema

Add this to the `<head>` or before `</body>` of the AI Employee page (page ID 602) via a WordPress code snippet plugin or header injection:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How much does AI employee setup cost?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "AI employee setup starts at $999 for a complete AI Employee Setup package. This includes a full workflow audit of your business, custom AI agent configuration for your highest-ROI tasks, integration with your existing tools (email, CRM, scheduling), a 45-minute strategy call, and 30 days of email support. Most businesses see ROI within the first week of deployment."
      }
    },
    {
      "@type": "Question",
      "name": "What is an AI employee?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "An AI employee is a custom-configured AI agent that handles repetitive business tasks autonomously — like responding to emails, qualifying leads, scheduling appointments, generating reports, and managing customer follow-ups. Unlike generic chatbots, an AI employee is trained on your specific workflows and tools, so it works the way your business works. Setup takes 48 hours with AIwithJai's done-for-you service."
      }
    },
    {
      "@type": "Question",
      "name": "How long does AI employee setup take?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "AIwithJai's AI Employee Setup takes 48 hours from your strategy call. The process includes a 45-minute audit call to identify your highest-ROI automation opportunities, followed by custom configuration of your AI agents. You receive a working AI employee integrated with your existing tools — email, CRM, calendar, and more."
      }
    },
    {
      "@type": "Question",
      "name": "What tasks can an AI employee handle for a small business?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "AI employees can handle lead qualification and follow-up, email drafting and response, appointment scheduling, customer support triage, report generation, social media posting, data entry, invoice processing, meeting summaries, and proposal drafting. AIwithJai identifies the 3-5 tasks with the highest time savings during your audit call and configures agents specifically for those workflows."
      }
    },
    {
      "@type": "Question",
      "name": "Do I need technical skills to use an AI employee?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No. AIwithJai's service is fully done-for-you. You don't need to code, configure APIs, or learn any platforms. Your AI employee comes pre-configured and integrated with your existing business tools. You interact with it the same way you'd delegate to a human assistant — through email, Slack, or your CRM."
      }
    },
    {
      "@type": "Question",
      "name": "How is AIwithJai different from hiring a virtual assistant?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "An AI employee works 24/7, never takes sick days, responds in seconds instead of hours, and scales without hiring. A virtual assistant costs $800-$2,000/month and handles one task at a time. AIwithJai's $999 setup is a one-time cost — your AI employee runs continuously. For most small businesses, the AI employee handles 10-20 hours of repetitive work per week that would otherwise go undone or fall on the owner."
      }
    },
    {
      "@type": "Question",
      "name": "What tools does AIwithJai integrate with?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "AIwithJai integrates with Gmail, Outlook, Google Calendar, Calendly, HubSpot, Zoho, Slack, Notion, Trello, QuickBooks, Stripe, WordPress, and most tools with an API. During your audit call, we identify which tools you use daily and configure your AI employee to work inside your existing stack — no new software to learn."
      }
    }
  ]
}
</script>
```

---

## HTML FAQ Section

Add this section to the bottom of the AI Employee page (before the footer/CTA area):

```html
<section id="faq" style="max-width: 800px; margin: 40px auto; padding: 0 20px;">
  <h2>Frequently Asked Questions</h2>

  <details style="margin-bottom: 16px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
    <summary style="font-weight: 600; cursor: pointer; font-size: 1.1rem;">How much does AI employee setup cost?</summary>
    <p style="margin-top: 12px; line-height: 1.7;">AI employee setup starts at <strong>$999</strong> for a complete AI Employee Setup package. This includes a full workflow audit of your business, custom AI agent configuration for your highest-ROI tasks, integration with your existing tools (email, CRM, scheduling), a 45-minute strategy call, and 30 days of email support. Most businesses see ROI within the first week.</p>
  </details>

  <details style="margin-bottom: 16px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
    <summary style="font-weight: 600; cursor: pointer; font-size: 1.1rem;">What is an AI employee?</summary>
    <p style="margin-top: 12px; line-height: 1.7;">An AI employee is a custom-configured AI agent that handles repetitive business tasks autonomously — like responding to emails, qualifying leads, scheduling appointments, generating reports, and managing customer follow-ups. Unlike generic chatbots, an AI employee is trained on your specific workflows and tools. Setup takes 48 hours.</p>
  </details>

  <details style="margin-bottom: 16px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
    <summary style="font-weight: 600; cursor: pointer; font-size: 1.1rem;">How long does setup take?</summary>
    <p style="margin-top: 12px; line-height: 1.7;"><strong>48 hours</strong> from your strategy call. The process includes a 45-minute audit call to identify your highest-ROI automation opportunities, followed by custom configuration. You receive a working AI employee integrated with your existing tools.</p>
  </details>

  <details style="margin-bottom: 16px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
    <summary style="font-weight: 600; cursor: pointer; font-size: 1.1rem;">What tasks can an AI employee handle?</summary>
    <p style="margin-top: 12px; line-height: 1.7;">Lead qualification and follow-up, email drafting and response, appointment scheduling, customer support triage, report generation, social media posting, data entry, invoice processing, meeting summaries, and proposal drafting. We identify the 3-5 tasks with the highest time savings during your audit call.</p>
  </details>

  <details style="margin-bottom: 16px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
    <summary style="font-weight: 600; cursor: pointer; font-size: 1.1rem;">Do I need technical skills?</summary>
    <p style="margin-top: 12px; line-height: 1.7;">No. The service is fully done-for-you. You don't code, configure APIs, or learn new platforms. Your AI employee comes pre-configured and integrated. You interact with it like delegating to a human assistant — through email, Slack, or your CRM.</p>
  </details>

  <details style="margin-bottom: 16px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
    <summary style="font-weight: 600; cursor: pointer; font-size: 1.1rem;">How is this different from hiring a virtual assistant?</summary>
    <p style="margin-top: 12px; line-height: 1.7;">An AI employee works 24/7, never takes sick days, responds in seconds, and scales without hiring. A VA costs $800-$2,000/month. AIwithJai's $999 setup is one-time — your AI employee runs continuously, handling 10-20 hours of repetitive work per week.</p>
  </details>

  <details style="margin-bottom: 16px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
    <summary style="font-weight: 600; cursor: pointer; font-size: 1.1rem;">What tools does it integrate with?</summary>
    <p style="margin-top: 12px; line-height: 1.7;">Gmail, Outlook, Google Calendar, Calendly, HubSpot, Zoho, Slack, Notion, Trello, QuickBooks, Stripe, WordPress, and most tools with an API. We configure everything to work inside your existing stack.</p>
  </details>
</section>
```

---

## Implementation Steps for Jai

1. **FAQ Schema**: Add the JSON-LD script to WordPress → Appearance → Theme Editor → header.php (before `</head>`), OR use a "Header and Footer Scripts" plugin and paste it in the per-page header injection for page ID 602
2. **FAQ HTML**: Edit page ID 602 in WordPress, switch to HTML/Code editor, paste the FAQ section HTML before the final CTA area
3. **Validate**: Test the schema at https://search.google.com/test/rich-results — paste the page URL and confirm "FAQ" rich result is detected
4. **Re-index**: Submit the page URL in Google Search Console → URL Inspection → "Request Indexing"

---

## Why This Matters

- Google AI Overview and Perplexity both cite pages with FAQ schema for pricing queries
- The "$999" price point is currently invisible to AI engines (cheapest competitor mention is $1,000-$5,000)
- Structured FAQ data is one of the strongest signals for AI citation — Google's documentation explicitly states FAQ rich results appear in AI Overview answers
- 7 questions cover the full buyer journey: cost → what is it → speed → scope → ease → comparison → tools
