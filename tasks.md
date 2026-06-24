# Task Router

> **Auto-scanned**: 2026-06-24 12:00 UTC
> **Purpose**: Cross-project rollup + routing. Read on startup to know what's active.
> **Protocol**: Pick business → pick project → load its evergreen.md + tasks.md
> **Rescan**: Run `python3 /Users/clawdbot/clawd/scripts/scan-projects.py`

## Active Projects

| # | Business | Project | Evergreen | Tasks | Status |
|---|----------|---------|-----------|-------|--------|
| 1 | harper | — | `businesses/harper/evergreen.md` | `businesses/harper/tasks.md` | active |
| 2 | aiwithjai | — | `businesses/aiwithjai/evergreen.md` | `businesses/aiwithjai/tasks.md` | active |
| 3 | aiwithjai | zero-key-v2 | `businesses/aiwithjai/zero-key-v2/evergreen.md` | `businesses/aiwithjai/zero-key-v2/tasks.md` | active |
| 4 | aiwithjai | voice-order-agent | `businesses/aiwithjai/voice-order-agent/evergreen.md` | `businesses/aiwithjai/voice-order-agent/tasks.md` | active |
| 5 | aiwithjai | unified-memory-mcp | `businesses/aiwithjai/unified-memory-mcp/evergreen.md` | `businesses/aiwithjai/unified-memory-mcp/tasks.md` | in_progress |
| 6 | aiwithjai | ambient | `businesses/aiwithjai/ambient/evergreen.md` | `businesses/aiwithjai/ambient/tasks.md` | active |
| 7 | aiwithjai | ai-workflow-audit | `businesses/aiwithjai/ai-workflow-audit/evergreen.md` | `—` | active |
| 8 | aiwithjai | kaizen-pipeline | `businesses/aiwithjai/kaizen-pipeline/evergreen.md` | `businesses/aiwithjai/kaizen-pipeline/tasks.md` | active |
| 9 | aiwithjai | smm-automation | `businesses/aiwithjai/smm-automation/evergreen.md` | `businesses/aiwithjai/smm-automation/tasks.md` | active |
| 10 | maps-landing-service | — | `businesses/maps-landing-service/evergreen.md` | `businesses/maps-landing-service/tasks.md` | active |
| 11 | madamgroovy | — | `businesses/madamgroovy/evergreen.md` | `businesses/madamgroovy/tasks.md` | active |
| 12 | teyoapa | — | `businesses/teyoapa/evergreen.md` | `businesses/teyoapa/tasks.md` | active |
| 13 | nomadixgear-sa | — | `businesses/nomadixgear-sa/evergreen.md` | `—` | active |
| 14 | nomadixgear-sa | nomadixgear | `businesses/nomadixgear-sa/nomadixgear/evergreen.md` | `businesses/nomadixgear-sa/nomadixgear/tasks.md` | active |
| 15 | nomadixgear-sa / nomadixgear | smm-automation | `businesses/nomadixgear-sa/nomadixgear/smm-automation/evergreen.md` | `—` | active |
| 16 | nomadixgear-sa | operations | `businesses/nomadixgear-sa/operations/evergreen.md` | `businesses/nomadixgear-sa/operations/tasks.md` | active |
| 17 | nomadixgear-sa | enchantents | `businesses/nomadixgear-sa/enchantents/evergreen.md` | `businesses/nomadixgear-sa/enchantents/tasks.md` | active |
| 18 | nomadixgear-sa / enchantents | prospecting | `businesses/nomadixgear-sa/enchantents/prospecting/qualan-grecia/evergreen.md` | `—` | active |
| 19 | natureshares | — | `businesses/natureshares/evergreen.md` | `businesses/natureshares/tasks.md` | active |

## Standalone Tasks

- [ ] (none yet — add cross-project tasks here)

## Routing Protocol

1. On startup, read this file
2. If the user's first message doesn't match a project, offer Discord buttons
3. User picks business → offer project buttons → load evergreen.md + tasks.md
4. Work from the project tasks.md as your checklist for the session
5. Update project tasks.md on completion, mirror active task here
6. Standalone tasks (no project) go directly in the Standalone Tasks section above

## Discord Button Menu

**Businesses (first click):**
- `harper` → loads evergreen directly
- `aiwithjai` → projects: zero-key-v2, voice-order-agent, unified-memory-mcp, ambient, ai-workflow-audit, kaizen-pipeline, smm-automation
- `maps-landing-service` → loads evergreen directly
- `madamgroovy` → loads evergreen directly
- `teyoapa` → loads evergreen directly
- `nomadixgear-sa` → projects: nomadixgear, smm-automation, operations, enchantents, prospecting
- `natureshares` → loads evergreen directly
