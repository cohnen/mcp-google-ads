---
archived_at: 2026-05-18T01:07:50.630Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-09.md::9
original_path: /Users/clawdbot/clawd/memory/2026-03-09.md
lifecycle: archived
---
- Heartbeat cron has no explicit model in payload  
- System falling back to Anthropic (first in list?) despite auth alternatives  
- No graceful fallback to free models when routing fails  
- Bad design: ambiguous defaults for monitoring/heartbeat workloads

**Correction Sent to Archie:**

Requested model routing policy:

1. **Chief of Staff heartbeat**
   - Cron: `34bc5273-e9f6-40ab-b705-6e83f891487a`
   - Set model to: `google/gemini-2.5-flash`
   - Reason: cheap, fast, reliable enough for heartbeat

2. **All other heartbeat jobs**
   - Pattern: any cron with name containing "Heartbeat"
   - Model: `google/gemini-2.5-flash`
   - Unless agent truly needs stronger model for its heartbeat

3. **Cheap routine crons**
   - Pattern: low-risk recurring jobs (summaries, digests, status checks)
   - Model: `google/gemini-2.0-flash-lite` (cheapest acceptable option)
   - Reason: avoid expensive default routing

4. **Do not use expensive models for monitoring**
   - Heartbeat, polling, reminders, status checks, cron summaries = cheap models
   - Reserve stronger models (GPT-5.4, etc.) for actual user work, complex reasoning, coding, web-risk tasks

5. **Chief of Staff default/fallback sanity**
   - Keep CoS fallback as auth-backed `gpt-5.4` for real work
   - But heartbeat must be explicit, not implicit
   - Prevent drift into unintended provider selection

6. **Rule: no ambiguous defaults for crons**
   - Every cron/heartbeat should have explicit model set
   - Do not rely on provider ordering, null defaults, or inherited fallback behavior

**Status:**
- [x] Correction sent to Archie (2:42 PM CST)
- [x] Model routing policy drafted with zero ambiguity
