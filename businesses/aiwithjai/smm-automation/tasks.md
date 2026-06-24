# SMM Automation — Tasks

> **Auto-managed:** Update as tasks change
> **Last updated:** 2026-06-11
> **Status:** Active posting system

## System Status

All 3 posting queues are operational. See `evergreen.md` for full documentation.

- **X queue:** 35 posted, 14 scheduled (through Jun 12), 20 killed
- **LinkedIn queue:** 2 posted, 4 draft, 1 failed
- **Medium queue:** 3 published, 2 failed, 1 killed

## Active Tasks

- [ ] Wire Medium queue into `monitor-all-queues.mjs` (currently only monitors X + LinkedIn)
- [ ] Clean up 0-byte legacy DB files (`queue.db`, `posting-queue.db`) in x-posting-queue/
- [ ] Add LinkedIn posting schedule automation (currently manual draft → schedule)
- [ ] Add Medium posting schedule automation
- [ ] Track conversion: X thread → /calc/ visit → email capture → offer

## Suggestion Scraper (Disabled)

- Original Hermes-based scraper killed May 8
- Skill still available: `~/.claude/skills/social-media-auto-smm/SKILL.md`
- Could re-enable as separate cron for content ideation

## Completed

- [x] Build X posting queue system (SQLite + xurl + cron #164) — 2026-05
- [x] Build LinkedIn posting queue (Playwriter) — 2026-05
- [x] Build Medium posting queue (Playwriter clipboard) — 2026-05
- [x] Wire cron #164 for 3x/day posting sweep — 2026-05
- [x] Wire cron #180 queue depth monitor — 2026-06
- [x] Wire cron #182 queue refill (3x/week) — 2026-06
- [x] Wire cron #185 repost processor — 2026-06
- [x] Create project structure with evergreen.md — 2026-05-11
- [x] Full evergreen overhaul — 2026-06-11
