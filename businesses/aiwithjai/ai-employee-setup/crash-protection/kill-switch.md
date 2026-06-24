# Kill Switch Protocol

## What It Does

The kill switch immediately stops all agent activity — no more outbound messages, no more data processing, no more API calls. The agent enters a "paused" state and only responds with a holding message until reactivated.

## Activation Methods

### Method 1: Environment Variable (Fastest)
```bash
export AGENT_KILL_SWITCH=1
# Agent will detect this on next health check (within 30 seconds)
# and begin graceful shutdown.
```

### Method 2: API Call
```bash
curl -X POST https://your-agent-url/kill \
  -H "Authorization: Bearer $AGENT_ADMIN_TOKEN"
```

### Method 3: Slack Command
```
/agent-kill [agent-name]
```

### Method 4: Dashboard Button
Click the red "KILL" button on the agent monitoring dashboard.

## What Happens After Kill Switch Activates

1. Agent stops accepting new tasks immediately.
2. Current task completes or times out (whichever comes first).
3. All queued tasks are saved to disk (no data loss).
4. Agent sends a final status message to the escalation channel:
   ```
   ⚠️ [agent-name] KILLED by [who] at [timestamp]
   Status: X tasks completed, Y tasks queued (saved), Z tasks in-progress (timed out)
   Reactivation: Remove AGENT_KILL_SWITCH env var or POST /reactivate
   ```
5. Agent enters "paused" state — only responds to health checks and /reactivate.

## Reactivation

```bash
unset AGENT_KILL_SWITCH
# or
curl -X POST https://your-agent-url/reactivate \
  -H "Authorization: Bearer $AGENT_ADMIN_TOKEN"
```

Agent will:
1. Reload queued tasks from disk.
2. Resume processing from the last checkpoint.
3. Send a "reactivated" status message to the escalation channel.

## Who Can Activate

- The client's designated escalation contact (from kickoff Q5)
- The AI Employee Setup delivery team
- Automated triggers (see below)

## Auto-Kill Triggers

The kill switch activates automatically when:
- Error rate exceeds 50% for 5 consecutive operations
- Agent sends more than 10 unapproved messages in 1 hour
- Monthly API spend exceeds the configured budget cap
- Agent is unresponsive to health checks for 10+ minutes

Auto-kill sends a different message:
```
🚨 [agent-name] AUTO-KILLED at [timestamp]
Reason: [error_rate_exceeded | unapproved_messages | budget_exceeded | health_check_failed]
This was automatic — check logs and reactivate when resolved.
```

## After Kill: Incident Review

1. Check agent logs for the error pattern.
2. Identify root cause (bad data, API change, prompt failure, rate limit).
3. Fix the issue.
4. Test with a single task before full reactivation.
5. Document the incident in the monitoring log.
