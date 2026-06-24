---
archived_at: 2026-05-18T01:07:50.617Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-06.md::3
original_path: /Users/clawdbot/clawd/memory/2026-03-06.md
lifecycle: archived
---
1. **Request #1:** Add `opencodezen-2` provider — `baseUrl: https://opencode.ai/zen/v1`, `apiKey: ${OPENCODE_ZEN_2_API_KEY}`, models: `big-pickle`, `glm-5-free`, `kimi-k2.5-free`
2. **Request #2:** Add Discord webhooks for `chief-of-staff` and `nomadixgear-project` (URLs stored in `~/.openclaw.env`)

### Discord Webhook Status
- ✅ `chief-of-staff` webhook: `https://discord.com/api/webhooks/1479594773659517170/RTmxK1AqQ...` (in `.openclaw.env`)
- ✅ `nomadixgear-project` webhook: `https://discord.com/api/webhooks/1479596386231255262/d4VHUuoB...` (in `.openclaw.env`)
- ❌ `madam-groovy` webhook: NOT YET PROVIDED by user
- ❌ `aiwithjai-content` webhook: NOT YET PROVIDED by user

### Pending Archie Requests (still to queue)
3. Request #3: Fix Muse binding — move off `1472707282780426300` to `1473666004570607777`
4. Request #4: Add `opencodezen-2/big-pickle` to fallback chains for `chief-of-staff` and `archie`
5. Request #5: Enable `plugins.allow` for exec on Archie
6. Request #6 (when URLs available): Webhooks for `madam-groovy` + `aiwithjai-content`

### Muse Binding Issue (STILL ACTIVE)
- `agent:muse-smm:discord:channel:1472707282780426300` session exists — Muse still bound to Archie's channel
- Must fix via Archie request #3 above

## Session Memory Flush — 05:34 PM CST

### Archie Tool Failure (5:28–5:33 PM)
- Archie received all messages but had NO TOOLS — stuck in "Tool not found" loop
- Root cause: config restore likely wiped Archie's tool permissions
- Archie printed manual instructions instead of executing
- User fixing Archie via OpenClaw dashboard

### opencodezen-2 Provider — ADDED DIRECTLY (5:33 PM)
- Added via safe jq pattern (chmod 600 → jq edit → validate → chmod 444)
- Config validated as JSON valid before applying
- Provider details:
  - `baseUrl`: `https://opencode.ai/zen/v1`
  - `apiKey`: `${OPENCODE_ZEN_2_API_KEY}`
  - models: `big-pickle`, `glm-5-free`, `kimi-k2.5-free`
- **Gateway restart still needed** to load new provider

### Pending (waiting for Archie fix via dashboard)
- Discord webhooks for chief-of-staff + nomadixgear (URLs in `~/.openclaw.env`)
- Webhooks for madam-groovy + aiwithjai-content (URLs not yet provided)
- Muse binding fix (channel `1472707282780426300` → `1473666004570607777`)
