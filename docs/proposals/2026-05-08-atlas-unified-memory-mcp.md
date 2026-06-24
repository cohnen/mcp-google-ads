# Atlas: A Unified Memory MCP Server

**Proposal date:** 2026-05-08
**Author:** Clawver (with Jairo)
**Status:** Draft for discussion

---

## The Problem

We have three memory systems that overlap, contradict each other, and none of them maintain themselves:

| System | Storage | Decay | Contradiction | Cross-agent | Ingest |
|---|---|---|---|---|---|
| **Hippocampus** (opencode plugin) | SQLite + markdown files | ✅ decay rows, lifecycle states | ❌ | ✅ global_search | ✅ session summaries |
| **Memex** (opencode plugin) | SQLite + wiki markdown | ✅ half-life decay by type | ❌ | ❌ single workspace | ✅ nightly pipeline, NLM sync |
| **Hermes built-in** | memory (flat text), fact_store (SQLite), skills | ❌ (fact_store has trust, no decay) | ✅ `contradict` API (manual) | ❌ | Manual only |

**Consequences:**
- Same fact stored in 2-3 places, each version decaying at different rates
- When a fact changes (e.g. "Z.AI has no credits" → credits restored), all copies go stale at different times, creating contradictory context
- No system detects or resolves contradictions automatically
- Before we can ingest ChatGPT history, we need one canonical store or we'll amplify duplication
- Both opencode plugins are tightly coupled to `@opencode-ai/plugin` — they can't be used by Claude Code, Cursor, Windsurf, or Hermes Agent

## Proposal: Atlas MCP Server

A **project-agnostic MCP server** that merges the best of Hippocampus and Memex into a single system, decoupled from any specific agent framework.

### Design Principles

1. **MCP-first, framework-agnostic** — works with any MCP client (Opencode, Claude Code, Cursor, Hermes, etc.)
2. **Markdown as source of truth, SQLite as derived index** — human-readable, git-friendly, rebuildable
3. **Write-through architecture** — every write goes to markdown first, then indexes the change
4. **Contradiction detection is a first-class operation** — not just decay, but active conflict resolution
5. **Supersession, not just append** — when a fact is superseded, the old one is marked with a pointer to the replacement
6. **Configurable stability tiers** — volatile facts get re-verified; durable ones only on contradiction
7. **Single dream cycle** — one maintenance pass that does: index → contradict → supersede → decay → prune → graph → export

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                MCP Client (any)                  │
│  Opencode / Claude Code / Cursor / Hermes / ...  │
└──────────────────┬──────────────────────────────┘
                   │ MCP protocol (stdio/HTTP)
