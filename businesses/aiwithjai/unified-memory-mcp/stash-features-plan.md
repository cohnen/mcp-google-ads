# Plan: Stash-Inspired Features for Inkstone

> **Date**: 2026-05-09
> **Source**: Stash (github.com/alash3al/stash) — Apache 2.0
> **Principle**: Borrow ideas, not code. Stash is Go/Postgres; Inkstone is TypeScript/SQLite. We're adapting concepts, not porting implementations.

## What Stash Has That Inkstone Doesn't (Yet)

Our current dream cycle from the evergreen has 8 steps:
1. Exponential decay by type
2. Decay boost in search
3. Entity extraction with wikilinks
4. LLM distillation (cluster similar → merge → stale)
5. Lifecycle states (active → validated → stale → archived)
6. Trivia pruning
7. Archive-on-prune
8. Graph edge fix

Stash's 9-stage consolidation pipeline goes further — it's not just decay+distill, it's **epistemic**: it builds beliefs about the world from raw observations. Here's what we're missing:

### A. Goal Inference & Tracking (Stash Stage 07)
**What Stash does:** Facts are automatically tracked against active goals. When a user mentions a goal ("I want to launch by Q3"), Stash infers it, creates a goal record, and links future facts to it. Progress is detected, contradictions surfaced.

**What Inkstone needs:**
- `goals` table: id, title, status (active/complete/abandoned), source_chunk_id, created_at, updated_at
- Goal inference step in dream cycle: LLM scans new facts, extracts goal-like statements
- `memory_relations` gets `goal_progress` relation type
- Search tool returns goal context alongside memory results
- MCP tool: `memory_goals` — list/complete/abandon goals

### B. Failure Pattern Detection (Stash Stage 08)
**What Stash does:** Detects repeated mistakes across sessions. Extracts failure patterns as new facts. The agent stops repeating itself.

**What Inkstone needs:**
- `failure_patterns` table: id, pattern_text, occurrence_count, first_seen, last_seen, source_chunk_ids
- Failure extraction step in dream cycle: LLM clusters "tried X, failed" observations
- When an agent is about to attempt something similar, `memory_search` surfaces the failure pattern proactively
- MCP tool: `memory_failures` — query known failure patterns for a topic

### C. Hypothesis Tracking (Stash Stage 09)
**What Stash does:** New evidence passively confirms or rejects open hypotheses. No manual intervention needed.

**What Inkstone needs:**
- `hypotheses` table: id, statement, status (open/confirmed/rejected), confidence, evidence_for, evidence_against, created_at, resolved_at
- Hypothesis scan step in dream cycle: LLM checks new facts against open hypotheses
- When confidence crosses threshold (0.8 confirm, 0.2 reject), auto-resolve
- MCP tool: `memory_hypotheses` — list/open/resolve hypotheses

### D. Causal Link Extraction (Stash Stage 04)
**What Stash does:** Extracts cause-effect pairs between facts. Not just "X is related to Y" but "X caused Y."

**What Inkstone needs:**
- `memory_relations` gets `causes` and `caused_by` relation types (alongside existing generic relations)
- Causal extraction step in dream cycle: LLM scans fact pairs for causal language
- Search returns causal chains: "What led to the auth refactor?" → chain of causes
- No new MCP tool needed — surfaced via `memory_search` with relation_type filter

### E. Contradiction Detection (Stash Stage 06)
**What Stash does:** When new facts contradict existing beliefs, confidence decays on the old belief. Self-correction is automatic.

**What Inkstone needs:**
- `memory_relations` gets `contradicts` relation type
- Contradiction detection step in dream cycle: LLM compares new facts against existing, flags conflicts
- When contradiction found: lower confidence on older fact, raise on newer, surface both to agent
- MCP tool: `memory_contradictions` — list unresolved contradictions

### F. Agent Self-Model (Stash feature, not a pipeline stage)
**What Stash does:** `/self` namespace where the agent builds a model of its own capabilities, limits, and preferences. `/self/capabilities`, `/self/limits`, `/self/preferences`.

**What Inkstone needs:**
- Leverage our existing `source_agent` field + namespace system
- `/self/{agent_id}/` namespace convention for self-knowledge
- `memory_write` with `category: "self-model"` and tags: `capability|limit|preference`
- Dream cycle step: after consolidation, LLM reviews agent's recent work and updates self-model
- No new table needed — just convention + a dream cycle step
- MCP tool: `memory_self_model` — read/write agent self-knowledge

