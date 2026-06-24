---
id: fact-1778086916173-twitter-
category: fact
confidence: 0.8
tags: ["twitter", "api", "posting", "bird-cli", "aiwithjai", "rate-limit"]
lifecycle: active
created: 2026-05-06T17:01:56.173Z
last_accessed: 2026-05-06T17:01:56.173Z
access_count: 0
---
Twitter API posting lessons (May 2026): 
1. bird CLI (GraphQL/cookie auth) got error 344 "daily limit" but Twitter API v2 (OAuth 1.0a from /Users/Shared/clawd/newsletter/.env) worked fine — they have separate quotas. Always prefer API v2 for posting.
2. API v2 reply 403 "not permitted" — cause unclear. Got 403 on rapid sequential replies (1.5s apart) regardless of content wording. Pausing longer between replies seemed to help. NOT confirmed as content filter (Jai corrected this assumption).
3. @AIwithJai X posting method: Twitter API v2 credentials from /Users/Shared/clawd/newsletter/.env (TWITTER_API_KEY, TWITTER_API_SECRET, TWITTER_ACCESS_TOKEN, TWITTER_ACCESS_TOKEN_SECRET). NOT bird CLI, NOT workspace .env files.
4. Thread posting: Use `twitter-api-v2` npm package with `client.v2.tweetThread([...])` — handles IDs, chaining, and timing automatically. Raw API v2 sequential replies with manual IDs caused 403s. Library: https://github.com/plhery/node-twitter-api-v2
5. NEVER ask Jai for X auth tokens — method is already known and documented.
