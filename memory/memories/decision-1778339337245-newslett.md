---
id: decision-1778339337245-newslett
category: decision
confidence: 0.8
tags: ["newsletter", "pipeline", "content", "architecture"]
lifecycle: active
created: 2026-05-09T15:08:57.245Z
last_accessed: 2026-05-09T15:08:57.245Z
access_count: 0
---
Newsletter pipeline full rebuild chosen over quick fix. Two-phase architecture: Phase 1 (NLM intelligence) stays as-is, Phase 2 (Claude voice rewrite) replaces the old NLM writing step. New handoff format between phases. Hook generator + story rewrite as separate Claude-powered steps. Anti-slop rules baked in: no colons in titles, no numbered framework lists, narrative arc instead. (source: Jairo decision, 2026-05-09, session ses_1f32d1d2cffe4sNlCPQ1sKwPyh)
