# Tasks: Inkstone

> **Last updated**: 2026-05-10
> **Updated by**: Clawver (Hermes)
> **Project name**: Inkstone (砚) — agentic MCP memory server with dream cycle

## Phase 1: Core Cognitive Layer (P0) — DONE

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| INK-001 | Scaffold TypeScript MCP server project | ✅ done | Clawver | `@modelcontextprotocol/sdk`, sql.js WASM, project structure |
| INK-002 | Implement unified SQLite schema (with namespaces) | ✅ done | Clawver | Merged best-of-both + hierarchical namespaces + custom FTS |
| INK-003 | Implement `memory_search` tool | ✅ done | Clawver | Hybrid FTS + vector + graph + decay boost + namespace filter |
| INK-004 | Implement `memory_write` tool | ✅ done | Clawver | With namespace, lifecycle, tags, confidence |
| INK-005 | Implement `memory_get` tool | ✅ done | Clawver | Read specific entry by path/id |
| INK-006 | Implement dream cycle v1 (steps 1-8) | ✅ done | Clawver | Decay + distill + lifecycle + trivia prune + archive |
| INK-007 | Multi-user auth system (users, ACL, API keys) | ✅ done | Clawver | 3 new tables, 5 new MCP tools, CLI user management |
| INK-008 | Project rename Palimpsest → Inkstone | ✅ done | Clawver | All docs, code, package.json, CLI binary updated |

## Phase 2: Stash-Inspired Epistemic Layer (P1) — DONE

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| INK-009 | Hierarchical namespaces in schema + search/write | ✅ done | Clawver | Recursive reads, precise writes, namespace filter in search |
| INK-010 | Goal inference + `memory_goals` tool | ✅ done | Clawver | LLM extracts goals from new facts, list/complete/abandon |
| INK-011 | Failure pattern detection + `memory_failures` tool | ✅ done | Clawver | Cluster "tried X, failed" observations |
| INK-012 | Contradiction detection + `memory_contradictions` tool | ✅ done | Clawver | Flag conflicts, supersedes relations |
| INK-013 | Hypothesis tracking + `memory_hypotheses` tool | ✅ done | Clawver | Open/confirmed/rejected with confidence |
| INK-014 | Self-model convention + `memory_self_model` tool | ✅ done | Clawver | `/agents/{id}/self/*` namespace convention |
| INK-015 | Session summarization → wiki → DB pipeline | ✅ done | Clawver | `memory_summarize` + `memory_consolidate` tools |

## Phase 3: Multi-User & Transport (P1) — IN PROGRESS

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| INK-016 | Multi-user auth (users, ACL, API keys) | ✅ done | Clawver | P0 | Single-user default, first user flips to multi-user |
| INK-017 | Namespace ACL (grant/revoke per user) | ✅ done | Clawver | P0 | `namespace_grant`/`namespace_revoke` MCP tools + CLI |
| INK-018 | Per-user decay profile overrides | ⏳ pending | - | P2 | `user_decay_profiles` table exists, `getEffectiveHalfLife()` ready, needs wiring into dream cycle |
| INK-019 | HTTP transport (StreamableHTTP) | ⏳ pending | - | P1 | For remote/team access alongside stdio |
| INK-020 | Auth via HTTP Bearer token header | ⏳ pending | - | P1 | Depends on INK-019. Extract from Authorization header instead of `_apiKey` param |

## Phase 4: Ingestion & Integration (P2)

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| INK-021 | ChatGPT export ingestion | ⏳ pending | - | P2 | Wire /Volumes/SSD/chatgpt_export/ → pipeline. 2,229 conversations |
| INK-022 | NLM sync tools (optional) | ⏳ pending | - | P3 | `memory_nlm_sync` + `memory_nlm_query`. Returns "not configured" if no NLM creds |
| INK-023 | Wire Hermes + OpenCode to MCP server | ⏳ pending | - | P1 | Add to config.yaml + opencode.json |
| INK-024 | Patch Hippocampus → thin MCP client | ⏳ pending | - | P2 | Context injection only, all storage/retrieval via MCP |
| INK-025 | Patch Memex → thin MCP client | ⏳ pending | - | P2 | Same as above, TypeScript → MCP calls |

