#!/bin/bash
# OpenClaw Self-Recovery Agent
# Runs health checks and auto-fixes common issues
# Schedule: Every 15 minutes via cron

set -e

LOG_FILE="/Users/clawdbot/clawd/memory/auto-recovery-log.md"
DATE=$(date "+%Y-%m-%d %H:%M")
TIMESTAMP=$(date "+%Y-%m-%dT%H:%M:%S")

log() {
    echo "[$DATE] $1"
}

log "=== Self-Recovery Check Started ==="

ISSUES=()
FIXES=()
ESCALATE=()

# 1. Gateway Health
log "Checking gateway..."
if curl -s --max-time 5 http://127.0.0.1:18789/health > /dev/null 2>&1; then
    log "Gateway: OK"
else
    log "Gateway: DOWN - attempting restart"
    launchctl stop ai.openclaw.gateway 2>/dev/null || true
    sleep 3
    launchctl start ai.openclaw.gateway 2>/dev/null || true
    sleep 5
    if curl -s --max-time 10 http://127.0.0.1:18789/health > /dev/null 2>&1; then
        FIXES+=("Gateway restarted successfully")
        log "Gateway: Restarted OK"
    else
        ISSUES+=("Gateway failed to restart")
        ESCALATE+=("Gateway down, restart failed")
        log "Gateway: FAILED TO RESTART"
    fi
fi

# 2. Check for stuck sessions (active but no recent activity)
log "Checking stuck sessions..."
STUCK_SESSIONS=$(ps aux | grep -E "openclaw.*session" | grep -v grep | wc -l || echo "0")
if [ "$STUCK_SESSIONS" -gt 20 ]; then
    log "Warning: High session count: $STUCK_SESSIONS"
    # This is informational, not an auto-fix
fi

# 3. Memory sync check
log "Checking memory sync..."
if [ -f "/Users/clawdbot/clawd/vector_memory/venv/bin/python3" ]; then
    MEMORY_OUTPUT=$(cd /Users/clawdbot/clawd && /Users/clawdbot/clawd/vector_memory/venv/bin/python3 vector_memory/auto_retrieve.py --status 2>&1)
    if echo "$MEMORY_OUTPUT" | grep -qi "error\|fail"; then
        log "Memory sync issues detected, re-indexing..."
        cd /Users/clawdbot/clawd && /Users/clawdbot/.bun/bin/qmd embed /Users/clawdbot/clawd --silent 2>/dev/null || true
        FIXES+=("Memory re-indexed")
        log "Memory: Re-indexed"
    else
        log "Memory: OK"
    fi
else
    log "Memory: venv not found"
fi

# 4. Config git check (has config changed recently?)
log "Checking config integrity..."
cd /Users/clawdbot/clawd
if git diff --quiet config/ 2>/dev/null; then
    log "Config: OK (no uncommitted changes)"
else
    log "Config: WARNING - uncommitted changes detected"
    # Don't auto-fix config, escalate
    ESCALATE+=("Config has uncommitted changes - review needed")
fi

# 5. Log rotation (keep each log under 50MB)
log "Checking logs..."
if [ -f "/tmp/openclaw/openclaw-$(date -v-1d +%Y-%m-%d).log" ]; then
    LOG_SIZE=$(stat -f%z "/tmp/openclaw/openclaw-$(date -v-1d +%Y-%m-%d).log" 2>/dev/null || echo "0")
    if [ "$LOG_SIZE" -gt 50000000 ]; then
        truncate -s 10M "/tmp/openclaw/openclaw-$(date -v-1d +%Y-%m-%d).log" 2>/dev/null || true
        FIXES+=("Rotated yesterday's log file")
    fi
fi

# 6. Disk space check (use available MB, not %)
log "Checking disk space..."
AVAIL_MB=$(df -m . | tail -1 | awk '{print $4}')
if [ "$AVAIL_MB" -lt 500 ]; then
    ISSUES+=("Disk at ${AVAIL_MB}MB free")
    ESCALATE+=("Disk space critical: ${AVAIL_MB}MB free")
    log "Disk: CRITICAL at ${AVAIL_MB}MB free"
else
    log "Disk: OK at ${AVAIL_MB}MB free"
fi

# Summary
log "=== Self-Recovery Check Complete ==="

# Write to log file
{
    echo "## $DATE"
    echo ""
    if [ ${#ISSUES[@]} -eq 0 ] && [ ${#FIXES[@]} -eq 0 ]; then
        echo "*Status: HEALTHY*"
    elif [ ${#ESCALATE[@]} -gt 0 ]; then
        echo "*Status: CRITICAL*"
    else
        echo "*Status: WARNING*"
    fi
    echo ""
    if [ ${#ISSUES[@]} -gt 0 ]; then
        echo "**Issues:**"
        for issue in "${ISSUES[@]}"; do
        echo "- $issue"
        done
        echo ""
    fi
    if [ ${#FIXES[@]} -gt 0 ]; then
        echo "**Fixes Applied:**"
        for fix in "${FIXES[@]}"; do
        echo "- $fix"
        done
        echo ""
    fi
    if [ ${#ESCALATE[@]} -gt 0 ]; then
        echo "**Escalation Needed:**"
        for item in "${ESCALATE[@]}"; do
        echo "- $item"
        done
        echo ""
    fi
    echo "---"
    echo ""
} >> "$LOG_FILE"

# Keep log file manageable (last 100 entries)
tail -200 "$LOG_FILE" > /tmp/recovery-log-temp && mv /tmp/recovery-log-temp "$LOG_FILE"

# If escalation needed, send alert (via Discord webhook or message)
if [ ${#ESCALATE[@]} -gt 0 ]; then
    ESCAPE_MSG=$(IFS='; ' ; echo "${ESCALATE[*]}")
    log "ESCALATION: $ESCAPE_MSG"
    # Could add: send Discord/WhatsApp alert here
fi

# Exit codes: 0=healthy, 1=warning, 2=critical
if [ ${#ESCALATE[@]} -gt 0 ]; then
    exit 2
elif [ ${#ISSUES[@]} -gt 0 ]; then
    exit 1
fi
exit 0
