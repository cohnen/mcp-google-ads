# Content Pipeline Tracker

Last scanned: 2026-04-14

## Pipeline Status

| Pipeline | Total | Published | Stale | Next Action |
|----------|-------|-----------|-------|-------------|
| Natureshares SEO | 5 | 5 (100%) | 1 ungenerated | Generate `nature-investment-solopreneur` |
| Drafts | 21 | 0 | 21 | Review & publish or archive |
| Social (LG/Twitter) | 9 | 0 | 9 | Post or archive |
| Newsletter Research | 1 | 0 | 1 | Turn into published content |

## Priority Queue (Ship or Kill)

Items >14 days old. Decision needed: publish, revise, or archive.

### Hot (>30 days stale)
- `tweets-queue.txt` (69 days) — post or delete
- `x-post-cowork-vs-openclaw.txt` (45 days) — post or delete
- `muse-drafts-2026-03-08.md` (36 days) — publish or archive
- All social content files (39 days avg) — batch post or kill
- All research drafts (39 days avg) — convert to published or archive

### Warm (7-14 days)
- (none currently)

## Decisions Log

| Date | Item | Decision | Reason |
|------|------|----------|--------|
| 2026-04-14 | Natureshares 5/5 published | Done | All validated keywords published |

## How to Use This File

1. Run `node scripts/content-pipeline-review.js` to scan
2. For each stale item: decide publish, revise, or archive
3. Log decisions in the table above
4. Archived items move to `drafts/archived/`
