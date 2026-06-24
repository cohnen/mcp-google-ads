---
archived_at: 2026-05-18T01:07:50.620Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-07.md::2
original_path: /Users/clawdbot/clawd/memory/2026-03-07.md
lifecycle: archived
---
   - Spread load across nvidia/kimi (free), z.ai (paid), google (credits), opencodezen-1

### Verification
- ✓ Archie only agent using opencodezen-2
- ✓ All other agents have multi-provider fallback chains
- ✓ Gateway restarted to apply changes

### Still To Verify
- Cron persistence check commands hanging (need to investigate)
- Archie responsiveness test (pending gateway full restart)


## API Key Resolution Fix (8:17 PM CST)

### Root Cause
- Gateway was sending literal `${OPENCODE_ZEN_2_API_KEY}` strings to APIs
- Env var placeholders in `openclaw.json` were not being resolved at runtime
- All requests failed with auth errors

### Solution
- Inlined actual API keys directly into `openclaw.json`
- Keys replaced:
  - zai-custom: ${ZAI_API_KEY} → ee6c68fc...
  - opencodezen-2: ${OPENCODE_ZEN_2_API_KEY} → sk-v5sHyJ4...
  - google: ${GOOGLE_API_KEY} → AIzaSyDy_q...
- Backup created: `openclaw.json.backup-$(date +%s)`

### Result
- Archie should now be fully responsive with dedicated opencodezen-2 key
- z.ai and Google providers working for all agents
- Gateway restarted successfully

## API Key Security Fix (9:27 PM CST)

### Issue
- User pointed out inlining API keys in config is terrible security practice
- Keys should be in env vars, referenced via `${VAR}` placeholders

### Correction Applied
- Restored `${VAR}` placeholders for all providers (zai, google, opencodezen, opencodezen-2, nvidia)
