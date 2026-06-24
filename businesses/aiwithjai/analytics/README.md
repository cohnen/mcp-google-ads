# AIwithJai Analytics

This folder stores the weekly content feedback loop for @AIwithJai.

## Files

- `snapshots/` - JSON metric snapshots from Bird profile pulls.
- `reports/` - Markdown weekly analytics reports.

## Run

Automatic schedule:

- Cron job `a5cadb24c91f`
- Mondays at 9:00 AM scheduler local time
- Pulls Bird performance and delivers the report back to the origin Discord thread

Manual run:

```bash
cd /Users/clawdbot/clawd
export PATH="/opt/homebrew/bin:/Users/clawdbot/.npm-global/bin:/Users/clawdbot/.bun/bin:$PATH"
python3 scripts/aiwithjai-weekly-analytics.py --days 14 --limit 80
```

## What gets updated

Each run writes:

- `snapshots/latest-x-metrics.json`
- `reports/latest-weekly-report.md`
- `../content/queues/latest-content-queue.md`
- `../content-systems/latest-hook-performance-intelligence.json`
- `/Users/Shared/clawd/newsletter/brands/ai.withjai/content/06-analytics/hook-performance.json`

## What it measures today

Bird currently gives profile-level:

- likes
- replies
- reposts
- text
- created date

The script computes weighted engagement:

`likes + 2×replies + 2×reposts`

Replies and reposts count more because they show stronger attention than a passive like.

## What is missing

Revenue attribution still needs:

1. UTM links on CTA replies.
2. WordPress/click analytics lookup.
3. Stripe payment event lookup.
4. Calendly booking source lookup.

Until those are wired, reports are useful for content direction, not full revenue attribution.
