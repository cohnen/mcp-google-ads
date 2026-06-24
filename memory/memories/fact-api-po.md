---
id: fact-1778020120355-x-api-po
category: fact
confidence: 1
tags: ["x-api", "twitter", "posting", "permissions", "403"]
lifecycle: active
created: 2026-05-05T22:28:40.355Z
last_accessed: 2026-05-05T22:28:40.355Z
access_count: 0
---
**X API Posting — Permissions Issue (2026-05-05):**
- X API v2 can create new tweets (worked: tweet ID 2051791049450791044)
- But replying to tweets returns 403 "You are not permitted to perform this action"
- The API app credentials (from newsletter project .env) likely have "Read Only" or "Read + Write" but not the right oauth1 permissions for threaded replies
- Creds location: /Users/Shared/clawd/newsletter/.env (TWITTER_API_KEY, TWITTER_API_SECRET, TWITTER_ACCESS_TOKEN, ACCESS_SECRET, BEARER_TOKEN)
- Access token belongs to user 30160358 (which is @AIwithJai based on JAIFULLY_TWITTER_ACCOUNT_ID_AI_WITHJAI)
- Solution options: (1) Regenerate access token with read+write+DM permissions at developer.x.com, (2) Post each tweet as standalone and manually thread, (3) Use bird CLI with --auth-token flag using cookie creds
(source: session ses_20721ce5fffezC2I7xqN2qtECs)
