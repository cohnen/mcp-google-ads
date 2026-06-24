---
id: rule-1778370541914-when-pos
category: rule
confidence: 1
tags: ["critical", "bird-cli", "x-posting", "rate-limit", "anti-ban"]
lifecycle: active
created: 2026-05-09T23:49:01.914Z
last_accessed: 2026-05-09T23:49:01.914Z
access_count: 0
---
When posting X threads via bird CLI, add a 30-60 second delay between each tweet/reply in the chain. No delays = bot detection = error 226 ban. Use `sleep 45` between each `bird reply` call. For scheduled thread posts, chain them with delays baked in. This is non-negotiable. (source: Jairo feedback 2026-05-09, session ses_1f1aca4c5ffeSMhLvK3TW7D9Xx)
