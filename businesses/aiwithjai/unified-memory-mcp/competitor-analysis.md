# Competitor Analysis: Memory MCP Servers

> **Date**: 2026-05-09
> **Purpose**: Determine if Inkstone should be built from scratch or built on top of an existing project

## Our Requirements

| # | Requirement | Priority |
|---|------------|----------|
| 1 | Standalone MCP server (agent-agnostic) | P0 |
| 2 | SQLite/libsql local-first (not Postgres-only) | P0 |
| 3 | Hybrid search: FTS5 + vector embeddings + graph relations | P0 |
| 4 | Memory lifecycle: active → validated → stale → archived | P0 |
| 5 | Decay system: exponential by type, access tracking, decay boost in search | P0 |
| 6 | Dream cycle / consolidation: LLM-powered cluster, merge, distill, archive | P0 |
| 7 | Entity extraction with wikilinks + backlinks | P1 |
| 8 | Multi-agent support (source_agent, namespaces) | P1 |
| 9 | Local-first with optional paid API (Ollama default, cloud opt-in) | P1 |
| 10 | Session summarization → wiki → DB pipeline | P1 |
| 11 | NotebookLM sync (optional plugin) | P2 |
| 12 | ChatGPT / conversation export ingestion | P2 |

## Top Contenders

### 1. Engram ★3,374 | Go | github.com/Gentleman-Programming/engram

**What it is:** Agent-agnostic Go binary with SQLite + FTS5, 19 MCP tools, HTTP API, CLI, TUI. The most polished "store and retrieve" system.

| Our Req | Status | Notes |
|---------|--------|-------|
| MCP server | ✅ | Full MCP stdio + HTTP + CLI |
| SQLite local-first | ✅ | Single Go binary, zero deps |
| Hybrid search | ⚠️ | FTS5 only. No vector embeddings, no graph relations |
| Lifecycle | ❌ | No lifecycle states. Everything is "active" forever |
| Decay | ❌ | No decay. No access tracking. No decay boost in search |
| Dream cycle | ❌ | No consolidation, distillation, or clustering |
| Entity extraction | ❌ | No entities, no wikilinks |
| Multi-agent | ⚠️ | Has project scoping but no source_agent, no namespace isolation for multi-agent teams |
| Local-first API | ✅ | Fully local, no cloud dependency |
| Session summarization | ✅ | mem_session_summary tool |
| NLM sync | ❌ | |
| ChatGPT ingestion | ❌ | |

**Verdict:** Great infrastructure (Go binary, MCP, FTS5, progressive disclosure). Missing the entire cognitive layer — no decay, no lifecycle, no dream cycle, no graph. Would need to add 60% of our requirements on top of it. Also Go, not TypeScript — harder to extend for our Memex codebase.

---

### 2. Vestige ★526 | Rust | github.com/samvallad33/vestige

**What it is:** The most cognitively sophisticated memory system. FSRS-6 spaced repetition, suppression-induced forgetting, dream consolidation, 3D visualization. 24 MCP tools. 100% local.

| Our Req | Status | Notes |
|---------|--------|-------|
| MCP server | ✅ | Full MCP stdio |
| SQLite local-first | ✅ | Single Rust binary |
| Hybrid search | ✅ | FTS + vector (Nomic/Qwen3 embeddings) + graph relations |
| Lifecycle | ✅ | Promote/demote/suppress/unsuppress, FSRS-6 retention states |
| Decay | ✅ | FSRS-6 spaced repetition decay, access tracking, decay in search ranking |
| Dream cycle | ✅ | Full dream consolidation (background), synaptic tagging, spreading activation |
| Entity extraction | ❌ | No entity extraction, no wikilinks |
| Multi-agent | ❌ | No source_agent, no multi-agent namespace support |
| Local-first API | ✅ | 100% local, zero cloud. Qwen3/Ollama embeddings optional |
| Session summarization | ⚠️ | Has consolidation pipeline but not session→wiki→DB specifically |
| NLM sync | ❌ | |
| ChatGPT ingestion | ❌ | |

