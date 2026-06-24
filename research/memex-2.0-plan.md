# MEMEX 2.0 — From Session Archive to Living Knowledge Base

> Comprehensive plan. Last updated: 2026-05-08.
> Incorporates research on A-MEM, Letta/MemGPT, CrewAI, MemoryBank, Stanford Generative Agents.

---

## Problem Statement

Our memory pipeline has a **staleness amplification loop**:

```
Stale MEMORY.md → Cron reads it → Repeats stale claim → 
Briefing becomes session → Summarized to wiki → New NLM source → 
Next query returns stale claim with MORE sources → 
Next cron repeats it → cycle repeats
```

Result: NLM returns "Gumroad setup needed" with 20+ citations even after Jairo corrected to Stripe. The system manufactures new sources that validate old lies.

**Root causes:**
1. Wiki is append-only — no evolution, superseding, or contradiction detection
2. Crons query NLM for "current state" instead of reading verified evergreen docs
3. No dedup — repetitive cron sessions become new wiki entries daily
4. Two separate knowledge stores (wiki + evergreens) with no unified retrieval
5. No knowledge lifecycle — all entries treated equally regardless of age or type

---

## Architecture Overview

```
┌──────────────────────────────────────────────┐
│              UNIFIED RETRIEVAL                 │
│  searchWiki() → one query, ranked results      │
├──────────────────────────────────────────────┤
│  Layer 1: Content match (FTS5 + embeddings)   │
│  Layer 2: Source trust (type + verification)   │
│  Layer 3: Graph traversal (typed relationships)│
│  Layer 4: Recency (TTL + decay curve)          │
└──────────────┬───────────────────────────────┘
               │ indexes
┌──────────────┴───────────────────────────────┐
│              KNOWLEDGE SOURCES                 │
│                                                │
│  businesses/*/evergreen.md   (trust: 2.0x)     │
│  wiki/corrections.md         (trust: 1.5x)     │
│  wiki/entities/*.md          (trust: 1.2x)     │
│  wiki/{domain}/*.md          (trust: 1.0x)     │
│  wiki/concepts/*.md          (trust: 1.1x)     │
│  wiki/decisions/*.md         (trust: 1.3x)     │
└──────────────────────────────────────────────┘
               │ typed edges
┌──────────────┴───────────────────────────────┐
│             RELATIONSHIP GRAPH                 │
│  memory_relations with typed edges:            │
│  supersedes, contradicts, belongs_to,          │
│  contact_of, decision_affects, evolved_from    │
└──────────────────────────────────────────────┘
```

**One query, all sources, ranked by trust + type + recency + graph.**

---

## Knowledge Type Taxonomy

Every wiki entry and evergreen section gets a knowledge type. Each type has different TTL, retrieval weight, and evolution rules.

| Type | Description | TTL | Retrieval Weight | Evolution |
|------|-------------|-----|-----------------|-----------|
| `decision` | Chose X over Y, with rationale | 90 days | 1.5x | Must be explicitly reversed. Never auto-decay. |
| `preference` | Jairo's stated preference | Permanent | 2.0x | Only changed by explicit correction. |
| `correction` | "Previous claim X is wrong, truth is Y" | Permanent | 3.0x | Linked to superseded entry. Always wins. |
| `fact` | Verifiable truth about the project | 14 days | 1.0x | Auto-flagged if not re-verified within TTL. |
| `procedure` | How to do X in this codebase | 30 days | 1.2x | Updated when process changes. |
| `contact` | Person, role, relationship, last interaction | 30 days | 1.0x | Updated on new interaction. |
| `financial` | Dollar amounts, invoices, pricing | 7 days | 1.3x | High velocity. Auto-prune old values. |
| `blocker` | Something preventing progress | Auto | 1.5x | Auto-resolve when superseding entry removes block. |
| `context` | Ambient project knowledge (architecture, paths) | 30 days | 0.8x | Re-verified on access. |
| `milestone` | Completed deliverable with date | Permanent | 0.7x | Never decays. Historical record. |
| `lesson` | "We tried X, failed because Y" | 90 days | 1.3x | Durable wisdom. |
| `emotion` | Jairo's strong reaction (frustration, excitement) | Permanent | 1.0x | Relationship signal. Never auto-prune. |

