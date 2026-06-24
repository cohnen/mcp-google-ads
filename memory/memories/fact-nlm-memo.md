---
id: fact-1777224978512-nlm-memo
category: fact
confidence: 0.8
tags: ["nlm", "memory", "notebooklm", "pipeline"]
lifecycle: active
created: 2026-04-26T17:36:18.512Z
last_accessed: 2026-04-26T17:36:18.512Z
access_count: 0
---
NLM Memory Store built and deployed (April 2026). Three-layer architecture: Active (monthly) → Archive (3 month) → Long-Term (quarterly distillation). Session cleaner achieves 73-89% reduction. 9 notebooks created across 3 domains (business, content, system). Crons: #100 daily, #101 weekly, #102 monthly dream, #103 quarterly. State tracked in memory/nlm-state.json. Scripts in scripts/nlm/. Agents query via `nlm notebook query` and `nlm cross query`. Key lesson: `process.env.KIMAKI` is set to `1` by kimaki runtime — use KIMAKI_BIN instead. Also `import.meta.dirname` in Node ESM resolves to CWD, not script dir — use `fileURLToPath(import.meta.url)` + `dirname()`.
