#!/bin/bash
# task-sweep.sh — Session-aware task sweep
# Scans: stalled kimaki sessions, active-tasks.md, stale contacts
# Outputs: structured report for evening briefing agent

TASKS_FILE="/Users/clawdbot/clawd/memory/active-tasks.md"
CONTACTS_DIR="/Users/clawdbot/clawd/memory/contacts"
TODAY=$(date +%Y-%m-%d)
STALE_SESSION_DAYS=3
STALE_CONTACT_DAYS=14

# Discord constants for link building (from current session)
DISCORD_GUILD_ID="1109630805409529916"
DISCORD_CHANNEL_ID="1481845263160049764"

HAS_ISSUES=0

echo "=== TASK SWEEP: $TODAY ==="
echo ""

# --- 1. STALLED SESSIONS (non-cron, not updated in N+ days) ---
echo "--- STALLED SESSIONS (${STALE_SESSION_DAYS}+ days, non-cron) ---"

STALLED=$(kimaki session list --json 2>/dev/null | node -e "
const data = JSON.parse(require('fs').readFileSync('/dev/stdin','utf8'));
const now = new Date();
const threshold = parseFloat(process.env.STALE_SESSION_DAYS || 3);
const results = data
  .map(s => ({
    id: s.id,
    title: s.title,
    threadId: s.threadId,
    updated: s.updated,
    startedBy: s.startedBy,
    ageDays: ((now - new Date(s.updated)) / 86400000)
  }))
  .filter(s => s.ageDays > threshold && s.startedBy !== 'scheduled-cron')
  .sort((a,b) => b.ageDays - a.ageDays);

if (results.length === 0) {
  console.log('  NONE');
} else {
  results.forEach(s => {
    const age = s.ageDays.toFixed(1);
    const tid = s.threadId || 'no-thread';
    const guild = process.env.DISCORD_GUILD_ID || '1109630805409529916';
    const link = tid !== 'no-thread' ? 'https://discord.com/channels/' + guild + '/' + tid : 'no-thread';
    console.log('  [' + age + 'd] ' + s.title);
    console.log('    link: ' + link);
  });
}
" STALE_SESSION_DAYS="$STALE_SESSION_DAYS" DISCORD_GUILD_ID="$DISCORD_GUILD_ID" 2>/dev/null)

echo "$STALLED"
if echo "$STALLED" | grep -q '^\s*\['; then
    HAS_ISSUES=1
fi
echo ""

# --- 2. RECENT SESSIONS SUMMARY (last 24h, non-cron) ---
echo "--- RECENT SESSIONS (last 24h, non-cron) ---"

RECENT=$(kimaki session list --json 2>/dev/null | node -e "
const data = JSON.parse(require('fs').readFileSync('/dev/stdin','utf8'));
const now = new Date();
const results = data
  .map(s => ({
    title: s.title,
    ageDays: ((now - new Date(s.updated)) / 86400000)
  }))
  .filter(s => s.ageDays <= 1 && s.startedBy !== 'scheduled-cron')
  .sort((a,b) => a.ageDays - b.ageDays);

if (results.length === 0) {
  console.log('  NONE');
} else {
  results.forEach(s => {
    console.log('  [' + s.ageDays.toFixed(1) + 'd] ' + s.title);
  });
}
" 2>/dev/null)

echo "$RECENT"
echo ""

# --- 3. ACTIVE-TASKS.md CHECKS ---
echo "--- ACTIVE-TASKS.MD ---"
if [ -f "$TASKS_FILE" ]; then
    LAST_UPDATED=$(head -5 "$TASKS_FILE" | grep -oE '[0-9]{4}-[0-9]{2}-[0-9]{2}' | head -1)
    if [ -n "$LAST_UPDATED" ]; then
        EPOCH_TODAY=$(date -j -f "%Y-%m-%d" "$TODAY" "+%s")
        EPOCH_LAST=$(date -j -f "%Y-%m-%d" "$LAST_UPDATED" "+%s" 2>/dev/null || echo "0")
        if [ "$EPOCH_LAST" != "0" ]; then
            DIFF=$(( (EPOCH_TODAY - EPOCH_LAST) / 86400 ))
            if [ "$DIFF" -gt 5 ]; then
                echo "  WARNING: last updated $LAST_UPDATED ($DIFF days ago)"
                HAS_ISSUES=1
            else
                echo "  OK: last updated $LAST_UPDATED ($DIFF days ago)"
            fi
        fi
    fi

    node -e "
const fs = require('fs');
const lines = fs.readFileSync('$TASKS_FILE', 'utf8').split('\n');
const open = lines.filter(l => /^- \[ \]/.test(l)).length;
const done = lines.filter(l => /^- \[x\]/.test(l)).length;
const blocked = lines.filter(l => /BLOCKED|IN FLIGHT/i.test(l)).length;
console.log('  Open: ' + open + ' | Done: ' + done + ' | In-flight/blocked: ' + blocked);
if (open > 0) {
  console.log('');
  console.log('  Open tasks:');
  lines.filter(l => /^- \[ \]/.test(l)).forEach(l => console.log('    ' + l));
}
"
else
    echo "  FILE NOT FOUND"
fi
echo ""

# --- 4. STALE RELATIONSHIPS ---
echo "--- STALE RELATIONSHIPS (${STALE_CONTACT_DAYS}+ days) ---"
STALE_FOUND=0
if [ -d "$CONTACTS_DIR" ]; then
    for f in "$CONTACTS_DIR"/*.md; do
        [ -f "$f" ] || continue
        LAST=$(grep -i "last_contact\|last touchpoint" "$f" | grep -oE '[0-9]{4}-[0-9]{2}-[0-9]{2}' | head -1)
        if [ -n "$LAST" ]; then
            EPOCH_LAST=$(date -j -f "%Y-%m-%d" "$LAST" "+%s" 2>/dev/null || echo "0")
            if [ "$EPOCH_LAST" != "0" ]; then
                EPOCH_TODAY=$(date -j -f "%Y-%m-%d" "$TODAY" "+%s")
                DIFF=$(( (EPOCH_TODAY - EPOCH_LAST) / 86400 ))
                if [ "$DIFF" -gt "$STALE_CONTACT_DAYS" ]; then
                    NAME=$(basename "$f" .md)
                    echo "  $NAME: last contact $LAST ($DIFF days ago)"
                    STALE_FOUND=1
                    HAS_ISSUES=1
                fi
            fi
        fi
    done
fi
if [ "$STALE_FOUND" -eq 0 ]; then
    echo "  NONE"
fi
echo ""

echo "=== SWEEP COMPLETE ==="
if [ "$HAS_ISSUES" -eq 1 ]; then
    echo "ACTION REQUIRED: Issues found above need attention"
    exit 1
else
    echo "ALL CLEAR"
    exit 0
fi
