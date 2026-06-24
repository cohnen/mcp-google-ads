---
archived_at: 2026-05-18T01:07:50.620Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-08.md::0
original_path: /Users/clawdbot/clawd/memory/2026-03-08.md
lifecycle: archived
---
# 2026-03-08

## DISCORD TOKEN RESET (MORNING)
- 11:15 UTC: Discord bot token reset due to 1000+ rapid reconnects (error 4004)
- Cause: Token invalidated, bot stuck in reconnect loop with invalid credentials
- Action: Updated Discord token in openclaw.json, restarted gateway
- Resolution: Discord back online at 11:52:33 UTC, all channels resolved

## CONFIG FRAGILITY RESEARCH (MORNING)
- Researched Nanoclaw as alternative platform
- Key finding: Nanoclaw uses container isolation per agent - broken agent config doesn't affect others
- OpenClaw issue: Single config file (openclaw.json) for all agents - one invalid JSON = all agents down
- Proposed solutions:
  1. Enable sandbox mode per agent (lowest effort, immediate)
  2. Split into multiple Gateway profiles (medium effort)
  3. Git-branch config isolation (complements #1 and #2)
- Decision: Recommend #1 now, #2 as next evolution

## SELF-RECOVERY CHECK (6:30 AM)
- Gateway: OK
- Memory: OK
- Disk: OK (16843MB free)
- Config: ⚠️ WARNING — 18 files with uncommitted changes in config/
- Changes are legit (yesterday's work: madamgroovy agent, model updates, Discord webhooks)
- Archie cross-session send blocked (sessions.visibility restriction)
- Action needed: Archie must commit config changes manually
- Flagged in active-tasks.md

## CRON PERSISTENCE BUG CONFIRMED (AFTERNOON)
- Gateway restart at 11:27 UTC for Discord token fix
- Bug confirmed: All heartbeat crons lost (OpenClaw bug #6460)
- Only chief-of-staff heartbeat exists (default 30m schedule)
- Need to restore: aiwithjai-ceo, archie, muse-smm, nomadix-po, nomadixgear-project, teyoapa, zoho-books-receipts

## CRON CLEANUP (12:33 PM)
- Removed 4 duplicate heartbeat crons after restoration
- Duplicates were old "every 4 hours" schedules conflicting with new staggered schedules
- Final state: 8 heartbeat crons, one per agent, all enabled
- Schedule distribution:
  - Chief, Nomadixgear Project, Teyoapa: Every 30 min
