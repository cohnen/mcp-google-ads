## Operations & Infrastructure (Feb 2026)

### Three-Layer Memory System
- **L1 (Markdown):** MEMORY.md + daily logs in `memory/*.md`.
- **L2 (Vector):** ChromaDB (semantic search). Re-index after MEMORY.md edits.
- **L3 (Graph):** NetworkX (relationship traversal).
- **Indexing:** `vector_memory/venv/bin/python3 vector_memory/indexer.py`.

### Model Configuration & Policy
- **HARD RULE:** Anthropic models (`anthropic/*`) ONLY allowed on CoS agent.
- **Primary (non-CoS):** Google (gemini-1.5-flash) via direct AI Studio Studio, Kimi K2.5, GLM-5.
- **OpenRouter:** Only for free models (big-pickle, Kimi-NVIDIA, GLM-5-free).
- **Rai (zoho-books-receipts):** Vision enabled with `google/gemini-1.5-flash`.

### Config Management
- **Archie (Config Guardian):** All config changes through Archie or `config-manager` scripts.
- **Config files:** `~/.openclaw/openclaw.json` is live; files in `config/` are templates.
- **Update method:** `npm i -g openclaw@latest`.
- **QMD cron:** Interval set to 45 min (`*/45 * * * *`) to prevent over-indexing.

### Dashboard & Tools
- **openclaw-dashboard:** Port 7000. Full monitoring.
- **Zoho MCP:** Integration complete with 20+ tools for lead management and bookkeeping.
- **bird CLI:** Command-line Twitter/X client for automated posting.