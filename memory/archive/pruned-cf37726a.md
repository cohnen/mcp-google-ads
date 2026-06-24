---
archived_at: 2026-05-18T01:07:50.623Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-08.md::5
original_path: /Users/clawdbot/clawd/memory/2026-03-08.md
lifecycle: archived
---
- OpenClaw Struggles Content Brief cron (ID: c9bce603): 10:11 and 16:21 daily, drafts X thread + LinkedIn post from real OpenClaw work
- World Pulse AM (ID: 1726528e): 7:06 daily — reads intel-feed, posts to #chief-of-staff
- World Pulse PM (ID: 86e8e258): 14:06 daily — reads intel-feed, posts to #chief-of-staff

### Decisions / User Instructions Logged
- Watchdog v2: Auto-fix autonomously (no approval needed), with audit logs
- ChatGPT/Codex: User considering ChatGPT subscription for Codex 5.4 access via auth
- NotebookLM: No API — browser-only via Vercel browser; notebooks exist under clawvershipps@gmail.com account; Studio → Slide Deck feature for carousels
- Intel feed scope: External world events + internal agent intelligence (both)
- MadamGroovy: Config verified correct, Discord test still pending (user needs to send message to channel 1479303945380696305)

### Permissions Notes
- /Users/Shared/nomadixgear/clients/ → owned by root, clawdbot cannot write directly
  - Fix: `sudo chown -R clawdbot:wheel /Users/Shared/nomadixgear/clients/`
- Qatar client files temporarily at: /Users/clawdbot/clawd/research/qatar-clients/

### Open Items Requiring User Action
1. MadamGroovy Discord test → send message to channel 1479303945380696305
2. sudo chown for nomadixgear clients folder → run from terminal
3. NotebookLM → attach browser tab (click relay button), then I can navigate Studio
4. ChatGPT/Codex subscription → user deciding
5. Clerk JWT for LinkedGraphix/Muse API → still needed

---

## CRITICAL: Discord Agents Offline (4:30 PM)
**Issue:** All Discord agents offline
**Root Cause:** Discord application ID MISSING from config, 0 bindings
**Error:** "Failed to resolve Discord application id" (continuous in gateway.err.log)
**Impact:** Cannot communicate via Discord channels, including #aiwithjai, #nomadixgear, #chief-of-staff

**Investigation:**
- Gateway UP (confirmed)
- Heartbeat cron jobs exist and enabled (8 agents)
- Discord token present in config
- BUT: applicationId field is MISSING
- BUT: 0 Discord bindings exist
- Backup also has NO Discord bindings (lost before March 7)
- No git history of Discord config changes

