---
id: decision-1778627224467-hermes-k
category: decision
confidence: 0.8
tags: ["hermes", "kanban", "kimaki", "opencode", "migration", "architecture"]
lifecycle: active
created: 2026-05-12T23:07:04.467Z
last_accessed: 2026-05-12T23:07:04.467Z
access_count: 0
---
Hermes kanban pattern is valuable but Hermes engine is too slow (10x slower than Kimaki). Decision: port the kanban SQLite schema + dispatcher pattern to Kimaki/Opencode. Keep: schema (tasks, task_links, task_events, task_runs, task_comments), pipeline concept, human gates. Replace: Hermes workers with sessions_spawn, Hermes skills with Kimaki skills, Hermes dispatcher with Node.js cron. Build: kanban.mjs CLI + dispatcher script. First test case: CMO pipeline. Source: Jairo directive, 2026-05-12.