## Phase 5: Open Source & Benchmarking (P3)

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| INK-026 | Public repo prep (README, LICENSE, CI) | ⏳ pending | - | P2 | README.md, MIT LICENSE, .gitignore, CONTRIBUTING.md, GitHub Actions |
| INK-027 | npm package publish as `inkstone-mcp` | ⏳ pending | - | P3 | Package for npx convenience |
| INK-028 | LongMemEval benchmark | ⏳ pending | - | P3 | Credibility gap vs MemPalace's 96.6% R@5 |
| INK-029 | Admin dashboard (web UI) | ⏳ pending | - | P3 | User management, namespace browser, decay visualizer |

## Key Decisions

| Decision | Rationale | Date |
|----------|-----------|------|
| Build from scratch, not fork | No project hits 70% of requirements. Vestige (closest) is Rust/AGPL. Stash requires Postgres. | 2026-05-09 |
| sql.js WASM over better-sqlite3 | Zero native compilation, works everywhere. better-sqlite3 optional for speed. | 2026-05-09 |
| Custom FTS (no FTS5 in sql.js) | sql.js doesn't support FTS5. Built tokenization + BM25 scoring manually. | 2026-05-09 |
| NLM sync is optional | Not a core requirement. Tools return "not configured" if no NLM creds. No hard dependency. | 2026-05-10 |
| Multi-user for businesses | Per-user namespaces, ACL, API key auth. Single-user still works zero-config. | 2026-05-10 |
| Project renamed to Inkstone | Palimpsest sounds like "invest". Inkstone (砚) = ink-grinding stone, layered memory metaphor. | 2026-05-10 |

## Completed This Session (2026-05-12)

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| INK-030 | Graph traversal layer (BFS, path, centrality, contradiction chains) | ✅ done | Clawver | 5 new MCP tools (memory_graph_*), full graph-native agent queries |
| INK-031 | Gemini deep archive integration | ✅ code written | Clawver | Upload pipeline + query fallback; REST endpoints may need adjustment during live test |
| INK-032 | Test Gemini integration with live API | 🔄 pending | - | Need to set GEMINI_API_KEY, create/store, run first upload batch |

## Phase 6: Agent-Native Graph & Deep Archive — DONE (code)

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| INK-030 | Graph traversal API | ✅ done | Clawver | P1 | BFS, path finding, centrality, contradiction/consequence/cause chains |
| INK-031 | Graph MCP tools (5) | ✅ done | Clawver | P1 | memory_graph_neighbors, path, contradictions, context, centrality |
| INK-032 | Gemini REST client | ✅ done | Clawver | P1 | Generic client with retry, rate-limit, base64 inline upload |
| INK-033 | Gemini sync pipeline | ✅ done | Clawver | P1 | Upload Inkstone summary chunks to Gemini with custom_metadata |
| INK-034 | Gemini query fallback | ✅ done | Clawver | P1 | Search Inkstone first, fallback to Gemini if results < minimumLocal |
| INK-035 | Wire graph into search scoring | ⏳ pending | - | P2 | Replace simple count-based graphBoost with traversal-aware boost |

---

## What's Working Now

### Graph (Agent-Native)
- **memory_graph_neighbors** — get connected chunks by relation type
- **memory_graph_path** — shortest path between two chunks
- **memory_graph_contradictions** — find what contradicts a chunk
- **memory_graph_context** — full neighborhood up to depth N
- **memory_graph_centrality** — most connected chunks

### Gemini Deep Archive
- **memory_gemini_sync** — batch-upload summary chunks to Gemini File Search
- **memory_gemini_query** — local search + Gemini fallback with automatic threshold

### Schema Changes
- Added `gemini_sync` table (optional, created on first sync)
- No migration needed for existing inkstone.db

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| INK-032 | Graph search enhancement (integrate traversal into hybrid scoring) | ⏳ pending | - | P2 | Use context-graph as context injection enrichment |
| INK-033 | Gemini sync cron (auto-upload after session ingestion) | ⏳ pending | - | P2 | Wire `ingest-sessions` → `gemini_sync` |
| INK-034 | End-to-end Gemini live test | ⚠️ blocked | - | P1 | LIVE TEST DONE: endpoints wrong (/file_search_stores → /corpora), 429 quota exceeded. Needs: 1) fix client.ts endpoints, 2) check billing on Google AI project. Report: INK-034-test-results.md |
