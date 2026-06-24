---
id: fact-1778884595174-memex-ni
category: fact
confidence: 0.8
tags: ["memex", "nlm", "pipeline", "openrouter", "audit-finding"]
lifecycle: active
created: 2026-05-15T22:36:35.174Z
last_accessed: 2026-05-15T22:36:35.174Z
access_count: 0
---
MEMEX nightly pipeline root cause: OpenRouter credits exhausted (HTTP 402 on google/gemini-2.0-flash-001). Session summarization fails, fallback minimax-m2.5:free also fails. NLM state tracking timestamps are stale because memex nightly doesn't update nlm-state.json after runs. Wiki IS indexed into memory.sqlite (3433 wiki_entity, 293 wiki_concept chunks). NLM notebooks are live (154+ sources in business, updated May 13-15). The 178 "discovered" sessions in nlm-tracking.db are from nlm-daily-pipeline.mjs, separate from memex nightly which uses its own tracking. Fix: top up OpenRouter credits. (source: agent OS audit session ses_1d45d123affeyajE3sD61PMBHN, 2026-05-15)
