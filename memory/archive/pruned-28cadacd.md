---
archived_at: 2026-05-18T01:07:50.629Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-09.md::4
original_path: /Users/clawdbot/clawd/memory/2026-03-09.md
lifecycle: archived
---
1. Test Buzz agent in Discord 1473666004570607777
2. Create Echo agent via Archie
3. Fix .openclaw git repository (manual intervention may be needed)

---

## Anthropic API Credit Crisis — 2026-03-09 2:19 PM CST

### What Was Found

**Critical Issue: Anthropic API Credit Balance Too Low**
- **Error count:** 553+ credit balance errors in gateway.err.log
- **Start time:** 2026-03-09T14:12:32 (2:12 PM CST)
- **Current time:** 2026-03-09 2:19 PM CST
- **Duration:** ~1 hour of continuous failures

**Affected Operations:**
- Chief Heartbeat cron (agent:main:cron:110c1bca-cc2b-4b5d-8254-f5109e42cb1a)
- Teyoapa cron (rate limit errors)
- Nomadix PO cron (rate limit errors)
- Multiple agents hitting Anthropic API despite free alternatives available

**Root Cause:**
- Heartbeat cron doesn't specify a model in payload
- System falling back to Anthropic models (default model selection)
- Anthropic API credits exhausted
- Free alternatives available:
  - opencodezen/big-pickle (FREE, no API key required)
  - google/gemini-1.5-flash (FREE via OpenRouter)
  - opencodezen/glm-5-free (FREE)

### What Was Done

**Immediate Actions:**
- [x] Sent config request to Archie (Discord message ID: 1480661680504700948)
- [x] Requested update to Chief Heartbeat cron to use opencodezen/big-pickle
- [x] Updated memory files with issue details

**Investigation:**
- [x] Confirmed 553+ credit balance errors in logs
