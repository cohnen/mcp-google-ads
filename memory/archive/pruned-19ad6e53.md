---
archived_at: 2026-05-18T01:07:50.620Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-07.md::3
original_path: /Users/clawdbot/clawd/memory/2026-03-07.md
lifecycle: archived
---
- Added missing `OPENCODE_ZEN_2_API_KEY` to `openclaw.json` env.vars section
- Gateway restarted successfully
- WhatsApp reconnected ✓

### Lesson
- `openclaw.json` has an `env.vars` section where keys are defined
- Provider configs reference them via `${VAR_NAME}` syntax
- Gateway resolves these at runtime from the env.vars section

## Heartbeat Cron Persistence Verification (9:30 PM CST)

### Check Performed
- Gateway restarted 3× today (model fixes + API key changes)
- Verified all heartbeat crons exist and are enabled
- Used `openclaw cron list --json` to avoid UI formatting bug

### All Heartbeat Crons Present ✓
1. **Chief of Staff Heartbeat** — chief-of-staff agent, enabled
2. **Teyoapa Heartbeat — Every 4 Hours** — teyoapa agent, enabled
3. **Nomadix Heartbeat — Every 4 Hours** — nomadixgear-project agent, enabled
4. **Muse Heartbeat — Every 4 Hours** — muse-smm agent, enabled
5. **Archie Heartbeat — Daily** — archie agent, ID: c8b183c8-8d5a-4049-a7e0-e24b17695bcb, enabled, runs at 9 AM CST

### Result
All agent heartbeat crons survived the gateway restarts. No restoration needed.


## Skills Index Manifest Created (10:57 PM CST)

### Background
From @cathrynlavery's X bookmark: "I've been using @openclaw heavily with sub-agents I realize that large skill libraries adds alottt of startup overhead."

She added a `skills-index.json` manifest file so agents read one file instead of scanning all skill folders.

### Implementation
Created `/Users/clawdbot/clawd/skills/skills-index.json`:
- Scanned all skills directories
- Extracted metadata (description, category) from each SKILL.md
- Index contains 20 skills
- Version 1.0 format
