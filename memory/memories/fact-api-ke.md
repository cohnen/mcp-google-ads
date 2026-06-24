---
id: fact-1778019866755-x-api-ke
category: fact
confidence: 1
tags: ["x-api", "twitter", "credentials", "missing", "posting"]
lifecycle: active
created: 2026-05-05T22:24:26.755Z
last_accessed: 2026-05-05T22:24:26.755Z
access_count: 0
---
**X API Keys — NOT configured (2026-05-05):** There are NO X/Twitter API keys (API key, API secret, bearer token, access token, access secret) stored anywhere in the project. No env files, no JSON configs, no TOOLS.md entries have them. Bird CLI was being used with browser cookie auth which is unreliable. To post via X API v2, we need: X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET (OAuth 1.0a for posting). These need to be created at developer.x.com and added to env. (source: search of all env files and configs, 2026-05-05)
