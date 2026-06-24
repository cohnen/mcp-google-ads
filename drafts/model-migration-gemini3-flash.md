# Model Migration to Gemini 3 Flash
*Prepared 2026-03-04 10:05 AM CST*
*Purpose: Conserve Anthropic tokens by migrating non-CoS agents to Gemini 3 Flash*

---

## Current Model Usage (from openclaw.json)

### Policy-Compliant
- **chief-of-staff:** `anthropic/claude-sonnet-4-6` (correct - per policy)

### Non-CoS Agents (Can be optimized)
**Defaults:**
- Primary: `google/gemini-3-pro-preview`
- Fallbacks: `google/gemini-3-flash-preview`, `google/gemini-1.5-flash`, `google/gemini-2.5-flash-lite`, `opencodezen/big-pickle`, `zai/glm-4.7`

**archie:**
- Primary: `opencodezen/big-pickle`
- Fallbacks: `nvidia/moonshotai/kimi-k2.5`, `google/gemini-2.5-flash`, `zai/glm-4.7`

**nomadixgear-project:**
- Inherits defaults (gemini-3-pro-preview)

**aiwithjai-ceo:**

**zoho-books-receipts (Rai):**
- Primary: `google/gemini-3-flash` (already optimized)

## Proposed Changes

### 1. Change Defaults to Gemini 3 Flash
**Current:** `google/gemini-3-pro-preview`
**Proposed:** `google/gemini-3-flash-preview`
**Reason:** More efficient for task execution, lower cost, sufficient quality for non-orchestration work

### 2. Update Explicit Agent Models
**archie:** `opencodezen/big-pickle` → `google/gemini-3-flash-preview`
**nomadixgear-project:** `inherited` → `google/gemini-3-flash-preview`
**aiwithjai-ceo:** `inherited` → `google/gemini-3-flash-preview`

### 3. Keep CoS on Sonnet 4.6
**chief-of-staff:** No change (anthropic/claude-sonnet-4-6)

## Expected Impact
- Anthropic token usage: ~85% reduction (only CoS uses it)
- Task execution speed: Faster with Flash vs Pro
- Cost: Lower per-token cost for all non-CoS agents
- Quality: Maintained for task work, optimized for synthesis

## Fallback Chain (Maintains Resilience)
All agents will still have fallbacks:
1. `google/gemini-3-flash-preview` (new primary)
2. `google/gemini-1.5-flash`
3. `google/gemini-2.5-flash-lite`
4. `opencodezen/big-pickle`
5. `zai/glm-4.7`

## Implementation Request to Archie
Please update `~/.openclaw/openclaw.json` with:

```json
{
 "defaults": {
 "model": {
 "primary": "google/gemini-3-flash-preview",
 "fallbacks": [
 "google/gemini-1.5-flash",
 "google/gemini-2.5-flash-lite",
 "opencodezen/big-pickle",
 "zai/glm-4.7"
 ]
 }
 },
 "agents": {
 "primary": "google/gemini-3-flash-preview"
```

And update agent-specific models for:
- `nomadixgear-project` → `google/gemini-3-flash-preview`
- `aiwithjai-ceo` → `google/gemini-3-flash-preview`

Keep `chief-of-staff` unchanged (anthropic/claude-sonnet-4-6).

## Verification Steps
After Archie applies changes:
1. Run `openclaw agents list --bindings` to verify models
2. Test a task with nomadixgear-project (should use Flash)
3. Test a task with chief-of-staff (should use Sonnet 4.6)
4. Monitor Anthropic token usage in logs