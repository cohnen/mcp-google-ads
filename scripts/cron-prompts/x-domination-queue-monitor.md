SOCIAL QUEUE MONITOR — Daily 12:00 UTC

Check ALL posting queues (X + LinkedIn) in one report. This cron NEVER generates content — it only monitors and alerts.

## Step 1: Run Unified Monitor
```bash
cd /Users/clawdbot/clawd/businesses/aiwithjai/smm-automation && node monitor-all-queues.mjs --alert
```

## Step 2: Report Status
Post ONE message with all platforms:

- Per-platform: queue depth (scheduled/posted/failed/killed), queue end date, alert level
- If ANY queue is WARN or CRITICAL: mention <@826516320904151040> with the details
- Alert level is the worst across all queues

## CRITICAL RULES
- NEVER generate or enqueue content automatically
- NEVER run generate-threads.mjs or any auto-generation script
- NEVER edit the queue database directly
- If queues are low, simply alert. Human handles content creation.
- If ALL queues are healthy, archive the session after reporting:
```bash
kimaki session archive --session $KIMAKI_SESSION_ID
```

## Success Criteria
- All queues checked in ONE message
- <@826516320904151040> mentioned if ANY queue is running low
- Session either archived (all healthy) or alert posted (needs attention)
