---
id: correction-1777853603929-when-spa
category: correction
confidence: 0.99
tags: ["kimaki", "agents", "spawning", "critical"]
lifecycle: active
created: 2026-05-04T00:13:23.929Z
last_accessed: 2026-05-04T00:13:23.929Z
access_count: 0
---
When spawning threads via `kimaki send --agent`, the ONLY valid options are **build** and **plan**. No other agent names work. This has been corrected multiple times — do not forget. (source: Jairo, 2026-05-03, ses_20fc0b6feffe9qLzWuKJqNyY92)
