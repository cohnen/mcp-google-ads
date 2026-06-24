---
archived_at: 2026-05-18T01:07:50.592Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-02-17.md::2
original_path: /Users/clawdbot/clawd/memory/2026-02-17.md
lifecycle: archived
---
**Problem:** After adding Rai and Paco to openclaw.json with proper bindings, sessions were still routing to nomadixgear-project.

**Root cause:** Gateway caches sessions per-agent. Existing sessions persist even after binding changes.

**Solution tested:**
1. Gateway restart alone insufficient — sessions persisted
2. Natural session expiry (~30 min idle) works but slow
3. Posting in thread triggers new message flow, which may re-resolve

**Outcome:**
- Rai () — session flipped and responding correctly
- Paco () — configured, awaiting verification

**Key pattern for future agent creation:**
1. Add agent to `~/.openclaw/openclaw.json` agents.list (NOT split config)
2. Add binding with exact peer ID
3. Verify: post in thread, check response emoji
4. If still routing to wrong agent: wait for session expiry or restart gateway + delete session files

**Config split status:**
- Split config (`config/agents/`, `config/bindings.json`, `config/manifest.json`) — NOT used by gateway
- Only `~/.openclaw/openclaw.json` matters for runtime
