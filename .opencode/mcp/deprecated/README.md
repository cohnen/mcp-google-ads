# Deprecated MCP Servers

## agent-memory-server.mjs (2026-06-14)
- HTTP wrapper that proxied to `localhost:5055/api` — a server that never existed
- Real memory system is Inkstone MCP (stdio), configured in global opencode.json
- Config entry disabled (enabled: false) in project opencode.json
- Do not restore. Use `inkstone_memory_*` tools instead.
