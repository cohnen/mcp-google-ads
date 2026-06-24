---
id: decision-1777498024313-built-pe
category: decision
confidence: 0.8
tags: ["rag", "memory-system", "nomadixgear", "plugin", "project-search"]
lifecycle: active
created: 2026-04-29T21:27:04.313Z
last_accessed: 2026-04-29T21:27:04.313Z
access_count: 0
---
Built per-business RAG index system in memory-system plugin. Config at config/rag-indexes.json defines shared indexes (nomadixgear, newsletter) with agent-scoped access. Plugin adds project_search and project_index tools. Nomadixgear index: 2927 chunks across 827 files, stored at /Users/Shared/nomadixgear/.rag/memory/memory.sqlite. Uses Ollama nomic-embed-text for embeddings (free, local). Agents with access: kestrel/hermes=all, atlas=nomadixgear+filtered newsletter, skye/paco/rai=nomadixgear, harper=newsletter. Newsletter index not yet built. File watcher still pending.
