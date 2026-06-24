# Agentic AI Memory Systems: Staleness, Corrections & Knowledge Lifecycle
## Research Report — May 8, 2026

---

## 1. MemGPT / Letta — Tiered Memory with Git-Backed Evolution

**Source:** https://docs.letta.com/letta-code/memory | https://arxiv.org/abs/2310.08560 | https://github.com/letta-ai/letta

### Architecture
MemGPT introduced "virtual context management" — treating LLM context like an OS manages RAM/disk. Three tiers:
- **Core Memory (in-context):** Always loaded, editable by agent via tool calls (core_memory_replace, core_memory_append)
- **Archival Memory (external):** Unlimited storage, searched via archival_memory_search/insert
- **Recall Memory (conversation log):** Full conversation history, searchable

### Staleness Handling
MemGPT (original 2023) had **NO native staleness mechanism**. The agent could overwrite core memory blocks, but there was no automatic invalidation, decay, or conflict detection.

**Letta Code (v0.15+, 2025-2026)** — Major evolution:
- **MemFS (Memory Filesystem):** Git-backed markdown files organized in folders
  - Each memory file is .md with YAML frontmatter (description, limit, read-only flag)
  - Agent self-edits these files as it learns
  - **Git synchronization:** Agent must commit+push to persist memory changes
  - **Read-only flag:** Prevents agent from editing critical memories
- **Reflection/Dream Subagents:** Background agents triggered on:
  - Step count (every N messages)
  - Compaction event (when context window is compacted)
  - These subagents consolidate, reorganize, and clean up memory
  - Uses git worktrees for parallel memory editing
- **Built-in subagents:**
  - `memory`: Reorganize memory blocks, reduce redundancy
  - `reflection`: Background sleep-time consolidation
  - `recall`: Search conversation history
  - `explore`: Fast codebase search

**Handles staleness?** YES — through:
1. Git versioning (full history of memory changes)
2. Reflection subagents that actively consolidate/clean
3. Read-only protection for canonical facts
4. Self-editing with commit discipline

**Academic backing:** MemGPT paper (Packer et al., 2023, arXiv:2310.08560)

---

## 2. A-MEM — Zettelkasten-Based Agentic Memory (CLOSEST TO OUR ARCHITECTURE)

**Source:** https://arxiv.org/abs/2502.12110 (Xu et al., Rutgers, Feb 2025)

### Architecture
Inspired by the Zettelkasten knowledge management method. Creates interconnected knowledge networks through dynamic indexing and linking.

**Four-step process for each new memory:**

1. **Note Construction:** New memory → structured note with:
   - keywords (nouns, verbs, key concepts, ordered by importance)
   - context (one-sentence summary: topic, arguments, audience)
   - tags (broad categories, domain, format, type)
   - embedding vector for similarity matching

2. **Link Generation:** New note compared against existing memories via embedding similarity. Nearest neighbors identified. LLM decides whether to link based on shared attributes.

3. **Memory Evolution (KEY FOR STALENESS):** When new memory connects to existing ones, the LLM:
   - Analyzes relationships between new and old memories
   - Can **update context, keywords, tags** of existing memories
   - Actions: `strengthen` (connect), `update_neighbor` (modify existing), `merge`, `prune`
   - Formula: `m_j* ← LLM(m_n, m_j | P_s3)` — evolved memory replaces original
   
4. **Retrieval:** Semantic search over the evolved network

**Handles staleness?** YES — the most sophisticated approach found:
- **Automatic evolution:** New memories trigger updates to existing ones
- **No deletion needed:** Old memories get their context/keywords/tags updated
- **Higher-order patterns:** Over time, develops "increasingly sophisticated knowledge structures"
- **Prune action:** Can explicitly remove redundant/obsolete memories

**Why this matters for us:** This is essentially what our NLM wiki + evergreen.md system does, but automated. A-MEM formalizes the "new fact supersedes old fact" pattern through LLM-driven evolution.

---

## 3. MemoryBank — Ebbinghaus Forgetting Curve

**Source:** https://arxiv.org/abs/2305.10250 (Zhong et al., 2023)

### Architecture
Mimics human memory with the Ebbinghaus Forgetting Curve theory.

**Key mechanism:**
- Each memory has a "memory strength" score
- Strength decays over time following the forgetting curve
- Accessing a memory strengthens it (like human recall)
- Memories below threshold are candidates for forgetting
- Memory updating mechanism inspired by Ebbinghaus: selectively preserve or let decay

**Handles staleness?** YES — through **time-based decay**:
- Older memories naturally fade unless reinforced
- Active recall strengthens memories
- Implicit staleness: old facts decay to low scores, new facts rank higher
- No explicit contradiction resolution

