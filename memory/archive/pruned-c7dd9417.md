---
archived_at: 2026-05-18T01:07:50.631Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-09.md::10
original_path: /Users/clawdbot/clawd/memory/2026-03-09.md
lifecycle: archived
---
- [x] Exact job IDs and models specified
- [ ] Archie applied the config (pending - timeout issues)
- [ ] Heartbeat running successfully on new model (pending)

### Why This Matters

**System Design Flaw Exposed:**
- Monitoring/heartbeat jobs can fail on credit/rate-limit issues
- No graceful degradation to cheaper/free models
- Operator intervention required for every routing issue

**Correct Architecture:**
- Intelligence where it matters (user work, complex reasoning)
- Cheap reliability everywhere else (monitoring, automation)
- Explicit model selection, not ambiguous defaults

### Next Steps

1. Wait for Archie to apply model routing policy
2. Test Chief Heartbeat on `google/gemini-2.5-flash`
3. Verify no drift into expensive models
4. Document successful model routing in memory

