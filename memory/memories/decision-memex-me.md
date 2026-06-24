---
id: decision-1777428537598-memex-me
category: decision
confidence: 0.8
tags: ["memex", "memory", "architecture", "build"]
lifecycle: active
created: 2026-04-29T02:08:57.598Z
last_accessed: 2026-04-29T02:08:57.598Z
access_count: 0
---
Memex memory plugin build in progress. Key design decisions: (1) Wiki as git-tracked source of truth, SQLite as derived cache, NLM as derived cloud view. (2) Private GitHub repo "memex" for disaster recovery. (3) Gemini Flash session summarization using opencode's compaction prompt. (4) One nightly pipeline replaces all fragmented scripts. (5) Memory half-life decay from HippocampAI (90d prefs, 30d facts, 14d events). (6) HARD: No trivia filter — only store project-specific info, never general knowledge. Build agent working in thread 1498862753266536590. (source: session ses_230aa83efffeP3LNGQVeL7to3Z, 2026-04-29)
