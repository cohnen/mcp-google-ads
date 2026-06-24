---
archived_at: 2026-05-18T01:07:50.630Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-09.md::6
original_path: /Users/clawdbot/clawd/memory/2026-03-09.md
lifecycle: archived
---

**Crons without explicit model selection are unsafe.**
- `Chief Heartbeat` uses `sessionTarget: main` + `systemEvent: HEARTBEAT_CHECK`
- It does **not** specify a model in payload
- Chief-of-staff agent has `model: null` and `models: null` in `openclaw.json`
- Global `defaultModel` is also `null`
- This leaves runtime model choice ambiguous and can route into Anthropic unexpectedly instead of a free fallback

### Operational Lesson

For reliability-sensitive cron jobs, especially heartbeats:
- **Always specify a model explicitly** when possible
- Prefer a **free / low-risk fallback** model for heartbeat and monitoring jobs
- Good candidate: `opencodezen/big-pickle`

### Action Taken

Sent Archie a config request in Discord to update Chief Heartbeat to a free model:
- Channel: `1472707282780426300`
- Message IDs: `1480661676356534384`, `1480661680504700948`
- Requested model: `opencodezen/big-pickle`

### Why This Is Durable

This is not just a one-off billing problem. It exposed a **system design flaw**:
- heartbeat jobs can silently depend on paid/default model routing
- failures accumulate in logs without graceful downgrade
- infrastructure reminders should not depend on premium-provider availability

---

## Session Memory Flush — 2:46 PM CST

### Key Decisions

**X Digest Content Strategy**
- User wants to post X digests on their account in Spanish
- Spanish market less saturated than English AI market
- Include 2-4 source links per post
- Use hook skill for strong opening lines
