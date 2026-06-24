---
archived_at: 2026-05-18T01:07:50.644Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-04-11-memory-system-overhaul.md::0
original_path: /Users/clawdbot/clawd/memory/2026-04-11-memory-system-overhaul.md
lifecycle: archived
---
# April 11, 2026: Local Ollama Memory System Overhaul

## Problem
The OpenClaw migration left the legacy Python hippocampus disconnected. The new kimaki `memory-system` TypeScript plugin was written but never registered, and it hardcoded OpenAI's `text-embedding-3-small` API, which silently failed when API keys weren't present. Most agents had `MEMORY.md` but no `memory.sqlite` database.

## Action Taken
1. **Activated the Plugin:** Registered `/Users/clawdbot/.config/opencode/plugins/memory-system/index.js` globally in `.kimaki/opencode-config.json` so every kimaki agent inherits semantic memory automatically if they have a `MEMORY.md` file.
2. **Refactored for Local AI:** Re-wrote `index.ts` to strip out all OpenAI/OpenRouter dependencies. Redirected the `getEmbedding` function to hit local Ollama (`http://localhost:11434/api/embeddings`) using the `nomic-embed-text` model.
3. **Fixed Context Crashes:** Clawver's `MEMORY.md` file was too large and crashed Ollama's context limit. Rewrote the `chunkText` function to enforce a strict `6000` character limit per chunk.
4. **Agent Isolation:** Confirmed that the plugin reads the `projectDir` dynamically. Skye's memory is properly isolated in `/Users/Shared/nomadixgear/agents/sales-agent/memory/`, completely separate from Atlas's memory.
5. **Bootstrapping:** Manually forced an index sync for Kestrel, Atlas, Skye, and Clawver. Successfully generated local SQLite databases (`memory.sqlite`) populated with `nomic-embed-text` vector blobs for all four agents.
6. **Ollama Auto-start:** Created a macOS `launchd` service (`com.ollama.mac`) to ensure the Ollama server starts automatically on login and restarts if it crashes.

## Result
The agentic memory system is now 100% active, fully local (privacy-first), and handles semantic search autonomously before every reply via the `messages.transform` hook. No manual `indexer.py` calls are needed anymore.

