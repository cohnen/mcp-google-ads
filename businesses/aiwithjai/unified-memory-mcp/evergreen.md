# Evergreen Document: Inkstone

> **Last updated**: 2026-05-09
> **Updated by**: Clawver (Hermes)
> **Project status**: in_progress (v0.1 built: 14 MCP tools, 14 dream steps, custom FTS, migration done, sql.js WASM SQLite)

---

## What Is This Project?

**Inkstone** is an agentic MCP memory server with a working dream cycle — automatic decay, consolidation, and archival that keeps your agent's memory from rotting into noise. One DB, one server, any client (Hermes, OpenCode, Kimaki, Claude Code, etc.).

The name comes from *inkstone* (砚) — the traditional stone used to grind ink for calligraphy. Each grinding builds upon previous residue, layering meaning over time. That's how agent memory should work: accumulated, refined, with traces of old knowledge blending into new understanding. That's exactly how agent memory should work: layered, with decay revealing what matters and consolidation preserving signal.

**Why not use an existing project?** See `competitor-analysis.md` for the full breakdown. TL;DR: No existing project checks even 70% of our requirements. The dream cycle + lifecycle + multi-agent + epistemic layer (goals, failures, hypotheses) is the novel contribution. Vestige (★526) is closest at 7/12 but is Rust/AGPL. MemPalace (★51K) has best-in-class retrieval but no decay/lifecycle/dream. Mem0 (★55K) accumulates forever. Karpathy's LLM Wiki has compounding knowledge but no search infra.

---

## Current State

### What's Working
- [x] Architecture designed (MCP server, TypeScript, SQLite)
- [x] Both existing systems analyzed at code level (schema, retrieval, dream cycle, tools)
- [x] Overlap mapped — 95% identical schema, competing context injection, duplicate indexing
- [x] Unified schema designed (best-of-both merge)
- [x] Unified dream cycle designed (exponential decay + lifecycle + entity extraction + distillation)
- [x] Tool surface defined (14 tools — 7 from Memex + 7 new from Stash plan)
- [x] MCP SDK v1.26.0 installed, Hermes native MCP client working
- [x] OpenRouter minimax-m2.5:free validated for extraction pipeline ($0, 196K context)
- [x] Competitor analysis complete (10 projects evaluated against 12 requirements)
- [x] Memex codebase fully audited (2,500 LOC, 10 source files, all functions mapped)
- [x] Stash-inspired features planned (goals, failures, hypotheses, causal links, contradictions, self-model, namespaces)
- [x] Karpathy Wiki / MemPalace / Mem0 comparison done

### What's In Progress
- [x] MCP server implementation (TypeScript) — v0.1 built, compiling clean
- [ ] Multi-user architecture (namespaces, auth, per-user decay, access control)
- [ ] Public repo cleanup (README, LICENSE, CI)

### What's Blocked
- [ ] N/A

