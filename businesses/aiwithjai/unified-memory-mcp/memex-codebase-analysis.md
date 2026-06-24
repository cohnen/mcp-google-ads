# Memex Codebase Analysis → Inkstone Next Steps

> **Date**: 2026-05-09
> **Source**: Full read of `/Users/clawdbot/.config/opencode/plugins/memex/`

## What Memex Has (That We Can Port)

### Directly Portable (copy + minor edits)

| Component | File | LOC | What to Port |
|-----------|------|-----|-------------|
| Decay math + memory type taxonomy | `config.ts` | ~100 | `decayScore()`, `getHalfLife()`, 13 memory types, `MEMORY_TYPE_HALF_LIVES`, `SOURCE_TRUST` weights, `KNOWLEDGE_TYPE_WEIGHT`, `KNOWLEDGE_TYPE_TTL` |
| Hybrid search ranking | `sqlite.ts` | ~150 | `searchWiki()` — FTS5 BM25 + cosine + source trust + type weight + TTL decay + graph boost + superseded penalty. The fusion formula is the secret sauce |
| Entity extraction + wikilinks | `dream.ts` | ~200 | `extractAndUpdateEntities()`, `matchExistingEntitiesInText()`, `createEntityStub()`, `addBacklinkToEntity()`, `addWikiLinksToSummary()`, `parseSummaryFrontmatter()` |
| Trivia pruning | `dream.ts` | ~50 | `triviaPrune()`, `TRIVIA_PATTERNS`, `GEOGRAPHIC_TERMS`, specificity threshold |
| Summarization prompts | `summarize.ts` | ~80 | The "knowledge distiller" system prompt, anti-trivia instructions, structured template (Goal/Constraints/Decisions/Context/Files/Emotions) |
| Specificity scoring | `summarize.ts` | ~40 | `computeSpecificityScore()` — line ratio + bonuses for file paths/decisions/specifics |
| Evolution logic | `summarize.ts` | ~120 | `evolveAgainstExisting()` — supersede/merge/skip/append classification, `applySupersede()`, `applyMerge()` |
| Graph edge building | `dream.ts` | ~80 | `buildGraphEdges()` — heading overlap algorithm (needs ≥2 fix from our plan) |
| Zod tool schemas | `index.ts` | ~60 | Tool argument definitions for all 7 tools |

### Needs Adaptation (port + rework)

| Component | File | Issue | Fix |
|-----------|------|-------|-----|
| DB layer | `sqlite.ts` | libSQL Proxy wrapper is fragile | Switch to `better-sqlite3` (sync, simpler, faster for single-process) |
| Embedding search | `sqlite.ts` | Brute-force cosine (loads ALL embeddings into JS memory) | Use `sqlite-vec` extension or pre-filter by FTS5 results before embedding comparison |
| Manifest state | `manifest.ts` | JSON file read/write per operation, no concurrency safety | Migrate to SQLite `manifest` table with transactions |
| Session reader | `summarize.ts` | `kimaki session read` subprocess | Abstract into `SessionReader` interface — any source (Hermes logs, OpenCode DB, ChatGPT JSON) |
| LLM client | `summarize.ts`, `dream.ts` | Raw `fetch` to OpenRouter with manual retry | Create `LLMClient` abstraction: provider, model, retry, rate limit, fallback chain |
| Chunk IDs | `sqlite.ts` | `{path}::{chunkIndex}` — fragile if files move | Use content-hash-based IDs |
| Dream cycle orchestrator | `dream.ts` | Sequential steps, no error isolation | Each step should be independent (try/catch per step, log failures, continue) |
| Auto-retrieval hook | `index.ts` | OpenCode-specific `messages.transform` | Port the *pattern* (inject search results into user messages) — implementation depends on Inkstone's MCP transport |
| `buildGraphEdges()` | `dream.ts` | O(n²) heading comparison | Pre-filter with FTS5 shared terms, then only compare candidate pairs |
| `detectContradictions()` | `dream.ts` | LLM call per pair, capped at 200 pairs | Batch pairs into single LLM call, or pre-filter with embedding distance |

### Drop (don't port)

