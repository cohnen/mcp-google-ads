---
archived_at: 2026-05-18T01:07:50.590Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-02-17.md::0
original_path: /Users/clawdbot/clawd/memory/2026-02-17.md
lifecycle: archived
---
## 2026-02-17 20:35 CST - Config Updates
**Paco (nomadix-po) manifest fix:**
- Realized nomadix-po.json wasn't in manifest.json
- Thread 1473493405626532036 was falling through to nomadixgear-project instead of binding to Paco
- Fixed: Added "config/agents/nomadix-po.json" to manifest
- Gateway restarting to load Paco agent properly

**Lessons:**
- Agent config files must be explicitly listed in manifest.json
- Binding alone isn't enough - agent must be loaded by manifest
- Use `sessions_list` to verify active bindings after restart

**Status:** Restart in progress, Paco should be active in manufacturing-po thread

## 2026-02-17 ~21:00 CST - Compaction Buffer Increase
**Request:** Jai asked to increase the compaction buffer (context was hitting auto-compact too aggressively).

**Change applied via gateway config.patch:**
- `agents.defaults.compaction.reserveTokensFloor`: 20000 → 40000 (fires compaction earlier, more breathing room)
- `agents.defaults.compaction.memoryFlush.softThresholdTokens`: default (6000) → 12000 (memory flush fires earlier)

**Why:**
- Session was auto-compacting before useful context could be preserved
- Larger reserve = compaction triggers with more runway left, preserving more recent context

**Config location:** `~/.openclaw/openclaw.json` → `agents.defaults.compaction`

## 2026-02-17 21:46 CST - Rai and Paco Agents Configured
**Problem discovered:** Agents existed in `config/agents/*.json` + `config/manifest.json` split config but were NOT loaded by the gateway. Only inline `agents.list` in `~/.openclaw/openclaw.json` is used at runtime.

**Solution:** Added Rai (zoho-books-receipts) and Paco (nomadix-po) directly to `~/.openclaw/openclaw.json`:

**Rai () - Bookkeeping Agent:**
- Workspace: `/Users/Shared/nomadixgear/agents/nomadix/zoho-books-receipts`
- Model: Gemini 2.5-pro primary, Kimi fallback
- Tools: read, write, edit, exec, web_search, message, image (no sessions_spawn - worker)
- Discord binding: thread 1472942128673063104
- Identity files written: IDENTITY.md, SOUL.md, AGENTS.md, TOOLS.md

**Paco () - Manufacturing PO Agent:**