---

## Relationship Graph Edge Types

```
supersedes        → old entry → new entry (with date, reason)
contradicts       → entry A ↔ entry B (flagged, not resolved)
belongs_to        → wiki entry → evergreen/business
contact_of        → person entry → business
decision_affects  → decision → impacted system/area
lesson_from       → lesson → original event/failure
blocked_by        → task/blocker → dependent item
evolved_from      → merged/updated entry → original entries
references        → entry → related entry (existing, generic)
```

Graph edges are created during:
- **Insert time** (evolution step): supersede, evolved_from, belongs_to
- **Dream cycle**: contradiction detection creates contradicts edges
- **Evergreen indexing**: contact_of, decision_affects, blocked_by

---

## Phase 1: Stop the Bleeding

### 1A. Evolution on Insert — BUILT ✓
- `evolveAgainstExisting()` in summarize.ts
- Searches wiki for similar entries, LLM compares
- Actions: `supersede` (rewrite old), `merge` (add delta), `skip` (duplicate), `append` (new)
- Manifest tracks superseded/supersededBy/supersededReason
- Git tracks full history of every change

### 1B. Cron Source Control
- Cron prompts read `businesses/*/evergreen.md` for current state
- NLM queries restricted to "what happened in last 24h" with date filtering
- Crons NEVER query NLM for "what's the current state of X"
- Repetitive cron output gets caught by 1A's dedup (skip action)

### 1C. Purge Stale NLM Sources
- One-time script identifies sources with known-stale claims
- Keywords: "Gumroad", "5 minute review", dead lead names
- Delete from all 3 NLM notebooks
- Re-upload only current wiki entries

---

## Phase 2: Unified Retrieval

### 2A. Index Evergreens into Wiki SQLite
- `syncWikiIndex()` already discovers wiki files — extend to also index `businesses/*/evergreen.md`
- Each evergreen gets `source: 'evergreen'` type in chunks table
- `searchWiki()` returns results from both wiki entries AND evergreens
- Evergreen results get 2x retrieval boost

### 2B. Source Trust Scoring in searchWiki()
- Add trust multiplier per source type:
  - evergreen: 2.0x
  - corrections: 1.5x
  - entities/concepts: 1.2x
  - session summaries: 1.0x
- Trust score multiplies with existing FTS + embedding hybrid score
- Verified entries (last_verified within TTL) get additional 1.3x

### 2C. Knowledge Type Scoring
- Each wiki entry's frontmatter includes `type: decision|fact|correction|...`
- Type retrieval weights applied at search time
- Corrections always rank highest for their topic
- Financial data decays fastest (7-day TTL)

---

## Phase 3: Knowledge Lifecycle

### 3A. Knowledge Type Detection in Summarization
- LLM prompt updated to classify each extracted fact into the type taxonomy
- Frontmatter gets `type` and `ttl_days` fields
- Specificity scoring considers type (decisions are always high-value)

### 3B. Evergreen Integration
- Evolution step detects which business a session touches (domain detection already exists)
- Delta writes to the CORRECT evergreen.md, not just wiki
- Evergreen sections get `last_verified` timestamp
- Git tracks evergreen changes with full audit trail
- Wiki entry gets `belongs_to` edge pointing to the evergreen

### 3C. TTL + Verification Stamps
- Every wiki entry and evergreen section gets `last_verified: YYYY-MM-DD`
- TTL configurable per knowledge type (see taxonomy above)
- Entries past TTL get flagged as "unverified" in search results
- Agents reading unverified entries should verify before relying on them
- Dream cycle identifies entries past TTL and flags for review