**Verdict:** The closest to what we want. Has the cognitive layer (decay, dream cycle, lifecycle) that Engram lacks. But: written in Rust (harder to extend), no entity extraction/wikilinks, no multi-agent, no ingestion pipelines, and AGPL-3.0 license (copyleft — problematic for commercial use under Nomadixgear). Would need significant fork work.

---

### 3. Stash ★674 | Go/Python | github.com/alash3al/stash

**What it is:** Cognitive memory layer with 8-stage consolidation pipeline. Postgres + pgvector. Docker-based.

| Our Req | Status | Notes |
|---------|--------|-------|
| MCP server | ✅ | MCP over SSE |
| SQLite local-first | ❌ | Postgres + pgvector required. Docker dependency |
| Hybrid search | ✅ | FTS + vector + graph relations |
| Lifecycle | ❌ | No explicit lifecycle states (active/stale/archived) |
| Decay | ✅ | Confidence decay in consolidation pipeline |
| Dream cycle | ✅ | 8-stage consolidation (episodes → facts → relations → patterns → contradictions → goals → failures → hypotheses) |
| Entity extraction | ⚠️ | Implicit in consolidation, not explicit entity extraction with wikilinks |
| Multi-agent | ❌ | No source_agent |
| Local-first API | ❌ | Requires Postgres + Docker |
| Session summarization | ⚠️ | Episodic memory, but no wiki layer |
| NLM sync | ❌ | |
| ChatGPT ingestion | ❌ | |

