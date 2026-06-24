---
id: skill-1778094015974-bird-cli
category: skill
confidence: 1
tags: ["bird", "posting", "sop", "cli"]
lifecycle: active
created: 2026-05-06T19:00:15.974Z
last_accessed: 2026-05-06T19:00:15.974Z
access_count: 0
---
BIRD CLI POSTING SOP: 1) Use `bird tweet "text"` for first tweet, capture tweet ID from output URL. 2) Use `bird reply <id> "text"` for subsequent tweets, chain the previous reply ID. 3) X char limit is 280 chars. Count chars with `echo -n "text" | wc -c` BEFORE posting. 4) Error code 186 = tweet too long. 5) Newlines in tweets work with quoted strings. 6) Escape quotes inside tweet text with backslash. 7) bird-authed wrapper loads auth from ~/.config/bird/auth.env. 8) Auth check: `bird-authed whoami`.
