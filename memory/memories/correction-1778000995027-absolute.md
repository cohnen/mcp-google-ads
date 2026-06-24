---
id: correction-1778000995027-absolute
category: correction
confidence: 1
tags: ["correction", "frustration", "kimaki", "agent-spawning", "critical", "repeated-mistake"]
lifecycle: active
created: 2026-05-05T17:09:55.027Z
last_accessed: 2026-05-05T17:09:55.027Z
access_count: 0
---
ABSOLUTE RULE: `kimaki send --agent` ONLY accepts "build" or "plan". There is NO "general" agent. There are NO other agent names. Only TWO options: build and plan. This has been corrected 5+ times. The agent identity comes from the workspace directory, NOT the --agent flag. Never use any other agent name.