**Limitation:** Decay is purely time-based, not content-aware. A true fact from a year ago decays the same as a false one.

---

## 4. Generative Agents (Stanford) — Memory Stream + Reflection

**Source:** https://arxiv.org/abs/2304.03442 (Park et al., Stanford, 2023)

### Architecture
Three-component memory system:
- **Memory Stream:** Append-only log of all experiences as natural language
- **Retrieval:** Scored by composite of recency, importance, and relevance
  - Recency: exponential decay (hours-scale half-life)
  - Importance: LLM-scored at storage time (1-10)
  - Relevance: cosine similarity to query
- **Reflection:** Periodic higher-level synthesis — agent summarizes recent memories into abstract insights, which become new memories themselves

**Handles staleness?** PARTIALLY:
- **Recency scoring** naturally downweights old memories in retrieval
- **Reflection** synthesizes old memories into current understanding
- BUT: no contradiction detection, no invalidation, no explicit update mechanism
- Old memories persist forever in the stream; only retrieval ranking changes

---

## 5. SCAR — Human-Like Memory Recall and Consolidation

**Source:** https://arxiv.org/abs/2404.00573 (2024)

### Architecture
Dynamic human-like memory recall and consolidation. Models human memory consolidation.

**Key features:**
- Dynamic memory recall weighted by emotional significance and recency
- Memory consolidation mimicking sleep-time processing
- Adaptive importance scoring that changes with context

**Handles staleness?** PARTIALLY — through consolidation, but no explicit contradiction resolution.

---

## 6. CrewAI — Unified Memory with Composite Scoring

**Source:** https://docs.crewai.com/concepts/memory

### Architecture (2025 redesign)
Single unified `Memory` class replacing previous separate types.

**Key mechanisms:**
- **LLM-analyzed storage:** When remembering, LLM infers scope, categories, and importance
- **Self-organizing scope tree:** Hierarchical automatic organization
- **Composite scoring for retrieval:** Blends:
  - `semantic_weight` (cosine similarity)
  - `recency_weight` (exponential decay)
  - `importance_weight` (LLM-scored)
- **Configurable decay:** `recency_half_life_days=7` (default)
- **Explicit forget:** `memory.forget(scope="/project/old")`
- **Scope-based organization:** Auto-organizes into tree structure

**Handles staleness?** YES — most production-ready approach:
1. Time-weighted retrieval (exponential decay with configurable half-life)
2. Explicit `forget()` API for manual invalidation
3. LLM-inferred importance at storage time
4. Scope-based bulk invalidation
5. Self-organizing tree prevents duplicate/contradictory storage

---

## 7. LangChain / LangGraph — Deprecated Memory, Now Persistence

**Source:** https://python.langchain.com/docs/concepts/memory/

### Current state
- **Old LangChain memory** (ConversationBufferMemory, etc.) is DEPRECATED
- **LangGraph** is the replacement: uses checkpointers (SqliteSaver, PostgresSaver) for state persistence
- **BaseStore:** Cross-thread persistent key-value store
- No built-in staleness, decay, or contradiction resolution
- "Memory" is just state persistence — all lifecycle management is the developer's responsibility

**Handles staleness?** NO — purely a persistence layer.

---

## 8. AutoGPT — Vector Store + Knowledge Graph

**Source:** https://docs.agpt.co/memory/

### Architecture
- Uses vector databases (Pinecone, Weaviate, ChromaDB) for long-term storage
- Knowledge graph for structured relationships
- Memory consolidation step in agent loop

**Handles staleness?** NOT natively — relies on external vector store TTL policies.

---

## 9. R2R — Production RAG with Document Lifecycle

**Source:** https://github.com/SciPhi-AI/R2R

### Architecture
Advanced RAG with:
- Multimodal content ingestion
- Hybrid search (semantic + keyword)
- Knowledge graphs
- Document management with versioning

**Handles staleness?** PARTIALLY — document management includes update/delete, but no automatic staleness detection.

---

## 10. Food Truck Simulation — Practical KB Architecture

**Source:** https://foodtruckbench.com

### Architecture (interesting for comparison)
Structured Knowledge Base instead of growing message history:
- **Daily Records:** Last 14 days financials, auto-pruned FIFO
- **Location Insights:** Per-location stats
- **Menu Performance:** Per-dish aggregated stats
- **Scratchpad:** Free-form persistent notes
- **Key-Value Store:** Structured data
- **Demand Signals:** Raw metrics

**Handles staleness?** YES — FIFO pruning on time-series data, fixed-size KB (~10-20K tokens/day).

---

## SYNTHESIS: Patterns for Our Architecture

