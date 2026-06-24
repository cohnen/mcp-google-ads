---
id: skill-1777504776661-per-busi
category: skill
confidence: 0.8
tags: ["rag", "project-search", "memory-system", "config", "how-to"]
lifecycle: active
created: 2026-04-29T23:19:36.661Z
last_accessed: 2026-04-29T23:19:36.661Z
access_count: 0
---
Per-business RAG indexes for project_search tool. Agents search business docs semantically instead of speculative grep.

**How it works:**
- `project_search(query)` — semantic search across business docs. Agent-scoped access.
- `project_index(indexName?)` — sync files into RAG index. Run when files added/changed.
- Auto-syncs every 30min on search calls.

**Indexes:**
- nomadixgear: /Users/Shared/nomadixgear/.rag/ — business-knowledge, competition, leads, quotes, contracts, docs, clients, qatar-clients, brand-assets, outreach-drafts, bookkeeping, production, orders + root .md files
- newsletter: /Users/Shared/clawd/newsletter/.rag/ — brands/, global-assets/

**Agent access:**
- kestrel, hermes: all indexes
- atlas: nomadixgear + newsletter (filtered to brands/nomadixgear.com + brands/enchantents)
- skye, paco, rai: nomadixgear only
- harper: newsletter only

**How to add a new directory to an existing index:**
1. Edit /Users/clawdbot/clawd/config/rag-indexes.json
2. Add directory name to the `dirs` array of the target index
3. Run `project_index(indexName)` or wait for auto-sync

**How to add a new agent:**
1. Add agent to `agent_access` in config/rag-indexes.json with their allowed indexes
2. If they need path filtering, add to `agent_filters`
3. Create a `.rag-agent` file in their workspace dir containing their agent ID (one word, e.g. "skye")

**How to add a whole new business index:**
1. Add entry to `indexes` in config/rag-indexes.json with root, dirs, extensions, exclude
2. Grant access in `agent_access`
3. Run `project_index(indexName)` to build

**Files that matter:**
- Config: config/rag-indexes.json
- Plugin source: /Users/clawdbot/.config/opencode/plugins/memory-system/index.ts
- Plugin compiled: /Users/clawdbot/.config/opencode/plugins/memory-system/dist/index.js
- Agent identity: .rag-agent files in agent workspaces
- Uses Ollama nomic-embed-text (free, local) for embeddings