**Verdict:** Strong consolidation pipeline (8 stages, including goal tracking and failure patterns we don't have). But Postgres-only, Docker-dependent, no lifecycle, no multi-agent, no entity extraction. Wrong stack for our use case.

---

### 4. NornicDB ★721 | Go | github.com/orneryd/NornicDB

**What it is:** Graph+Vector+Temporal database (Neo4j-compatible). Distributed, Docker-based. Has Ebbinghaus decay.

| Our Req | Status | Notes |
|---------|--------|-------|
| MCP server | ❌ | Not an MCP server — it's a database |
| SQLite local-first | ❌ | Requires Docker, distributed architecture |
| Hybrid search | ✅ | Graph + vector + Cypher queries |
| Lifecycle | ⚠️ | Lifecycle hooks exist (PrePrompt, PreExecute, PostExecute) but not memory lifecycle states |
| Decay | ✅ | Ebbinghaus decay, but acknowledged as insufficient (their own issue #100) |
| Dream cycle | ❌ | No consolidation or distillation |
| Entity extraction | ❌ | Graph nodes exist but no auto entity extraction |
| Multi-agent | ⚠️ | Multi-tenant graph, but no source_agent design |
| Local-first API | ❌ | Requires Docker |
| Session summarization | ❌ | |
| NLM sync | ❌ | |
| ChatGPT ingestion | ❌ | |

**Verdict:** This is a database, not a memory system. You'd build Inkstone on top of it, not instead of it. Overkill for single-user, Docker-dependent. Not what we need.

---

### 5. Context Portal (ConPort) ★762 | Python | github.com/GreatScottyMac/context-portal

**What it is:** Project-specific knowledge graph + RAG MCP server. SQLite per workspace. Focused on IDE/coding context.

| Our Req | Status | Notes |
|---------|--------|-------|
| MCP server | ✅ | Full MCP stdio |
| SQLite local-first | ✅ | SQLite per workspace |
| Hybrid search | ✅ | FTS + vector embeddings + structured queries |
| Lifecycle | ❌ | No memory lifecycle |
| Decay | ❌ | No decay system |
| Dream cycle | ❌ | No consolidation |
| Entity extraction | ❌ | Structured context (decisions, progress, etc.) but no auto entity extraction |
| Multi-agent | ⚠️ | Multi-workspace but not multi-agent |
| Local-first API | ✅ | Local Python, no cloud deps |
| Session summarization | ❌ | |
| NLM sync | ❌ | |
| ChatGPT ingestion | ❌ | |

**Verdict:** Good for project context (decisions, progress, architecture). Not a general-purpose memory system. No cognitive layer at all.

---

### 6-10. Others (brief)

| Project | Stars | Stack | Quick verdict |
|---------|-------|-------|---------------|
| Moltis | 2,666 | Rust | Full agent server, not just memory. Overkill. Postgres-dependent |
| codebase-memory-mcp | 2,197 | C | Code intelligence (tree-sitter AST), not general memory |
| Agentset | 1,981 | TS | RAG platform, not memory system. Postgres/Supabase dependent |
| Phantom | 1,415 | Rust | Full AI co-worker, not memory server |
| Nocturne Memory | 1,045 | Python | Lightweight, visual memory. No decay/lifecycle/dream |
| Memory Bank MCP | 901 | TS | File-based memory bank CRUD. No cognitive layer |
| Wax | 730 | Swift | Apple Silicon only, single-file. No lifecycle/decay/dream |
| mcp-mem0 | 675 | Python | Wrapper around Mem0. Postgres/Qdrant dependent |

---

## Scorecard Summary

| Requirement | Engram | Vestige | Stash | NornicDB | ConPort |
|-------------|--------|---------|-------|----------|---------|
| MCP server | ✅ | ✅ | ✅ | ❌ | ✅ |
| SQLite local-first | ✅ | ✅ | ❌ | ❌ | ✅ |
| Hybrid search | ⚠️ | ✅ | ✅ | ✅ | ✅ |
| Lifecycle states | ❌ | ✅ | ❌ | ⚠️ | ❌ |
| Decay system | ❌ | ✅ | ✅ | ⚠️ | ❌ |
| Dream/consolidation | ❌ | ✅ | ✅ | ❌ | ❌ |
| Entity extraction | ❌ | ❌ | ⚠️ | ❌ | ❌ |
| Multi-agent | ⚠️ | ❌ | ❌ | ⚠️ | ⚠️ |
| Local-first API | ✅ | ✅ | ❌ | ❌ | ✅ |
| Session→wiki→DB | ✅ | ⚠️ | ⚠️ | ❌ | ❌ |
| NLM sync | ❌ | ❌ | ❌ | ❌ | ❌ |
| ChatGPT ingestion | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Score (of 12)** | **4.5** | **7** | **4.5** | **2** | **3.5** |

## Conclusion

**Vestige** is the closest at 7/12 — it has the cognitive layer (decay, dream cycle, lifecycle, hybrid search) that others lack. But it's missing:

1. Entity extraction + wikilinks (P1)
2. Multi-agent support (P1)
3. Ingestion pipelines — ChatGPT export, session→wiki→DB (P1-P2)
4. NLM sync (P2)
5. It's AGPL-3.0 licensed (copyleft — commercial use concern)
6. It's Rust — harder to extend for our TypeScript Memex codebase

**No existing project checks even 70% of our boxes.** The gap is real, not assumed.

## Decision: Build Inkstone from scratch

**Why not fork Vestige:**
- Rust is the wrong stack for us (Memex is TypeScript, Hippocampus is Python)
- AGPL-3.0 is incompatible with Nomadixgear commercial use
- Adding entity extraction, multi-agent, ingestion pipelines, and NLM sync to a Rust codebase we don't own is harder than building the cognitive layer in TypeScript from scratch
- Vestige's FSRS-6 + suppression model is excellent but over-engineered for what we need — exponential decay + lifecycle + LLM distillation covers 90% of the value

**What we should borrow (ideas, not code):**
- Vestige: FSRS-6 access tracking pattern, suppression/forgetting concept, dream consolidation event bus
- Stash: 8-stage consolidation pipeline (especially goal tracking + failure patterns)
- Engram: Progressive disclosure pattern, topic key upsert, session lifecycle tools
