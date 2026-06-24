---
archived_at: 2026-05-18T01:07:50.620Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-07.md::1
original_path: /Users/clawdbot/clawd/memory/2026-03-07.md
lifecycle: archived
---

### Completed Actions
1. **plugins.allow security fix** — Set to `["claw-link"]` (was missing/empty)
2. **Discord webhooks wired** — All 7 webhooks added to `openclaw.json`:
   - chief_of_staff (1479594773659517170)
   - nomadixgear (1479596386231255262)
   - aiwithjai (1479596908589875311)
   - teyoapa (1479597116786475108)
   - thegptshop (1479597267068522810)
   - muse (1479597363915129043)
   - madamgroovy (1479597722880311398)

### Backup Created
- `openclaw.json.backup-20260307-023500` — Before all edits

### Still Pending
1. **Telegram allowlist** — Need user input on which groups to allow
2. **Muse binding** — Already correct (verified at 1473666004570607777)

### Key Learnings
- Direct jq edits to `openclaw.json` work flawlessly
- Webhook config structure: `.channels.discord.webhooks.{name}`
- Bypassing Archie's provider exhaustion completely unblocked config work

## Model Fallback Chain Redesign (8:15 PM CST)

### Problem
- Archie was sharing opencodezen-2 with other agents
- All providers exhausted (429/400 errors)
- Archie unable to respond to sessions_send
- Other agents also had thin fallback chains

### Solution Implemented
1. **Archie dedicated resources**:
   - Exclusive use of opencodezen-2/big-pickle (no other agent)
   - z.ai/glm-4.7 as paid backstop
   - Google Flash + Flash-lite as additional fallbacks

2. **Other agents load distribution**:
   - Removed opencodezen-2 from 9 agents (madamgroovy, nomadix family, teyoapa, thegptshop-ceo)
