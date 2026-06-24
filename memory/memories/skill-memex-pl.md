---
id: skill-1777957219430-memex-pl
category: skill
confidence: 0.95
tags: ["memex", "plugin", "dream-cycle", "entity-extraction", "ollama", "gemini", "wiki", "nightly-pipeline"]
lifecycle: active
created: 2026-05-05T05:00:19.430Z
last_accessed: 2026-05-05T05:00:19.430Z
access_count: 0
---
## Memex Plugin — Session Summary (2026-05-04/05)

### What was built
- Fixed ollama embedding empty return — nomic-embed-text 768-dim vectors now work; root cause was empty-text chunks from trailing newlines; fix: `.filter(c => c.trim().length > 0)` in `syncWikiIndex` (sqlite.ts)
- Added entity extraction to dream cycle — `extractAndUpdateEntities()` in dream.ts: scans summaries for `[[wiki-links]]`, matches existing entity names, creates stubs for 2+ source mentions, adds backlinks and wiki-links
- False entity prevention — `HEADING_SLUGS` set, `SKIP_ENTITY` set, heading-line filter in `addWikiLinksToSummary()`, removed noisy regex-based entity detection (too many false positives)
- Cleaned ~25 false entity stubs and false wiki-links from 11 summary files
- Dream cycle returns entity stats (entitiesCreated, backlinksAdded, wikilinksAdded)
- Gemini 429 handling: reduced retries 3→2, added auto-fallback to Ollama when rate limited, `MEMEX_GEMINI_DELAY_MS` env var

### Current state
- 79 wiki summaries across 3 domains (business:11, content:22, system:46)
- 40 entity files in wiki/entities/
- Dream cycle result: 121 indexed chunks, 6296 edges, 161 backlinks, 50 wiki-links
- Hybrid search (FTS5 + vector) confirmed working end-to-end
- Git repo exists at MEMEX_ROOT with remote origin (github.com/jairodriguez/memex) — 105 uncommitted changes
- Gemini free tier (15 RPM) is exhausted during bulk nightly runs; Ollama fallback works but produces shorter summaries

### Key files
- dream.ts: entity extraction + dream cycle
- sqlite.ts: empty chunk filter, wiki indexing
- summarize.ts: Gemini provider with 429 retry + Ollama fallback
- nightly.ts: pipeline orchestrator, auto-switches to Ollama on Gemini 429
- config.ts: domain dirs, NLM notebook IDs, embedding configs

### Next steps
- Get paid Gemini API key to avoid 429 rate limits during nightly runs
- Commit + push 105 changed files to github
- Investigate kimaki session read port conflicts
- Consider NLM mindmap as higher-level wiki organization layer
