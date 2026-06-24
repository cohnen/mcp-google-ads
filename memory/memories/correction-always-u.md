---
id: correction-1778296900666-always-u
category: correction
confidence: 0.8
tags: ["zoho", "mcporter", "tools", "cli"]
lifecycle: active
created: 2026-05-09T03:21:40.666Z
last_accessed: 2026-05-09T03:21:40.666Z
access_count: 0
---
ALWAYS use mcporter (config at /Users/clawdbot/clawd/config/mcporter.json) to access Zoho Books or Bigin data. The Zoho Books invoices tool is in the zoho-bigin server, NOT the zoho-books server. Format: npx mcporter call 'zoho-bigin.ZohoBooks_list_invoices' --config /Users/clawdbot/clawd/config/mcporter.json 'query_params={"organization_id":"2738724","per_page":"200"}'. Never use raw fetch/API calls for Zoho. Never use the old zoho-books-cli.js (returned empty data).