┌──────────────────▼──────────────────────────────┐
│              Atlas MCP Server                    │
│                                                  │
│  ┌──────────┐ ┌───────────┐ ┌────────────────┐ │
│  │  Tools   │ │ Resources │ │  Prompts       │ │
│  │  (13)    │ │  (3)      │ │  (2)           │ │
│  └────┬─────┘ └─────┬─────┘ └───────┬────────┘ │
│       │             │               │            │
│  ┌────▼─────────────▼───────────────▼────────┐  │
│  │              Core Engine                  │  │
│  │                                           │  │
│  │  ┌─────────────┐  ┌──────────────────┐   │  │
│  │  │ Write Layer │  │  Read Layer      │   │  │
│  │  │ - validate  │  │  - hybrid search │   │  │
│  │  │ - contradict│  │  - FTS5 + vector │   │  │
│  │  │ - supersede │  │  - graph boost   │   │  │
│  │  │ - categorize│  │  - recency boost │   │  │
│  │  └──────┬──────┘  └────────┬─────────┘   │  │
│  │         │                  │              │  │
│  │  ┌──────▼──────────────────▼──────────┐   │  │
│  │  │          Storage Layer             │   │  │
│  │  │                                    │   │  │
│  │  │  Markdown (source of truth)        │   │  │
│  │  │  ├── memories/{category}/*.md      │   │  │
│  │  │  ├── wiki/entities/*.md            │   │  │
│  │  │  ├── wiki/concepts/*.md            │   │  │
│  │  │  ├── wiki/decisions/*.md           │   │  │
│  │  │  └── archive/*.md                  │   │  │
│  │  │                                    │   │  │
│  │  │  SQLite (derived index)            │   │  │
│  │  │  ├── chunks + chunks_fts           │   │  │
│  │  │  ├── memory_decay                  │   │  │
│  │  │  ├── memory_relations              │   │  │
│  │  │  ├── supersessions                 │   │  │
│  │  │  └── contradiction_log             │   │  │
│  │  └────────────────────────────────────┘   │  │
│  │                                           │  │
│  │  ┌──────────────────────────────────────┐ │  │
│  │  │          Dream Cycle                 │ │  │
│  │  │  1. Re-index changed files           │ │  │
│  │  │  2. Detect contradictions            │ │  │
│  │  │  3. Apply supersessions              │ │  │
│  │  │  4. Decay all scores by type         │ │  │
│  │  │  5. Prune below threshold            │ │  │
│  │  │  6. Prune trivia (specificity < 0.5) │ │  │
│  │  │  7. Build/update graph edges         │ │  │
│  │  │  8. Extract/update entities          │ │  │
│  │  │  9. Distill clusters (opt-in LLM)    │ │  │
│  │  │  10. Archive stale → archive/        │ │  │
│  │  │  11. Git auto-commit                 │ │  │
│  │  └──────────────────────────────────────┘ │  │
│  └───────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

---

## What Atlas Takes From Each System

### From Hippocampus
- **Structured memory files** (`memory/memories/{category}/*.md` with YAML frontmatter)
- **Lifecycle states** (active → validated → stale → archived)
- **10-category taxonomy** (fact, decision, preference, correction, relationship, principle, commitment, moment, skill, rule)
- **Confidence scoring** (0-1 per memory)
- **Access tracking** (count + last_access in decay rows)
- **Emotional trigger detection** (auto-elevate priority on frustration/correction patterns)
- **Cross-agent global search**
- **Git sync** (memory_sync)
- **LLM distillation** (merge similar memories using an LLM)

### From Memex
- **Wiki structure** (entities, concepts, decisions as separate typed directories)
- **Entity extraction from summaries** (auto-detect entity mentions, create stubs, add backlinks + wiki-links)
- **Domain auto-classification** (business/content/system keyword scoring)
- **Half-life decay by memory type** (prefs 90d, facts 30d, events 14d, procedural 180d)
- **Trivia pruning** (specificity scoring + geographic entity filtering)
- **Graph edge building** (heading-overlap based, with graph-boosted search)
- **Hybrid search** (FTS5 + vector embeddings + graph boost, merged scoring)
- **NLM sync** (bi-directional sync with NLM notebooks)
- **Nightly ingest pipeline** (session → summarize → wiki → NLM)
- **Pre-compaction dream cycle** (system.transform hook)

### New in Atlas (neither system has this)
- **Contradiction detection on write** — every `memory_write` checks for conflicting stored memories
- **Supersession** — when A contradicts B, B is marked `superseded_by: A` (not deleted)
- **Contradiction log** — audit trail of all detected conflicts and resolutions
- **Stability tiers** — `volatile` (re-verify in dream), `stable` (only check on contradiction), `durable` (basically permanent)
- **MCP-native** — not an opencode plugin. Works with any MCP client
- **Multi-workspace awareness** — can search across multiple project roots (like Hippocampus's global_search but configurable)

---

## MCP Tools (13)

### Core CRUD
| Tool | Description |
|---|---|
| `memory_search` | Hybrid search (FTS5 + vector + graph boost). Filters: category, tags, stability, lifecycle |
| `memory_get` | Read a specific memory or wiki file by path |
| `memory_write` | Save a new memory. Auto-detects category, stability, domain. **Runs contradiction check before accepting** |
| `memory_update` | Update an existing memory. Marks old version in supersession log |
| `memory_delete` | Delete/archive a memory. Goes to archive/ first, purged after decay |

### Contradiction & Supersession (NEW)
| Tool | Description |
|---|---|
| `memory_contradict` | Find memories that conflict with a given claim. Returns matches + confidence delta |
| `memory_supersede` | Mark memory B as superseded by memory A. Links them, drops B's decay score, boosts A's |
| `memory_audit` | Review recent contradictions, stale claims, and supersessions. Human-readable report |

### Dream Cycle
| Tool | Description |
|---|---|
| `memory_dream` | Full dream cycle (11 steps). Can run individual phases with `--phase` flag |
| `memory_dream_status` | Check last dream run, current decay distribution, pending contradictions |

### Cross-workspace & Export
| Tool | Description |
|---|---|
| `memory_global_search` | Search across multiple configured workspaces |
| `memory_nlm_sync` | Sync memories/summaries to NLM notebooks |
| `memory_nlm_query` | Query NLM for synthesized cross-session answers |

### Maintenance
| Tool | Description |
|---|---|
| `memory_sync` | Git add/commit/push memory/ directory |

## MCP Resources (3)

| Resource | Description |
|---|---|
| `memory://status` | Live stats: total memories, by category, by lifecycle, decay distribution |
| `memory://recent-contradictions` | Last N detected contradictions (auto-refreshed) |
| `memory://dream-log` | Last dream cycle output with per-phase metrics |

## MCP Prompts (2)

| Prompt | Description |
|---|---|
| `ingest-session` | Summarize a conversation/session and write it to structured memory + wiki |
| `stale-memory-review` | Review volatile memories that haven't been verified recently, flag for human check |

---

## Schema (SQLite)

Derived from markdown. Rebuildable from files at any time.

```sql
-- Core chunk storage (from both systems)
CREATE TABLE chunks (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  source TEXT NOT NULL,        -- 'memory', 'entity', 'concept', 'decision', 'daily_log'
  category TEXT,               -- 'fact', 'decision', 'preference', etc.
  domain TEXT,                 -- 'business', 'content', 'system'
  stability TEXT NOT NULL DEFAULT 'stable',  -- 'volatile', 'stable', 'durable'
  start_line INTEGER NOT NULL,
  end_line INTEGER NOT NULL,
  hash TEXT NOT NULL,
  text TEXT NOT NULL,
  embedding BLOB,
  updated_at INTEGER NOT NULL
);

CREATE VIRTUAL TABLE chunks_fts USING fts5(text, id, path, source, category, domain);

-- Decay tracking (Hippocampus pattern + Memex half-lives)
CREATE TABLE memory_decay (
  chunk_id TEXT PRIMARY KEY REFERENCES chunks(id),
  decay_score REAL NOT NULL DEFAULT 1.0,
  half_life_days INTEGER NOT NULL DEFAULT 30,
  access_count INTEGER NOT NULL DEFAULT 0,
  last_access INTEGER NOT NULL,
  last_verified INTEGER NOT NULL,     -- NEW: when was this fact last checked?
  created_at INTEGER NOT NULL
);

-- Graph relations (from Memex)
CREATE TABLE memory_relations (
  id TEXT PRIMARY KEY,
  from_chunk_id TEXT NOT NULL REFERENCES chunks(id),
  to_chunk_id TEXT NOT NULL REFERENCES chunks(id),
  relation_type TEXT NOT NULL DEFAULT 'related_by_topic',
  weight REAL NOT NULL DEFAULT 1.0,
  created_at INTEGER NOT NULL
);

-- Supersession tracking (NEW)
CREATE TABLE supersessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  superseded_chunk_id TEXT NOT NULL REFERENCES chunks(id),
  superseded_by_chunk_id TEXT NOT NULL REFERENCES chunks(id),
  reason TEXT NOT NULL,               -- 'contradiction', 'update', 'correction'
  detected_at INTEGER NOT NULL,
  auto BOOLEAN NOT NULL DEFAULT 0,    -- auto-detected vs human-flagged
  confirmed BOOLEAN DEFAULT NULL      -- NULL=pending, 1=confirmed, 0=rejected
);

-- Contradiction audit log (NEW)
CREATE TABLE contradiction_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  claim_chunk_id TEXT REFERENCES chunks(id),
  conflicting_chunk_id TEXT REFERENCES chunks(id),
  claim_text TEXT NOT NULL,
  conflict_text TEXT NOT NULL,
  similarity_score REAL,
  detected_at INTEGER NOT NULL,
  resolution TEXT,                     -- 'superseded', 'both_valid', 'unresolved'
  resolved_at INTEGER
);

-- Embedding cache (from Memex)
CREATE TABLE embedding_cache (
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  hash TEXT NOT NULL,
  embedding TEXT NOT NULL,
  dims INTEGER,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(provider, model, hash)
);

-- File tracking (from both)
CREATE TABLE files (
  path TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  hash TEXT NOT NULL,
  mtime INTEGER NOT NULL,
  size INTEGER NOT NULL
);
```

---

## Markdown File Structure

The source of truth. Every memory is a file you can read, edit, and git-track.

```
{project_root}/
├── MEMORY.md                          # Flat quick-reference (Hermes pattern)
├── memory/
│   ├── memories/
│   │   ├── fact-{slug}.md            # Structured memory files
│   │   ├── decision-{slug}.md        # With YAML frontmatter
│   │   ├── preference-{slug}.md
│   │   ├── correction-{slug}.md
│   │   └── ...
│   ├── archive/                       # Stale/archived memories
│   └── {YYYY-MM-DD}.md               # Daily logs
├── wiki/
│   ├── entities/
│   │   └── {entity-slug}.md          # Auto-generated entity stubs
│   ├── concepts/
│   │   └── {concept-slug}.md
│   ├── decisions/
│   │   └── {decision-slug}.md
│   └── summaries/                     # Session distillations (Memex pattern)
│       └── {session-slug}.md
└── .atlas/
    ├── atlas.sqlite                   # Derived index
    ├── config.json                    # Project-specific config
    └── dream-log.jsonl                # Dream cycle audit trail
```

### Memory File Format

```markdown
---
id: fact-1746712345-zai-credits
category: fact
confidence: 0.9
stability: volatile
tags: [z-ai, credits, billing]
lifecycle: active
created: 2026-05-08T16:30:00Z
last_accessed: 2026-05-08T16:30:00Z
access_count: 0
superseded_by: null
---

Z.AI account credits restored as of 2026-05-08. Previously out of credits since 2026-05-05.
```

When this fact later changes, `memory_write` detects the contradiction, creates the new fact, and marks this one:

```yaml
superseded_by: fact-1746780000-zai-depleted-again
lifecycle: stale
```

---

## Contradiction Detection: How It Works

This is the key feature neither system has. The approach:

1. **On write:** When `memory_write` is called, the new claim is embedded and searched against existing chunks. Any result with similarity > 0.7 AND containing negation/conflict signals is flagged.

2. **Negation/conflict signals:** Simple heuristics that catch common patterns:
   - "X is Y" vs "X is NOT Y" or "X is Z" (where Y ≠ Z)
   - "no longer", "changed to", "updated from", "now", "previously"
   - Temporal conflict ("as of May 5" vs "as of May 8" for same entity)
   - Confidence delta (new claim 0.9 vs old claim 0.5 on same topic)

3. **Resolution strategy:**
   - **Auto-supersede** (high confidence): New claim has higher confidence + same entity → auto-supersede old, log it
   - **Flag for review** (medium confidence): Both claims are similar confidence → flag in contradiction_log, surface in `memory_audit`
   - **Both valid** (low similarity): Claims are about related but different things → no action

4. **During dream cycle:** Volatile memories older than their half-life that haven't been `last_verified` recently get a contradiction sweep. This catches the "Z.AI still has credits" sitting there for weeks.

### Stability Tier Verification Schedule

| Tier | Examples | Dream Cycle Behavior |
|---|---|---|
| **volatile** | API keys, account status, config values, project state | Re-verify every cycle if not accessed in 7 days |
| **stable** | Decisions, architectural choices, tool preferences | Only check on contradiction |
| **durable** | Personal info, core principles, relationship history | Never auto-verify, only human correction |

---

## Configuration

```jsonc
// .atlas/config.json — per-project defaults
{
  "name": "clawd",                     // Project identifier
  "embedding": {
    "primary": "ollama:nomic-embed-text",
    "fallback": "openai:text-embedding-3-small"
  },
  "decay": {
    "half_lives": {
      "preference": 90,
      "fact": 30,
      "event": 14,
      "procedural": 180,
      "context": 30
    },
    "prune_threshold": 0.05
  },
  "contradiction": {
    "similarity_threshold": 0.7,
    "auto_supersede_min_confidence_delta": 0.3,
    "volatile_reverify_after_days": 7
  },
  "trivia": {
    "min_specificity": 0.5,
    "geographic_filter": true
  },
  "distillation": {
    "enabled": false,                  // Opt-in LLM distillation
    "model": "minimax/minimax-m2.5:free",
    "cluster_threshold": 5             // Min similar memories before distilling
  },
  "nlm": {
    "enabled": true,
    "notebooks": {
      "business": "...",
      "content": "...",
      "system": "..."
    }
  },
  "domains": {
    "business": ["nomadix", "supplier", "crm", "leads"],
    "content": ["aiwithjai", "newsletter", "blog", "seo"],
    "system": ["config", "agent", "memory", "cron"]
  },
  "workspaces": [                      // Cross-agent search
    { "id": "teyoapa", "path": "/Users/clawdbot/.kimaki/projects/teyoapa" },
    { "id": "clawver", "path": "/Users/clawdbot/clawd" }
  ],
  "git": {
    "auto_commit": true,
    "commit_prefix": "atlas:"
  }
}
```

---

## Migration Plan

### Phase 1: Build Atlas as MCP Server (2-3 days)
- Scaffold TypeScript MCP server using `@modelcontextprotocol/sdk`
- Port Hippocampus schema + markdown read/write
- Port Memex search (hybrid FTS5 + vector + graph)
- Port Memex dream cycle (entity extraction, graph building, trivia prune)
- Add contradiction detection + supersession (new)
- Add stability tiers (new)
- Config via `.atlas/config.json`

### Phase 2: Migrate Existing Data (1 day)
- Write migration script: `hippocampus-export → atlas-import`
- Write migration script: `memex-export → atlas-import`
- Deduplicate overlapping memories (same fact in both systems → keep higher confidence, mark other as superseded)
- Verify: `atlas doctor` checks count parity, search quality, decay distribution

### Phase 3: Wire Up Clients (1 day)
- **Opencode:** Replace both plugins with Atlas MCP server config in `opencode.json`
- **Hermes:** Add Atlas as MCP server in `~/.hermes/config.yaml` (native MCP support)
- **Claude Code:** Add to `.mcp.json` or `claude_desktop_config.json`
- **Cursor:** Add to `.cursor/mcp.json`

### Phase 4: Ingest ChatGPT History (1-2 days)
- Parse `conversations.json` from ChatGPT export
- Run each conversation through `ingest-session` prompt (summarize → categorize → write)
- Deduplicate against existing memories
- Run dream cycle to build entities, graph edges, and flag any contradictions with existing knowledge

### Phase 5: Automated Dream Cycle (ongoing)
- Cron job: `memory_dream` nightly at 3am
- Pre-compaction hook for Opencode sessions
- Weekly `memory_audit` report delivered to Discord

---

## What Gets Retired

| System | Fate |
|---|---|
| Hippocampus opencode plugin | Replaced by Atlas MCP. Plugin directory archived. |
| Memex opencode plugin | Replaced by Atlas MCP. Plugin directory archived. |
| `memory/hippocampus-v2.sqlite` | Migrated into `.atlas/atlas.sqlite`, then deleted |
| `~/.config/opencode/plugins/memex/memex.sqlite` | Migrated, then deleted |
| Hermes `memory` tool (flat text) | Kept as lightweight injection layer (reads MEMORY.md on startup). No longer a write target — writes go to Atlas |
| Hermes `fact_store` | Kept as thin wrapper. `fact_store.add` → `memory_write`. `fact_store.contradict` → `memory_contradict`. Trust scores map to confidence |
| Hermes `skills` | Unchanged. Skills are procedural memory, not factual memory |

---

## Open Questions

1. **LLM provider for distillation + contradiction detection** — both current systems use free-tier Gemini/OpenRouter with rate limit issues. Should we budget for a paid API key, or keep falling back to local Ollama?

2. **Auto-supersede vs flag-for-review threshold** — I've proposed 0.3 confidence delta for auto-supersede. Is that too aggressive? Too conservative? Some facts (credentials, account status) should auto-supersede with low delta; others (architectural decisions) should always flag.

3. **NLM dependency** — should Atlas require NLM, or should NLM be an optional export target? I've made it optional in config, but the nightly pipeline currently depends on it.

4. **Multi-user** — currently both systems assume a single user (Jairo). Should Atlas support multi-user fact ownership for future agent collaboration?

5. **Embedding model migration** — Hippocampus uses `nomic-embed-text` (768d), Memex uses the same but with OpenAI fallback (1536d). Atlas needs one canonical model. Proposal: `nomic-embed-text` as primary (free, local), OpenAI as fallback.

---

## Why "Atlas"

The titan who held up the world — because this system holds up everything else. Also: maps, knowledge of the world, the thing you consult before making a decision.

And it's not another "-ex" name.
