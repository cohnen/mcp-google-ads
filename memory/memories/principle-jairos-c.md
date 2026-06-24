---
id: principle-1778878924866-jairos-c
category: principle
confidence: 0.8
tags: ["heartbeat", "autonomy", "execution", "momentum", "jairo-preference"]
lifecycle: active
created: 2026-05-15T21:02:04.864Z
last_accessed: 2026-05-15T21:02:04.864Z
access_count: 0
---
Jairo's core frustration: "If I'm not egging you on, nothing happens and then I forget." The system must maintain momentum autonomously. Agents should always be advancing toward objectives, only surfacing to Jairo when they need a decision or have results. Silence = death. The priority heartbeat cron (#152, every 2h) is the first fix — it reads all tasks and executes the top priority without human prompting. Future: all agent design should optimize for autonomous forward movement, not status reporting.