### G. Hierarchical Namespaces (Stash feature, not a pipeline stage)
**What Stash does:** Memory organized like file paths. `/users/alice`, `/projects/weather-app`, `/self`. Recursive reads: query `/projects` and get all sub-projects. Precise writes: never cross-contaminate.

**What Inkstone needs:**
- Replace flat `category` field with hierarchical `namespace` path (e.g., `/users/jairo/preferences`, `/projects/inkstone/decisions`)
- `memory_search` gets `namespace` filter with recursive matching (query `/projects` → includes `/projects/inkstone/*`)
- `memory_write` requires `namespace` field
- Backward compat: existing `category` maps to `/category/*`
- This replaces our original multi-agent design (source_agent) with something more general: agent ID becomes part of the namespace (`/agents/hermes/*`, `/agents/opencode/*`)

---

## Implementation Plan

### Phase 1: Core Cognitive Layer (P0 — what makes Inkstone unique)

These were already in our plan. Build these first.

| Task | Description | Depends On |
|------|-------------|------------|
| PAL-001 | Scaffold TypeScript MCP server project | — |
| PAL-002 | Implement unified SQLite schema | PAL-001 |
| PAL-003 | Implement `memory_search` (hybrid FTS5 + vector + graph + decay boost) | PAL-002 |
| PAL-004 | Implement `memory_write` (with namespace, lifecycle, tags, confidence) | PAL-002 |
| PAL-005 | Implement `memory_get` | PAL-002 |
| PAL-006 | Implement dream cycle v1: decay + distill + lifecycle + trivia prune + archive | PAL-003, PAL-004 |
| PAL-007 | Write DB migration script (hippocampus.db + memex.sqlite → inkstone.db) | PAL-002 |
| PAL-008 | Verify migration integrity | PAL-007 |

### Phase 2: Stash-Inspired Epistemic Layer (P1 — beliefs, goals, causes)

These are the features that make Inkstone more than "store and retrieve with decay."

| Task | Description | Depends On |
|------|-------------|------------|
| PAL-009 | Add hierarchical namespaces to schema + search/write | PAL-004 |
| PAL-010 | Add goal inference to dream cycle + `memory_goals` tool | PAL-006 |
| PAL-011 | Add failure pattern detection to dream cycle + `memory_failures` tool | PAL-006 |
| PAL-012 | Add contradiction detection to dream cycle + `memory_contradictions` tool | PAL-006 |
| PAL-013 | Add causal link extraction to dream cycle | PAL-006 |
| PAL-014 | Add hypothesis tracking to dream cycle + `memory_hypotheses` tool | PAL-006 |

### Phase 3: Self-Model & Ingestion (P2 — agent awareness, data pipelines)

| Task | Description | Depends On |
|------|-------------|------------|
| PAL-015 | Add agent self-model convention + `memory_self_model` tool | PAL-009 |
| PAL-016 | Session summarization → wiki → DB pipeline (`memory_summarize`) | PAL-004 |
| PAL-017 | ChatGPT export ingestion | PAL-016 |
| PAL-018 | NotebookLM sync (`memory_nlm_sync` + `memory_nlm_query`) | PAL-004 |
| PAL-019 | Wire Hermes + OpenCode to MCP server | PAL-003, PAL-004 |
| PAL-020 | Patch Hippocampus + Memex plugins → thin MCP clients | PAL-019 |
| PAL-021 | npm package publish as `inkstone-mcp` | All above |

### Updated Dream Cycle (12 steps, was 8)

| Step | Name | Source | New? |
|------|------|--------|------|
| 1 | Exponential decay by type | Memex | No |
| 2 | Decay boost in search ranking | Hippocampus | No |
| 3 | Entity extraction with [[wikilinks]] | Memex | No |
| 4 | LLM distillation (cluster → merge → stale) | Hippocampus | No |
| 5 | Lifecycle states (active → validated → stale → archived) | Hippocampus | No |
| 6 | Trivia pruning (specificity score) | Memex | No |
| 7 | Archive-on-prune | Hippocampus | No |
| 8 | Graph edge fix (heading overlap ≥ 2) | New | No |
| 9 | **Goal inference & progress tracking** | Stash | **Yes** |
| 10 | **Failure pattern detection** | Stash | **Yes** |
| 11 | **Contradiction detection + confidence decay** | Stash | **Yes** |
| 12 | **Causal link extraction** | Stash | **Yes** |
| 13 | **Hypothesis scan (confirm/reject)** | Stash | **Yes** |
| 14 | **Agent self-model update** | Stash | **Yes** |

### Updated Schema Additions

