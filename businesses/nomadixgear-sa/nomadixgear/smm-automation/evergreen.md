# NomadixGear SMM Automation — Evergreen

## Scheduler System

**Typefully is BANNED.** No account, no subscription. Do not use it.

### In-House Posting Queues

All scheduling uses the in-house system copied from aiwithjai:

| Platform | Queue Location | Runner | Auth |
|----------|---------------|--------|------|
| X/Twitter | `smm-automation/x-posting-queue/` | `post-thread.mjs` via bird/xurl | `~/.config/bird/auth.env` |
| LinkedIn | `smm-automation/linkedin-posting-queue/` | `post-linkedin.mjs` via Playwriter | Playwriter Chrome session |
| Threads | Manual | Drafts in `smm-automation/manual-drafts/` | Manual |
| Bluesky | Manual | Drafts in `smm-automation/manual-drafts/` | Manual |
| Mastodon | Manual | Drafts in `smm-automation/manual-drafts/` | Manual |
| Reddit | Manual | Drafts in `smm-automation/manual-drafts/` | Manual |
| Instagram | Manual | Needs visual assets first | Manual |

### Workflow

1. Write thread files as markdown in respective `threads/` directories
2. Enqueue: `node enqueue.mjs <file.md>`
3. Check status: `node queue.mjs status`
4. Runner cron processes the queue automatically

### X Queue Limits
- 280 chars per tweet (hard limit)
- Threads up to 25 tweets
- Auto-schedules into next available slots (every 4h during waking hours)

### LinkedIn Queue
- 3000 char limit per post
- Supports images via file paths
- Uses Playwriter browser automation (requires Chrome session)