### Not Started
- [ ] ChatGPT export ingestion pipeline (2,229 conversations → wiki → unified DB)
- [ ] Thin-client patches for Hippocampus plugin (Python → MCP calls)
- [ ] Thin-client patches for Memex plugin (TypeScript → MCP calls)
- [ ] npm package publishing
- [ ] HTTP transport (stdio first)
- [ ] LongMemEval benchmark (credibility gap vs MemPalace's 96.6% R@5)

---

## Key Decisions & Context

| Decision | Rationale | Date |
|----------|-----------|------|
| MCP server vs. merging into one plugin | Agnostic — any agent can call it. No Python/TS holy war. Both existing plugins become thin clients. | 2026-05-08 |
| TypeScript implementation | Memex (TS) has more unique features (NLM, summarization, entity extraction). MCP SDK is native TS. Less to port. | 2026-05-08 |
| SQLite (better-sqlite3) over libsql/Postgres | Local-first, zero config, single file, synchronous (simpler for single-process). Switching from libSQL Proxy wrapper which was fragile. | 2026-05-09 |
| stdio transport first | Simplest, works with both Hermes and OpenCode MCP clients out of the box. HTTP later if needed. | 2026-05-08 |
| Ollama default for embeddings + LLM | Local-first, $0, no API key. OpenRouter as optional cloud fallback. | 2026-05-09 |
| sqlite-vec over brute-force cosine | Memex loads ALL embeddings into JS memory — doesn't scale. sqlite-vec is a proper vector extension for SQLite. | 2026-05-09 |
| Hierarchical namespaces over flat category + source_agent | Stash-inspired. `/projects/inkstone/decisions`, `/agents/hermes/self/capabilities`. Recursive reads, precise writes. Replaces both `category` and `source_agent` fields. | 2026-05-09 |
| ChatGPT export → wiki → DB (not direct) | Follows existing session-to-wiki-v3 pipeline pattern. Wiki pages are the curated intermediate layer. | 2026-05-08 |
| Build from scratch, not fork | No project hits 70% of requirements. Vestige (closest) is Rust/AGPL. Stash requires Postgres. Port ~80% of Memex logic + add ~55% new code. | 2026-05-09 |
| manifest.json → SQLite manifest table | JSON file per-read/write is not concurrency-safe. Migrate to SQLite table with transactions. | 2026-05-09 |
| Session reader as abstract interface | Memex hardcodes `kimaki session read`. Inkstone supports multiple sources: kimaki, Hermes logs, ChatGPT JSON, plain text. | 2026-05-09 |
| NLM sync is optional | NLM (NotebookLM) integration is not a core requirement. Tools return "not configured" if NLM credentials aren't set. No hard dependency. | 2026-05-10 |
| Multi-user for businesses | Per-user namespaces with access control, auth layer, and per-user decay curves. Enables team/agency deployments where each user has isolated memory spaces with shared namespaces for org-level knowledge. | 2026-05-10 |
| Project renamed to Inkstone | Palimpsest sounds like "invest" and is hard to spell. Inkstone (砚) — the stone for grinding calligraphy ink — carries the same layered-memory metaphor with better phonetics and uniqueness for a public repo. | 2026-05-10 |

---

## Hard Rules

### DO
- Use the unified DB as single source of truth — no separate plugin DBs after migration
- Keep wiki/ as the canonical file store (markdown, human-readable, git-trackable)
- Test migration against both real DBs before cutover
- Preserve all existing data during migration (721 Hippocampus chunks + 328 Memex chunks)
- Run ChatGPT ingestion AFTER the unified server is live (avoid double-work)
- Port working code from Memex rather than rewriting from scratch
- Borrow *ideas* from Stash/Vestige/Engram, not code

### DON'T
- Don't delete hippocampus.db or memex.sqlite until unified DB is verified
- Don't add features the existing systems don't have (scope creep) — unify first
- Don't make the MCP server agent-specific — it must work for any MCP client
- Don't use brute-force cosine similarity for embedding search
- Don't use JSON files for state tracking (use SQLite tables)
- Don't depend on Docker, Postgres, or any external service for core functionality

---

## Architecture & Tools

### System Architecture
```
┌──────────────────────────────────────────────────┐
│ Inkstone MCP Server (TypeScript)               │
│                                                  │
│ DB: ~/.hermes/inkstone.db (SQLite + sqlite-vec)│
│ Wiki: ~/clawd/wiki/ (canonical file store)       │
│                                                  │
│ Tools (14):                                      │
│  • memory_search    (hybrid FTS5 + vec + graph)  │
│  • memory_write     (namespace + lifecycle + tags)│
│  • memory_get       (read specific entry)         │
│  • memory_dream     (14-step dream cycle)         │
│  • memory_summarize (session → wiki → DB)         │
│  • memory_goals     (goal inference + tracking)   │
│  • memory_failures  (failure pattern detection)   │
│  • memory_contradictions (contradiction surfacing)│
│  • memory_hypotheses (hypothesis tracking)        │
│  • memory_self_model (agent self-knowledge)       │
│  • memory_consolidate (manual consolidation)      │
│ • memory_global_search (cross-agent) │
│ • memory_nlm_sync (OPTIONAL - NotebookLM) │
│ • memory_nlm_query (OPTIONAL - NotebookLM) │
│                                                  │
│ Transport: stdio (+ HTTP later)                   │
│ Embeddings: Ollama (default) → OpenAI (fallback)  │
│ LLM: Ollama (default) → OpenRouter (fallback)     │
└──────┬───────────┬───────────┬───────────────────┘
       │           │           │
 ┌─────┴───┐ ┌─────┴───┐ ┌────┴─────┐
 │ Hermes  │ │OpenCode │ │ Any MCP  │
 │ (Python)│ │ (TS)    │ │  client  │
 └─────────┘ └─────────┘ └──────────┘
```

### Unified Schema
```sql
-- Core (from both, 95% identical)
meta(key TEXT PK, value TEXT)
files(path TEXT PK, source TEXT, hash TEXT, mtime TEXT, size INT)
chunks(id TEXT PK, path TEXT, source TEXT, namespace TEXT,
       knowledge_type TEXT, lifecycle TEXT DEFAULT 'active',
       start_line INT, end_line INT, hash TEXT, model TEXT,
       text TEXT, embedding BLOB, specificity_score REAL,
       half_life_days REAL, updated_at TEXT, last_verified TEXT)
chunks_fts (FTS5 on text, id, path, source, model, namespace)
embedding_cache(provider TEXT, model TEXT, hash TEXT, embedding TEXT, dims INT,
                updated_at TEXT)  -- actually use it this time
memory_relations(id TEXT PK, from_chunk_id TEXT, to_chunk_id TEXT,
                 relation_type TEXT,  -- references/related_by_topic/supersedes/causes/caused_by/contradicts/goal_progress/supports/weakens
                 weight REAL, created_at TEXT)
memory_decay(chunk_id TEXT PK, decay_score REAL, access_count INT,
             last_access TEXT, created_at TEXT)

-- From Memex
nlm_sync(id INTEGER PK AUTOINCREMENT, session_id TEXT, notebook_id TEXT,
         source_id TEXT, wiki_path TEXT, status TEXT, error TEXT, synced_at TEXT)

-- New: Stash-inspired
goals(id INTEGER PK AUTOINCREMENT, title TEXT, status TEXT DEFAULT 'active',
      source_chunk_id TEXT, namespace TEXT, created_at TEXT, updated_at TEXT)
failure_patterns(id INTEGER PK AUTOINCREMENT, pattern_text TEXT,
                 occurrence_count INT DEFAULT 1, first_seen TEXT, last_seen TEXT,
                 namespace TEXT, source_chunk_ids TEXT)
hypotheses(id INTEGER PK AUTOINCREMENT, statement TEXT, status TEXT DEFAULT 'open',
           confidence REAL DEFAULT 0.5, namespace TEXT,
           evidence_for TEXT, evidence_against TEXT,
           created_at TEXT, resolved_at TEXT)

-- New: Manifest (migrated from JSON file)
manifest(session_id TEXT PK, hash TEXT, wiki_path TEXT, date TEXT,
         domain TEXT, namespace TEXT, char_count INT, model TEXT,
         provider TEXT, nlm_source_id TEXT, retries INT,
         superseded BOOL DEFAULT FALSE, superseded_by TEXT,
         superseded_reason TEXT)
```

### Dream Cycle (14 steps)
| Step | Name | Source |
|------|------|--------|
| 1 | Exponential decay by type | Memex |
| 2 | Decay boost in search ranking | Hippocampus |
| 3 | Entity extraction with [[wikilinks]] | Memex |
| 4 | LLM distillation (cluster → merge → stale) | Hippocampus |
| 5 | Lifecycle states (active → validated → stale → archived) | Hippocampus |
| 6 | Trivia pruning (specificity score) | Memex |
| 7 | Archive-on-prune | Hippocampus |
| 8 | Graph edge fix (heading overlap ≥ 2) | New |
| 9 | Goal inference & progress tracking | Stash |
| 10 | Failure pattern detection | Stash |
| 11 | Contradiction detection + confidence decay | Stash |
| 12 | Causal link extraction | Stash |
| 13 | Hypothesis scan (confirm/reject) | Stash |
| 14 | Agent self-model update | Stash |

### Session → Wiki → DB Pipeline (expanded)
| Step | What Happens | Module |
|------|-------------|--------|
| 1 | **Discover sessions** — list unprocessed sessions from source | `ingest/session-reader.ts` |
| 2 | **Read raw session** — stream full conversation text (90s timeout) | `ingest/kimaki.ts` / `ingest/hermes-logs.ts` / `ingest/chatgpt.ts` |
| 3 | **Dedup check** — SHA-256 hash against manifest table | `summarize/pipeline.ts` |
| 4 | **Detect namespace** — keyword matching → hierarchical namespace | `write/namespace.ts` |
| 5 | **LLM summarize** — "knowledge distiller" prompt, Ollama default → OpenRouter fallback | `summarize/pipeline.ts` + `llm/client.ts` |
| 6 | **Score specificity** — line ratio + file path/decision/specifics bonuses, skip if < 0.5 | `summarize/specificity.ts` |
| 7 | **Skip if too short** — < 500 chars | `summarize/pipeline.ts` |
| 8 | **Evolve against existing** — search wiki, LLM classify: supersede/merge/skip/append | `summarize/evolution.ts` |
| 9 | **Write wiki file** — markdown + YAML frontmatter (sessionId, date, namespace, type, tags, etc.) | `summarize/pipeline.ts` |
| 10 | **Update manifest** — SQLite manifest table (not JSON file) | `db/schema.ts` |
| 11 | **Entity extraction** — dream cycle step 3 | `dream/entities.ts` |
| 12 | **Wiki → DB indexing** — chunk (40 lines) → embed → upsert chunks + FTS5 + decay rows | `db/schema.ts` |
| 13 | **Decay + prune + graph** — dream cycle steps 1-8 | `dream/cycle.ts` |

### Key File Locations
| Item | Path |
|------|------|
| This evergreen | `businesses/aiwithjai/unified-memory-mcp/evergreen.md` |
| Tasks | `businesses/aiwithjai/unified-memory-mcp/tasks.md` |
| Competitor analysis | `businesses/aiwithjai/unified-memory-mcp/competitor-analysis.md` |
| Stash features plan | `businesses/aiwithjai/unified-memory-mcp/stash-features-plan.md` |
| Memex codebase analysis | `businesses/aiwithjai/unified-memory-mcp/memex-codebase-analysis.md` |
| Hippocampus plugin (source) | `~/.hermes/plugins/hippocampus/` |
| Hippocampus DB | `~/.hermes/hippocampus.db` (28MB, 721 chunks) |
| Memex plugin (source) | `~/.config/opencode/plugins/memex/` |
| Memex DB | `~/.config/opencode/plugins/memex/memex.sqlite` (328 chunks) |
| ChatGPT export | `/Volumes/SSD/chatgpt_export/` (2,229 convos, 49K msgs) |
| ChatGPT parsed | `/Volumes/SSD/chatgpt_export/parsed/` (16 txt files, 42.7MB) |
| Wiki root | `~/clawd/wiki/` |
| Hermes MCP config | `~/.hermes/config.yaml` (mcp_servers key) |
| OpenCode MCP config | `~/.config/opencode/opencode.json` (mcp key) |

---

## Contacts

| Name | Role | Notes |
|------|------|-------|
| Jairo | Owner, architect | Designing with Kimaki, driving unification |
| Kimaki (agent) | Co-developer of Memex | Developed Memex codebase with Jairo |

---

## Completed Steps

| Date | Step |
|------|------|
| 2026-05-08 | Compared GBrain vs current memory system (Discord session) |
| 2026-05-08 | Analyzed Memex codebase at code level vs Hippocampus |
| 2026-05-08 | Designed unified architecture (MCP server, TypeScript, single DB) |
| 2026-05-08 | Validated minimax-m2.5:free for extraction pipeline |
| 2026-05-08 | Analyzed ChatGPT export (2,229 convos, 49K msgs, Jan 2023 - May 2025) |
| 2026-05-08 | Created project evergreen + tasks under aiwithjai |
| 2026-05-09 | Competitor analysis (10 projects vs 12 requirements — Vestige closest at 7/12) |
| 2026-05-09 | Full Memex codebase audit (2,500 LOC, port ~80% + add ~55% new) |
| 2026-05-09 | Stash-inspired features plan (goals, failures, hypotheses, causal links, contradictions, self-model, namespaces) |
| 2026-05-09 | Karpathy Wiki / MemPalace / Mem0 comparison — Inkstone's novelty: selective remembering + selective forgetting |

---

## Lessons Learned

| Date | Lesson |
|------|--------|
| 2026-05-08 | Don't conflate Memex with Hippocampus — Memex is its own TS codebase developed with Kimaki, not the Hippocampus Python plugin. Read actual code, don't assume from docs. |
| 2026-05-08 | Memex graph has 18,576 edges across 328 chunks (57/chunk avg) vs Hippocampus's 223 edges across 721 chunks (0.3/chunk). Heading-overlap algorithm is way overlinking — needs ≥2 overlap threshold, not ≥1. |
| 2026-05-08 | Both systems inject context into LLM turns via different hooks — this creates competing memory injections. Unification solves this. |
| 2026-05-09 | Memex's embedding search loads ALL embeddings into JS memory for brute-force cosine — doesn't scale past a few thousand chunks. Must use sqlite-vec. |
| 2026-05-09 | Memex's manifest.json is read/written per operation with no concurrency safety. Migrate to SQLite table. |
| 2026-05-09 | MemPalace (★51K) has 96.6% R@5 on LongMemEval — best-in-class retrieval. Inkstone should benchmark against this for credibility. |
| 2026-05-09 | The real novelty gap: nobody has dream cycle + lifecycle + epistemic layer in one system. MemPalace = perfect recall, no forgetting. Mem0 = accumulates forever. Karpathy = compounding wiki, no infra. Inkstone = selective remembering + selective forgetting. |

---

## Next Session Start Here

1. **Multi-user architecture** — Add user table, auth middleware, namespace ownership, access control (read/write/admin per namespace), per-user decay curves. See Multi-User Architecture below.
2. **Public repo prep** — README.md, LICENSE (MIT), .gitignore, CONTRIBUTING.md, CI (GitHub Actions for build + test)
3. **HTTP transport** — Add StreamableHTTP alongside stdio for remote/team access
4. **ChatGPT ingestion** — Wire up the ChatGPT export reader (2,229 convos in /Volumes/SSD/chatgpt_export/)
5. **Thin-client patches** — Hippocampus plugin → MCP calls, Memex plugin → MCP calls
6. **LongMemEval benchmark** — Credibility gap vs MemPalace's 96.6% R@5

### Multi-User Architecture (for businesses)

```
┌─────────────────────────────────────────────────────┐
│ Inkstone MCP Server                                  │
│                                                      │
│ Auth Layer:                                          │
│  • API key per user (env var or header)              │
│  • User table: id, name, api_key_hash, role, created │
│                                                      │
│ Namespace Ownership:                                 │
│  • Each namespace has an owner (user_id)             │
│  • namespace_acl table: namespace, user_id,          │
│    permission (read|write|admin)                     │
│  • Personal: /users/{id}/... (private by default)    │
│  • Shared: /orgs/{org}/... (admin-granted access)    │
│  • System: /system/... (admin-only, global config)   │
│                                                      │
│ Per-User Decay:                                      │
│  • user_decay_profiles table: user_id, memory_type,  │
│    half_life_override, enabled                        │
│  • Default half-lives from config.ts, per-user       │
│    overrides for business teams with different        │
│    retention needs                                    │
│                                                      │
│ Access Control in Tools:                             │
│  • memory_search: filter by readable namespaces      │
│  • memory_write: check write permission on namespace │
│  • memory_dream: scoped to user's namespaces         │
│  • memory_global_search: admin-only cross-user       │
│                                                      │
│ New Tables:                                          │
│  users(id, name, api_key_hash, role, created_at)     │
│  namespace_acl(namespace, user_id, permission)        │
│  user_decay_profiles(user_id, memory_type,           │
│    half_life_override, enabled)                       │
│                                                      │
│ Transport: HTTP with Bearer token (stdio for single) │
└─────────────────────────────────────────────────────┘
```

**Phased rollout:**
1. **v0.2** — User table + API key auth + namespace ownership (single-user still works, zero config change)
2. **v0.3** — HTTP transport + namespace ACL + shared namespaces
3. **v0.4** — Per-user decay profiles + admin dashboard + usage metrics
