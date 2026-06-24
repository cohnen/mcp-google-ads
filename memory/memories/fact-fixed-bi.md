---
id: fact-1778276873080-fixed-bi
category: fact
confidence: 0.8
tags: ["bird-cli", "x-twitter", "auth", "fix"]
lifecycle: active
created: 2026-05-08T21:47:53.080Z
last_accessed: 2026-05-08T21:47:53.080Z
access_count: 0
---
Fixed bird CLI auth by adding AUTH_TOKEN and CT0 env vars to .env (bird CLI expects these names, not X_auth_token/X_ct0). Safari cookie EPERM was a red herring — Full Disk Access not needed. Restart kimaki required for .env changes to take effect in crons.