### Approaches ranked by relevance to our NLM wiki + evergreen.md system:

**1. Letta's MemFS (HIGHEST relevance)**
- Git-backed markdown files = our evergreen.md files
- Reflection subagents = our dream cycle
- Read-only protection = our AGENTS.md rules
- **Adapt:** Add frontmatter with `last_verified` timestamp, `superseded_by` pointer

**2. A-MEM's Memory Evolution (HIGHEST relevance)**
- Note construction with keywords/tags = our NLM source tagging
- Evolution step where new memories update old = what we need to automate
- **Adapt:** When a new NLM source contradicts an existing one, auto-update the existing source's metadata

**3. CrewAI's Composite Scoring (HIGH relevance)**
- recency_weight + recency_half_life_days = configurable decay
- Explicit `forget()` = our "Claims Blacklist" pattern
- **Adapt:** Add recency scoring to NLM source retrieval

**4. MemoryBank's Ebbinghaus Decay (MEDIUM relevance)**
- Time-based strength decay
- Reinforcement through active recall
- **Adapt:** Score NLM sources with decay, reinforce when referenced

**5. Generative Agents' Reflection (MEDIUM relevance)**
- Periodic synthesis of raw memories into higher-level insights
- **Adapt:** Our dream cycle already does this; add contradiction detection

### Concrete Implementation Patterns:

**Pattern 1: Timestamp + Verification Loop (from Letta)**
```
Each evergreen.md entry gets:
- last_verified: YYYY-MM-DD
- verification_ttl: N days (configurable per section)
- When TTL expires, entry enters "stale" state
- Next agent touching that section must verify before relying on it
```

**Pattern 2: Evolution on Insert (from A-MEM)**
```
When new information enters the wiki:
1. Search existing wiki for semantic overlap
2. If overlap found → LLM compares old vs new
3. Actions: supersede, merge, contradict-flag, or append
4. Old entry gets metadata: superseded_by, superseded_date
5. New entry gets metadata: supersedes, source_ref
```

**Pattern 3: Composite Retrieval Scoring (from CrewAI)**
```
Score = w_semantic * cosine_sim 
      + w_recency * exp(-age/half_life) 
      + w_importance * llm_importance_score
      + w_verified * (last_verified > ttl ? 1 : 0.3)
```

**Pattern 4: Explicit Forget/Invalidate (from CrewAI)**
```
memory.forget(scope="/business/nomadixgear/supplier-X")
→ Marks all entries in that scope as invalidated
→ Does NOT delete (preserves audit trail)
→ Adds invalidated_date and reason
```

**Pattern 5: Reflection/Consolidation Cycle (from Letta + Generative Agents)**
```
Periodic background process:
1. Scan wiki for contradictions (same topic, different facts)
2. Scan for staleness (entries past TTL without verification)
3. Generate consolidation proposals
4. Flag for human review or auto-resolve with high confidence
5. Commit changes with audit trail
```

---

## KEY FINDING: The Gap

**No production system handles content-aware staleness well.** Current approaches:
- Time-based decay (MemoryBank, CrewAI) — doesn't know WHAT changed
- Manual invalidation (CrewAI forget, Letta read-only) — requires human action
- Evolution on insert (A-MEM) — closest, but doesn't handle long-term drift
- Reflection (Letta, Generative Agents) — consolidates but doesn't detect contradictions

**Our opportunity:** Combine A-MEM's evolution-on-insert with CrewAI's time-weighted retrieval and Letta's reflection cycle, applied to a wiki-style knowledge base (NotebookLM). This is novel — no existing system does all three.

---

## Comparison Matrix

| System | Staleness | Contradictions | Decay | Wiki-style | Academic |
|--------|-----------|----------------|-------|------------|----------|
| Letta/MemGPT | Yes (reflection) | No | No | Yes (MemFS markdown) | Yes (arXiv) |
| A-MEM | Yes (evolution) | Yes (LLM compare) | No | Partial (Zettelkasten) | Yes (arXiv) |
| MemoryBank | Yes (Ebbinghaus) | No | Yes | No | Yes (arXiv) |
| Generative Agents | Partial (recency) | No | Yes (exponential) | No | Yes (arXiv) |
| SCAR | Partial (consolidation) | No | Yes | No | Yes (arXiv) |
| CrewAI | Yes (composite score) | No | Yes (half-life) | No (tree scope) | No |
| LangChain/LangGraph | No | No | No | No | No |
| AutoGPT | No | No | No | No | No |
| R2R | Partial (doc mgmt) | No | No | Partial (KG) | No |
| Our system (target) | **Yes (TTL + verify)** | **Yes (evolution)** | **Yes (composite)** | **Yes (NLM wiki)** | **Novel** |
