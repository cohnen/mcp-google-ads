---
name: medium-posting-queue
version: 1.0.0
description: Brand-agnostic Medium article scheduling queue. Enqueue articles, preview formatting, and publish via Medium API. Loads brand context from evergreen docs.
---

# Medium Posting Queue (Brand-Agnostic)

SQLite-based queue for scheduling Medium articles. Same pattern as the LinkedIn and X queues but adapted for Medium's article format.

## Location

```
Scripts:  /Users/clawdbot/clawd/businesses/medium-posting-queue/
Data:     businesses/<brand>/smm-automation/medium-posting-queue/
DB:       businesses/<brand>/smm-automation/medium-posting-queue/medium-post-queue.db
Drafts:   businesses/<brand>/smm-automation/medium-posting-queue/drafts/
```

## Before Using This Skill

Load brand context first:
1. Read `businesses/<brand>/evergreen.md` — positioning, voice, audience
2. Check voice profile at `businesses/<brand>/brand/voice-profile.md` if it exists
3. Check queue status: `node queue.mjs --brand <brand> drafts`

## Credentials

Requires **Medium Integration Token** from `medium.com/settings/tokens`.
Set via env var: `MEDIUM_TOKEN` or `MKTG_MEDIUM_TOKEN`.

## Format: Draft File

Create a `.md` file in `drafts/`:

```markdown
## Article 1 (Angle Name)
**Title:** The article title
**Hook:** First sentence or punchline
**Tags:** AI, Agents, Startups
**Body:**

Your article content here with markdown.

## Section headers use H2

Regular paragraphs use markdown.

**Bold** for emphasis.

### What to Watch
1. Signal one
2. Signal two
3. Signal three
```

### Rules
- `**Title:**` — Medium article title
- `**Hook:**` — preview only, not posted separately
- `**Tags:**` — comma-separated, max 5
- `**Body:**` — the full article. Supports full markdown (H2, H3, bold, lists, links, quotes)
- No em dashes, no colons in headers, no numbered section markers (1. 2. 3.)
- Standard Medium formatting rules apply

## Commands

### Enqueue
```bash
node enqueue.mjs --brand <brand> drafts/article.md
node enqueue.mjs --brand <brand> drafts/article.md --schedule 2026-05-28T17:30:00
```

### Preview
```bash
node preview.mjs --brand <brand>               # Next scheduled draft
node preview.mjs --brand <brand> 1              # Draft #1
```
Validates: formatting, character count, image references, tags.

### Queue Management
```bash
node queue.mjs --brand <brand> drafts          # List all drafts
node queue.mjs --brand <brand> next             # Next scheduled
node queue.mjs --brand <brand> kill 1           # Cancel draft #1
node queue.mjs --brand <brand> reschedule 1 2026-05-29T13:30:00
node queue.mjs --brand <brand> publish 1        # Publish immediately
```

### Publish
```bash
node publish-medium.mjs --brand <brand> --dry-run          # Preview
node publish-medium.mjs --brand <brand> --draft 1           # Publish draft #1
node publish-medium.mjs --brand <brand>                     # Publish next due
```

Publishes via Medium API. Supports both draft and publish modes.

## Cron

- **Task TBD** — Daily queue check. Checks queue, asks before publishing.

## Schema

| Column | Type | Description |
|--------|------|-------------|
| `id` | int | Primary key |
| `source_file` | text | Source markdown filename |
| `title` | text | Article title |
| `hook` | text | First line |
| `body` | text | Full markdown body |
| `tags` | text | JSON array of tags |
| `char_count` | int | Character count |
| `status` | enum | draft/scheduled/publishing/published/failed/killed |
| `scheduled_at` | text | ISO timestamp |
| `published_at` | text | ISO timestamp |
| `medium_url` | text | Published article URL |
| `error` | text | Failure message |

## Related

- **LinkedIn Posting Queue** — `businesses/linkedin-posting-queue/`
- **X Posting Queue** — `businesses/<brand>/smm-automation/x-posting-queue/`
- **Brand Evergreen** — `businesses/<brand>/evergreen.md`
