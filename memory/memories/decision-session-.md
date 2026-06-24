---
id: decision-1777985805185-session-
category: decision
confidence: 0.8
tags: ["audit", "wiki", "optimization", "session-audit"]
lifecycle: active
created: 2026-05-05T12:56:45.184Z
last_accessed: 2026-05-05T12:56:45.184Z
access_count: 0
---
Session audit optimization: (1) Wiki session summaries should include a `next_steps` tag — if empty/null, session is done. If populated, session has pending work. (2) Daily audit should read wiki summaries instead of re-parsing raw sessions via `kimaki session read`. Saves tokens and avoids timeout issues. (source: Jairo directive, 2026-05-05)
