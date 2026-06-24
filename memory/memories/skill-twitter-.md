---
id: skill-1777985932551-twitter-
category: skill
confidence: 1
tags: ["twitter-api", "credentials", "posting", "bird-cli"]
lifecycle: active
created: 2026-05-05T12:58:52.551Z
last_accessed: 2026-05-05T12:58:52.551Z
access_count: 0
---
Twitter API v2 keys are in `/Users/Shared/clawd/newsletter/.env`. Contains TWITTER_API_KEY, TWITTER_API_SECRET, TWITTER_ACCESS_TOKEN, TWITTER_ACCESS_TOKEN_SECRET, TWITTER_BEARER_TOKEN. Also has JAIFULLY_API_KEY and JAIFULLY_TWITTER_ACCOUNT_ID_AI_WITHJAI. When bird CLI fails (error 226 "automated" or "no ID returned"), fall back to Twitter API v2 using OAuth 1.0a signing. Note: cannot `source` the .env directly (special chars break), must parse with Node.js fs.readFileSync. (source: Jai directive, 2026-05-05, ses_207fd8abdffe261LUJhyKiAQlK)
