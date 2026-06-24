---
id: fact-1777946036276-fixed-11
category: fact
confidence: 0.99
tags: ["kimaki", "crons", "agents", "fix"]
lifecycle: active
created: 2026-05-05T01:53:56.276Z
last_accessed: 2026-05-05T01:53:56.276Z
access_count: 0
---
Fixed 11 scheduled tasks in kimaki DB that had invalid agent names (kestrel, opencode, or empty). All set to "build". DB location: /Users/clawdbot/.kimaki/discord-sessions.db table scheduled_tasks. Agent stored in payload_json JSON field. (source: ses_20fc0b6feffe9qLzWuKJqNyY92, 2026-05-04)