| Component | Reason |
|-----------|--------|
| `@google/generative-ai` dependency | Vestigial — imported in package.json but never used in source |
| `embedding_cache` table | Exists in schema but never written to — dead code |
| `dotenv` dependency | Overridden by custom `loadEnvFile()` in config.ts |
| `discoverEvergreenSources()` | Clawd-specific business directory walker |
| `nlm-sync.ts` entirely | Tight coupling to proprietary `nlm` CLI + NotebookLM API. Keep as optional plugin later |
| Nightly `gitCommitAndPush()` | Replace with Inkstone's own backup/sync strategy |

## Architecture Gaps in Memex (What Inkstone Adds)

These are the features Memex *doesn't have* that we planned from Stash/Vestige:

| Gap | Memex Status | Inkstone Solution |
|-----|-------------|---------------------|
| Lifecycle states (active→validated→stale→archived) | ❌ No lifecycle — memories just decay and get pruned | Add `lifecycle` column to chunks + transition logic in dream cycle |
| Multi-agent / namespaces | ❌ Single-user, flat category | Add `namespace` column with recursive matching |
| Goal inference | ❌ | New `goals` table + LLM extraction step in dream cycle |
| Failure patterns | ❌ | New `failure_patterns` table + clustering step in dream cycle |
| Hypothesis tracking | ❌ | New `hypotheses` table + evidence scan step in dream cycle |
| Causal links | ❌ Only `references` / `related_by_topic` / `supersedes` relation types | Add `causes` / `caused_by` relation types + extraction step |
| Agent self-model | ❌ | Convention: `/agents/{id}/self/*` namespace + dream cycle update step |
| ChatGPT ingestion | ❌ Only `kimaki` sessions | `SessionReader` interface → ChatGPT JSON adapter |
| LLM distillation (cluster+merge) | ⚠️ Partial — `evolveAgainstExisting()` does 1:1 comparison, not N:1 clustering | Add batch clustering step that groups similar chunks → merges → marks stale |
| Access tracking | ⚠️ `memory_decay.access_count` exists but never incremented | Increment on every `memory_search` hit + `memory_get` read |

## Proposed Next Steps (Ordered by Dependency)

### Step 1: Initialize Inkstone repo (PAL-001)

Create the project at `/Users/clawdbot/clawd/businesses/aiwithjai/unified-memory-mcp/` (renaming the folder later is fine).

```
inkstone/
├── src/
│   ├── config.ts          ← port from memex (strip clawd-specific paths)
│   ├── db/
│   │   ├── schema.ts      ← port + extend memex sqlite.ts schema
│   │   ├── connection.ts  ← new: better-sqlite3 connection manager
│   │   ├── migrate.ts     ← new: hippocampus.db + memex.sqlite → inkstone.db
│   │   └── wal.ts         ← new: WAL mode, checkpoint strategy
│   ├── search/
│   │   ├── hybrid.ts      ← port searchWiki() from memex sqlite.ts
│   │   ├── fts5.ts        ← extract FTS5-specific logic
│   │   ├── vector.ts      ← rewrite: sqlite-vec instead of brute-force
│   │   └── ranker.ts      ← extract ranking formula (trust + type + decay + graph)
│   ├── write/
│   │   ├── memory-write.ts  ← port + extend memex chunking + upsert
│   │   └── namespace.ts     ← new: hierarchical namespace resolution
│   ├── dream/
│   │   ├── cycle.ts       ← new: orchestrator (sequential steps, error isolation)
│   │   ├── decay.ts       ← port applyExponentialDecay() from memex
│   │   ├── entities.ts    ← port entity extraction from memex dream.ts
│   │   ├── trivia.ts      ← port triviaPrune() from memex
│   │   ├── graph.ts       ← port buildGraphEdges() from memex (+ heading ≥2 fix)
│   │   ├── contradictions.ts ← port + improve detectContradictions()
│   │   ├── distill.ts     ← new: N:1 LLM clustering (Memex only has 1:1 evolution)
│   │   ├── lifecycle.ts   ← new: lifecycle state transitions
│   │   ├── goals.ts       ← new: goal inference (from Stash plan)
│   │   ├── failures.ts    ← new: failure pattern detection (from Stash plan)
│   │   ├── causal.ts      ← new: causal link extraction (from Stash plan)
│   │   ├── hypotheses.ts  ← new: hypothesis tracking (from Stash plan)
│   │   └── self-model.ts  ← new: agent self-model update (from Stash plan)
│   ├── summarize/
│   │   ├── pipeline.ts    ← port from memex summarize.ts
│   │   ├── prompts.ts     ← port distiller prompts
│   │   ├── evolution.ts   ← port evolveAgainstExisting()
│   │   └── specificity.ts ← port computeSpecificityScore()
│   ├── ingest/
│   │   ├── session-reader.ts ← new: abstract interface
│   │   ├── kimaki.ts      ← port kimaki adapter from memex
│   │   ├── chatgpt.ts     ← new: ChatGPT JSON adapter
│   │   └── hermes-logs.ts ← new: Hermes session log adapter
│   ├── llm/
│   │   ├── client.ts      ← new: LLMClient abstraction (provider/model/retry/fallback)
│   │   ├── ollama.ts      ← new: Ollama provider (local-first default)
│   │   ├── openrouter.ts  ← new: OpenRouter provider (optional cloud)
│   │   └── prompts/       ← extracted prompt templates
│   ├── mcp/
│   │   ├── server.ts      ← new: MCP server entry point
│   │   └── tools.ts       ← port + extend Zod schemas from memex
│   └── index.ts           ← new: main entry point
├── package.json
├── tsconfig.json
├── README.md
└── .env.example
```

