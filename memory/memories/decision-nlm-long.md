---
id: decision-1777226810604-nlm-long
category: decision
confidence: 0.8
tags: ["nlm", "memory-system", "plugin", "long-term-memory"]
lifecycle: active
created: 2026-04-26T18:06:50.604Z
last_accessed: 2026-04-26T18:06:50.604Z
access_count: 0
---
NLM long-term memory integrated into memory-system plugin. Every user message now queries NotebookLM active notebooks alongside local SQLite search. Rate limited to 40/day, 12s timeout, smart triggering (skips short/ack messages). Plugin compiled and ready. Takes effect on next session start.