```sql
-- New: Hierarchical namespaces (replaces flat category)
-- namespace TEXT NOT NULL DEFAULT '/general'  -- e.g. '/projects/inkstone/decisions'

-- New: Goals
goals(id INTEGER PK, title TEXT, status TEXT DEFAULT 'active', -- active/complete/abandoned
      source_chunk_id INTEGER, namespace TEXT,
      created_at TEXT, updated_at TEXT,
      FOREIGN KEY (source_chunk_id) REFERENCES chunks(id))

-- New: Failure Patterns
failure_patterns(id INTEGER PK, pattern_text TEXT, occurrence_count INTEGER DEFAULT 1,
                 first_seen TEXT, last_seen TEXT, namespace TEXT,
                 source_chunk_ids TEXT) -- JSON array

-- New: Hypotheses
hypotheses(id INTEGER PK, statement TEXT, status TEXT DEFAULT 'open', -- open/confirmed/rejected
           confidence REAL DEFAULT 0.5, namespace TEXT,
           evidence_for TEXT, evidence_against TEXT, -- JSON arrays of chunk IDs
           created_at TEXT, resolved_at TEXT)

-- Extended: memory_relations gets new types
-- relation_type now includes: 'causes', 'caused_by', 'contradicts', 'goal_progress', 'supports', 'weakens'

-- New: Agent self-model (convention, no new table)
-- Memories with category='self-model' and tags='capability|limit|preference'
-- Namespaced as /agents/{agent_id}/self/*
```

### Updated MCP Tools (14 total, was 8)

| Tool | Phase | Source |
|------|-------|--------|
| `memory_search` | 1 | Original (hybrid FTS5 + vector + graph + decay) |
| `memory_write` | 1 | Original (with namespace, lifecycle, tags) |
| `memory_get` | 1 | Original |
| `memory_dream` | 1 | Original (v1: steps 1-8) |
| `memory_summarize` | 3 | Original (session → wiki → DB) |
| `memory_nlm_sync` | 3 | Original |
| `memory_nlm_query` | 3 | Original |
| `memory_goals` | 2 | **Stash-inspired** |
| `memory_failures` | 2 | **Stash-inspired** |
| `memory_contradictions` | 2 | **Stash-inspired** |
| `memory_hypotheses` | 2 | **Stash-inspired** |
| `memory_self_model` | 3 | **Stash-inspired** |
| `memory_global_search` | 3 | Original (cross-agent) |
| `memory_consolidate` | 2 | **Stash-inspired** (trigger consolidation manually) |

---

## What We're NOT Borrowing from Stash

| Stash Feature | Why Not |
|---------------|---------|
| Postgres + pgvector | We're SQLite/libsql local-first. Non-negotiable. |
| Docker requirement | Single binary/process. No containers. |
| Agent self-model as separate `/self` namespace mount | We use `source_agent` + `category: self-model` instead. Simpler. |
| Autonomous learning loop (5-min cycle) | Too aggressive for local-first. Our dream cycle runs on-demand or scheduled, not continuously. |
| SSE transport only | We start with stdio, add HTTP/SSE later. |

## Competitive Positioning

With these additions, Inkstone becomes:

| Feature | Engram | Vestige | Stash | **Inkstone** |
|---------|--------|---------|-------|----------------|
| MCP server | ✅ | ✅ | ✅ | ✅ |
| SQLite local-first | ✅ | ✅ | ❌ | ✅ |
| Hybrid search | ⚠️ | ✅ | ✅ | ✅ |
| Lifecycle states | ❌ | ✅ | ❌ | ✅ |
| Decay system | ❌ | ✅ | ✅ | ✅ |
| Dream/consolidation | ❌ | ✅ | ✅ | ✅ |
| Entity extraction | ❌ | ❌ | ⚠️ | ✅ |
| Multi-agent (namespaces) | ⚠️ | ❌ | ❌ | ✅ |
| Local-first API | ✅ | ✅ | ❌ | ✅ |
| Session→wiki→DB | ✅ | ⚠️ | ⚠️ | ✅ |
| NLM sync | ❌ | ❌ | ❌ | ✅ |
| ChatGPT ingestion | ❌ | ❌ | ❌ | ✅ |
| **Goal tracking** | ❌ | ❌ | ✅ | ✅ |
| **Failure patterns** | ❌ | ❌ | ✅ | ✅ |
| **Causal links** | ❌ | ❌ | ✅ | ✅ |
| **Contradiction detection** | ❌ | ❌ | ✅ | ✅ |
| **Hypothesis tracking** | ❌ | ❌ | ✅ | ✅ |
| **Agent self-model** | ❌ | ❌ | ✅ | ✅ |
| **Score (of 18)** | **4.5** | **7** | **9** | **18** |
