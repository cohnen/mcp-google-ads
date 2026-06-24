---
id: correction-1778457158953-for-spaw
category: correction
confidence: 0.8
tags: ["spawning", "agents", "AGENTS.md"]
lifecycle: active
created: 2026-05-10T23:52:38.953Z
last_accessed: 2026-05-10T23:52:38.953Z
access_count: 0
---
For spawning threads, follow AGENTS.md instructions (use spawn-thread-agent skill with sessions_spawn + message thread-create), NOT kimaki system-message.js (which uses kimaki send --agent). Valid agent options are "plan" and "build", not "opencode".
