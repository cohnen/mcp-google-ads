# AIwithJai Weekly Content Analytics

Run the weekly content analytics feedback loop for @AIwithJai.

## Execute

Run the analytics pipeline:

```bash
bash /Users/clawdbot/clawd/scripts/cron-jobs/aiwithjai-weekly-analytics.sh
```

This script runs `python3 scripts/aiwithjai-weekly-analytics.py --days 14 --limit 80` which:

1. Fetches last 14 days of @AIwithJai tweets via `bird user-tweets`
2. Classifies every tweet by pain angle (12 categories), hook pattern (8 types), CTA type (4 types)
3. Calculates weighted engagement (likes + 2x replies + 2x reposts)
4. Compares vs prior 21-day baseline (rolling deltas)
5. Generates outputs:
   - Markdown report with top posts, group performance, decisions, next-week prompts
   - Content queue markdown with priority-ordered suggestions
   - Hook intelligence JSON (machine-readable performance data)
   - Metric snapshot JSON (for rolling comparison next week)

## If Script Fails

If `bird` CLI fails (auth, rate limit, etc.), report the exact error and stop.

If the script runs but produces no output, report that.

## After Success

Read the generated report file (the script prints the path) and deliver a summary to the user:

1. **Top-line numbers** — posts analyzed, median engagement, trending direction
2. **Best performer** — top post with its hook, pain angle, and engagement
3. **Biggest insight** — which pain angle or hook pattern gained/lost the most vs baseline
4. **Revenue** — any attributed revenue from UTM/Stripe/Calendly
5. **Next-week action** — the #1 thing to double down on based on data

Keep the summary concise — 10-15 lines max. The full report is saved to disk for reference.

## Output Locations

All outputs go to `businesses/aiwithjai/analytics/`:
- `snapshots/x_metrics_*.json` — raw metric snapshots
- `reports/weekly_report_*.md` — full markdown report
- `content/queues/content_queue_*.md` — content queue prompts
- `content-systems/latest-hook-performance-intelligence.json` — hook intelligence JSON
- `/Users/Shared/clawd/newsletter/brands/ai.withjai/content/06-analytics/hook-performance.json` — shared registry
