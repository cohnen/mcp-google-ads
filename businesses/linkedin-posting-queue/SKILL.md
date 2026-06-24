---
name: linkedin-posting-queue
version: 1.1.0
description: Brand-agnostic LinkedIn post scheduling queue. Enqueue, preview with image validation, and post via Playwriter browser automation. Loads brand context from evergreen docs automatically.
---

# LinkedIn Posting Queue (Brand-Agnostic)

SQLite-based queue for scheduling LinkedIn posts. Works for any brand — use `--brand <name>` to target a project.

## Location

```
Scripts:  /Users/clawdbot/clawd/businesses/linkedin-posting-queue/
Data:     businesses/<brand>/smm-automation/linkedin-posting-queue/
DB:       businesses/<brand>/smm-automation/linkedin-posting-queue/linkedin-post-queue.db
Threads:  businesses/<brand>/smm-automation/linkedin-posting-queue/threads/
```

## How to Use This Skill

Before writing or enqueuing, **load the brand's context** first:

1. Read `businesses/<brand>/evergreen.md` — positioning, voice, audience, hard rules
2. Read `businesses/<brand>/linkedin/strategy/current-week.md` if it exists — weekly content calendar
3. Check the queue status: `node queue.mjs --brand <brand> threads`

## Posting Windows

Posts are queued by scheduled time. Chronological order determines posting sequence. Cron task #165 runs daily at 14:00 UTC.

## Format: Thread File

Create a `.md` file in `threads/`:

```markdown
## Post 1 (Angle Name)
**Title:** The post title shown in previews
**Hook:** First attention-grabbing sentence (used in queue listing)
**Body:**

Your LinkedIn post content here.

Line breaks create paragraph breaks.
**Bold** is supported.
• Bullet lists work.
Add hashtags at the end #AI #Agents

**Images:** image-01.png, image-02.png
```

### Rules
- `## Post N` starts a new entry. `(Angle Name)` is used in queue listing
- `**Title:**` — displayed in queue/preview, not posted as heading
- `**Hook:**` — first punch, shown in queue listing
- `**Body:**` — the post content. Starts on the **next line** after the header
- `**Images:**` — optional, comma-separated filenames. Resolved relative to `threads/`
- **No code blocks** (stripped on post), **no markdown tables** (removed), **no inline links** (converted to plain text)
- Max **3000 characters**

## Commands

### Enqueue
```bash
node enqueue.mjs --brand <brand> threads/post.md
node enqueue.mjs --brand <brand> threads/post.md --schedule 2026-05-28T17:30:00
```

### Preview
```bash
node preview.mjs --brand <brand>              # Next 5 scheduled/draft posts
node preview.mjs --brand <brand> 1             # Post #1 specifically
```
Validates: char count (3000 limit), unsupported formatting removal, image file existence, brand context loaded.

### Queue Management
```bash
node queue.mjs --brand <brand> threads        # List all posts with status
node queue.mjs --brand <brand> next            # Show next scheduled
node queue.mjs --brand <brand> kill 1          # Cancel post #1
node queue.mjs --brand <brand> reschedule 1 2026-05-29T13:30:00  # Move post
node queue.mjs --brand <brand> post 1          # Post immediately
```

### Post
```bash
node post-linkedin.mjs --brand <brand> --dry-run          # Preview without posting
node post-linkedin.mjs --brand <brand> --post 1            # Post specifically
node post-linkedin.mjs --brand <brand>                     # Post next scheduled
```
Uses Playwriter (browser automation). Falls back to manual instructions on failure.

## Cron

- **Task #165** — Daily queue check at 14:00 UTC
- Runs preview, shows next post, asks for approval before posting

## Image Handling

Images go in `threads/` next to the post file. Reference them in `**Images:**`. The preview script checks if files exist.

## Schema

| Column | Type | Description |
|--------|------|-------------|
| `id` | int | Primary key |
| `source_file` | text | Source markdown filename |
| `title` | text | Post title |
| `hook` | text | First line |
| `body` | text | Full body text |
| `images` | text | JSON array of image filenames |
| `char_count` | int | Character count |
| `status` | enum | draft/scheduled/posting/posted/failed/killed |
| `scheduled_at` | text | ISO timestamp |
| `posted_at` | text | ISO timestamp |
| `error` | text | Failure message |

## Related

- **X Posting Queue** — `businesses/<brand>/smm-automation/x-posting-queue/` (threads, xurl API)
- **playwriter** — Browser automation (runs `bunx playwriter@latest`)
- **Brand Evergreen Docs** — `businesses/<brand>/evergreen.md`
- **LinkedIn Strategy** — `businesses/<brand>/linkedin/strategy/current-week.md`
