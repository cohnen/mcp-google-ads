# OpenClaw Break-Glass Recovery SOP
*When Clawver breaks, follow these steps in order.*

---

## SYMPTOM CHECK
First, determine what's broken:

### 1. Gateway won't start
```bash
# Check if gateway is running
openclaw status

# If it's down, try start
openclaw gateway start

# If that fails, check logs
tail -50 ~/.openclaw/logs/gateway.err.log
tail -50 ~/.openclaw/logs/gateway.out.log
```

### 2. Gateway is UP but no agents respond
```bash
# Check gateway health
curl http://127.0.0.1:18789

# List running sessions
openclaw sessions list

# If sessions list is empty or shows errors, gateway is broken
```

### 3. Watchdog v2 spamming alerts
```bash
# Check watchdog audit log
tail -100 ~/.openclaw/logs/watchdog-v2-audit.log

# Check watchdog stdout/stderr
tail -50 ~/.openclaw/logs/watchdog-v2.out.log
tail -50 ~/.openclaw/logs/watchdog-v2.err.log
```

---

## RECOVERY STEPS (IN ORDER)

### STEP 1: Quick Gateway Restart
```bash
# Stop and restart gateway
openclaw gateway stop
sleep 3
openclaw gateway start
sleep 5

# Verify health
curl http://127.0.0.1:18789
```

**If this fixes it:** Done. Note what happened in `memory/$(date +%Y-%m-%d).md`

**If this doesn't work:** Go to STEP 2.

---

### STEP 2: Restore Config from Git
```bash
cd ~/.openclaw

# If git is not initialized, this won't work — skip to STEP 3
if [ ! -d .git ]; then
    echo "No git repo - skip to STEP 3"
    exit 1
fi

# Create backup of current broken config
cp openclaw.json openclaw.json.broken-$(date +%s)

# Restore from last known good
git checkout HEAD -- openclaw.json

# If HEAD is also broken, try HEAD~1
git checkout HEAD~1 -- openclaw.json

# Restart gateway
openclaw gateway restart
sleep 5

# Verify health
curl http://127.0.0.1:18789
```

**If this fixes it:**
- Check if `cron/jobs.json` also needs restoration
- Document the recovery in `memory/$(date +%Y-%m-%d).md`

**If this doesn't work:** Go to STEP 3.

---

### STEP 3: Manual Config Repair via OpenCode
```bash
# You already have an OpenCode session open
# Navigate to OpenClaw config directory:
cd ~/.openclaw

# Use OpenCode to diagnose:
opencode run "Diagnose why OpenClaw gateway is not starting. Check:
1. openclaw.json structure and fields
2. Missing required bindings
3. Syntax errors
4. Circular dependencies

Read the full openclaw.json file and report what's wrong."

# After diagnosis, use OpenCode to fix it:
opencode run "Fix the issues identified. Use git log config/ to see recent changes and revert if needed."
```

**After manual fix:**
```bash
# Restart gateway
openclaw gateway restart

# If it starts, commit the fix:
cd ~/.openclaw
git add openclaw.json
git commit -m "Manual recovery: fix gateway config $(date)"

# Verify gateway health
curl http://127.0.0.1:18789
```

**If this doesn't work:** Go to STEP 4.

---

### STEP 4: Last Resort — Full Reinstall
```bash
# BACKUP EVERYTHING FIRST
cd ~/.openclaw
tar -czf openclaw-backup-$(date +%s).tar.gz openclaw.json config/ cron/ logs/ state/

# Then:
openclaw gateway install

# This will prompt to restore from backup
# Use the backup you just created
```

---

## WATCHDOG v2 SPECIFIC RECOVERY

If watchdog v2 is the problem:

```bash
# Disable watchdog first
launchctl unload ~/Library/LaunchAgents/ai.openclaw.gateway-watchdog.plist

# Check what's wrong
tail -100 ~/.openclaw/logs/watchdog-v2-audit.log

# Common watchdog issues:
# 1. OpenCode binary moved/deleted → update OPENCODE_BIN in script
# 2. Invalid flags in opencode run → fix script
# 3. Infinite loop → check script logic

# To fix watchdog script (using your OpenCode session):
opencode run "Fix the watchdog-v2.sh script at ~/.openclaw/scripts/watchdog-v2.sh
Common issues:
- Invalid opencode flags (it doesn't support -a or -s)
- Wrong paths
- Missing functions"

# After fix, re-enable:
launchctl load ~/Library/LaunchAgents/ai.openclaw.gateway-watchdog.plist
```

---

## POST-RECOVERY CHECKLIST

After ANY recovery, verify:

- [ ] Gateway responds to `curl http://127.0.0.1:18789`
- [ ] `openclaw status` shows agents as online
- [ ] At least one agent responds to a test message
- [ ] No errors in `~/.openclaw/logs/gateway.err.log`
- [ ] Watchdog v2 audit log shows "all healthy" cycles

---

## HOW TO CHECK IF I (CLAWVER) AM BROKEN

**I am broken if:**
- I don't respond to messages within 60 seconds
- All responses are errors or stuck in loops
- `openclaw sessions list` shows my session with `abortedLastRun: true`
- I repeatedly say the same thing without making progress

**Quick test to verify I'm broken:**
```bash
# Send a test message via sessions_send
openclaw sessions send main "Are you working?"

# If no response in 60s, I'm broken
```

---

## WHEN TO CONTACT ARKIE

If ALL these are true:
1. You've tried all recovery steps above
2. Gateway still won't start
3. OpenCode can't diagnose the issue
4. You have backups ready

Then:
```bash
# Contact Archie via the config-management Discord thread
# Mention what you tried and what the current error is
```

---

*Last updated: 2026-03-08 during fire drill*
