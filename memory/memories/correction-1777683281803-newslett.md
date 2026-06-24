---
id: correction-1777683281803-newslett
category: correction
confidence: 0.8
tags: ["newsletter", "git", "corruption", "fix"]
lifecycle: active
created: 2026-05-02T00:54:41.803Z
last_accessed: 2026-05-02T00:54:41.803Z
access_count: 0
---
Newsletter repo fix: /Users/Shared/clawd/newsletter had corrupted .git from partial clone (blob:none). Old .git_corrupted had the remote URL but was broken. A previous agent re-initialized git but forgot to add remote origin back, so NLM refresh couldn't push. Fixed by fresh clone via `gh repo clone -- --depth=50` and swapping .git dirs. Root cause: partial clone + re-init without remote. (source: session 2026-05-01, audit recovery)
