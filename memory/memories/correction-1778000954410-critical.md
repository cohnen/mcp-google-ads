---
id: correction-1778000954410-critical
category: correction
confidence: 1
tags: ["kimaki", "agent-spawning", "critical", "repeated-mistake"]
lifecycle: active
created: 2026-05-05T17:09:14.410Z
last_accessed: 2026-05-05T17:09:14.410Z
access_count: 0
---
CRITICAL: `kimaki send --agent` ONLY accepts "build" or "plan". Never use custom names like "sales-agent", "kestrel", "general", etc. The agent identity comes from the workspace directory (--directory flag or the project's AGENTS.md/IDENTITY.md), NOT the --agent flag. This has been corrected 4+ times. STOP FORGETTING IT.