### Step 2: Port core DB + search (PAL-002, PAL-003)

- Copy `sqlite.ts` schema → `db/schema.ts` with extensions (lifecycle, namespace, goals, hypotheses, failure_patterns tables)
- Switch from `@libsql/client` to `better-sqlite3`
- Port `searchWiki()` → `search/hybrid.ts` with modular ranking
- Fix embedding search: replace brute-force with `sqlite-vec`

### Step 3: Port dream cycle v1 (PAL-006)

- Port decay, entities, trivia, graph, contradictions from `dream.ts`
- Add lifecycle transitions, N:1 distillation, access tracking
- Each step in own file under `dream/`
- Orchestrator runs steps sequentially with error isolation

### Step 4: Port summarization pipeline (PAL-016)

- Port `summarize.ts` → `summarize/pipeline.ts`
- Abstract `SessionReader` interface
- Port evolution logic (supersede/merge/skip/append)
- Migrate manifest from JSON file → SQLite table

### Step 5: Build MCP server + tools (PAL-003, PAL-004, PAL-005)

- `@modelcontextprotocol/sdk` stdio server
- Port 7 tools from memex + add 7 new tools from Stash plan
- Wire auto-retrieval hook pattern from memex's `messages.transform`

### Step 6: Migration script (PAL-007, PAL-008)

- Read hippocampus.db (Python/SQLite) + memex.sqlite → write inkstone.db
- Map old schemas to new unified schema
- Verify row counts, spot-check search quality

### Step 7: Stash epistemic layer (PAL-009 through PAL-014)

- Goals, failures, contradictions, causal links, hypotheses
- New dream cycle steps + new MCP tools
- Each gets its own module under `dream/` + `mcp/tools.ts` entry

## Estimated Effort

| Step | Port (new code) | Port (from memex) | Total |
|------|-----------------|-------------------|-------|
| 1. Repo scaffold | ~200 LOC | ~0 | ~200 |
| 2. DB + search | ~300 LOC | ~800 LOC | ~1,100 |
| 3. Dream cycle v1 | ~400 LOC | ~600 LOC | ~1,000 |
| 4. Summarization | ~200 LOC | ~500 LOC | ~700 |
| 5. MCP server + tools | ~500 LOC | ~100 LOC | ~600 |
| 6. Migration script | ~300 LOC | ~0 | ~300 |
| 7. Stash features | ~1,200 LOC | ~0 | ~1,200 |
| **Total** | **~3,100 LOC new** | **~2,000 LOC ported** | **~5,100 LOC** |

Memex is ~2,500 LOC of TypeScript (excluding dist/). We're porting ~80% of its logic and adding ~55% more for the Stash features + architectural improvements.