### 3D. Composite Retrieval Scoring
```
final_score = content_score          // FTS5 + embedding hybrid
            × source_trust           // evergreen(2x) vs wiki(1x)
            × type_weight            // correction(3x) vs event(0.7x)
            × recency_factor         // exp(-age_days / ttl_days)
            × verification_bonus     // 1.3x if last_verified within TTL
            × graph_boost            // +0.15 per incoming edge
            × supersede_penalty      // 0.1x if superseded_by exists
```

---

## Phase 4: Self-Correcting Cycle

### 4A. Contradiction Detection in Dream Cycle
- Dream cycle finds wiki entry pairs with high semantic overlap
- Reuses `evolveAgainstExisting()` — same engine, two trigger points
- Newer entry wins by default
- Delta extracted and written into older entry
- Old entry marked superseded, graph edge created
- Human review queue for low-confidence contradictions

### 4B. Verification Prompts
- When agent reads a wiki entry past TTL, system flags it
- "This entry about Stripe integration hasn't been verified since May 1 — is it still current?"
- Agent can verify (resets TTL) or flag as stale (boosts priority for correction)

### 4C. Knowledge Freshness Dashboard
- Wiki entries sorted by freshness score
- Stale entries highlighted
- Unverified count by domain
- Superseded chain visualization

---

## Phase 5: Graph Intelligence

### 5A. Typed Edge Creation During Evolution
- Evolution step creates typed edges, not just "references"
- `supersedes` edge when correction applied
- `evolved_from` edge when merge happens
- `belongs_to` edge when business domain detected
- `contact_of`, `decision_affects` edges for structured knowledge

### 5B. Graph Traversal in Search
- When searchWiki() finds a matching entry, follow its edges
- `belongs_to` → pull in related evergreen context
- `contact_of` → include associated contacts
- `supersedes` → follow chain to find current truth
- `decision_affects` → show downstream impact

### 5C. Multi-hop Queries
- "What decisions affect aiwithjai revenue?"
- Traverses: decision → decision_affects → aiwithjai → blocker → financial
- Returns connected knowledge graph, not just keyword matches

---

## Implementation Priority

| Priority | Phase | Item | Status |
|----------|-------|------|--------|
| P0 | 1A | Evolution on insert | ✅ Built |
| P0 | 1B | Cron source control | Pending |
| P0 | 1C | Purge stale NLM sources | Pending |
| P1 | 2A | Index evergreens into SQLite | Pending |
| P1 | 2B | Source trust scoring | Pending |
| P1 | 2C | Knowledge type scoring | Pending |
| P2 | 3A | Type detection in summarization | Pending |
| P2 | 3B | Evergreen integration (delta writes) | Pending |
| P2 | 3C | TTL + verification stamps | Pending |
| P2 | 3D | Composite retrieval scoring | Pending |
| P3 | 4A | Contradiction detection in dream | Pending |
| P3 | 4B | Verification prompts | Pending |
| P3 | 5A | Typed edge creation | Pending |
| P3 | 5B | Graph traversal in search | Pending |
| P4 | 4C | Freshness dashboard | Pending |
| P4 | 5C | Multi-hop queries | Pending |

---

## Key Principles

1. **Wiki is the unified retrieval layer** — everything indexed into one SQLite
2. **Evergreens are high-trust sources** — not a separate system, just boosted retrieval
3. **Evolution, not deletion** — old entries get rewritten, git preserves history
4. **Type-aware lifecycle** — decisions live longer than financial data
5. **Graph connects everything** — typed edges enable relationship queries
6. **Newer wins by default** — with human review for low-confidence cases
7. **Git is the audit trail** — every change committed and pushable
8. **Corrections have highest weight** — always outrank stale claims

---

## Research Sources

- A-MEM (arXiv:2502.12110) — Zettelkasten evolution with strengthen/merge/prune actions
- Letta/MemGPT (arXiv:2310.08560) — Git-backed MemFS with reflection subagents
- CrewAI Memory — Composite scoring (semantic + recency + importance), explicit forget()
- MemoryBank (arXiv:2305.10250) — Ebbinghaus forgetting curve decay
- Stanford Generative Agents (arXiv:2304.03442) — Recency × importance × relevance scoring
