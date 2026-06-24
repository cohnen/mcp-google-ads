#!/bin/bash
# alert-ssh-failures.sh - Detect failed SSH/login attempts on macOS
set -uo pipefail

HOURS=${1:-1}
THRESHOLD=${2:-3}

# Check SSH (sshd) failed logins via macOS unified log
SSH_FAILURES=$(log show --predicate 'process == "sshd" AND (eventMessage CONTAINS "Failed" OR eventMessage CONTAINS "Invalid user" OR eventMessage CONTAINS "refused")' --last "${HOURS}h" --style compact 2>/dev/null | grep -v "^$" | grep -v "^Filtering" | grep -v "^Timestamp" || true)
SSH_COUNT=$([ -z "$SSH_FAILURES" ] && echo 0 || echo "$SSH_FAILURES" | wc -l | tr -d ' ')

# Check for failed sudo/login attempts
AUTH_FAILURES=$(log show --predicate '(process == "sudo" AND eventMessage CONTAINS "incorrect password") OR (process == "loginwindow" AND eventMessage CONTAINS "Authentication failed") OR (process == "screensaver" AND eventMessage CONTAINS "failed")' --last "${HOURS}h" --style compact 2>/dev/null | grep -v "^$" | grep -v "^Filtering" | grep -v "^Timestamp" || true)
AUTH_COUNT=$([ -z "$AUTH_FAILURES" ] && echo 0 || echo "$AUTH_FAILURES" | wc -l | tr -d ' ')

# Check if SSH remote login is unexpectedly enabled
SSH_ENABLED=$(launchctl list 2>/dev/null | grep -c "com.openssh.sshd" 2>/dev/null || echo "0")
SSH_ENABLED=${SSH_ENABLED:-0}

TOTAL=$((SSH_COUNT + AUTH_COUNT))
ALERT=""

if [ "$SSH_ENABLED" -gt 0 ]; then
  ALERT+="⚠️ SSH remote login (sshd) is ENABLED on this Mac.\n"
fi

if [ "$TOTAL" -gt "$THRESHOLD" ]; then
  ALERT+="🚨 ${TOTAL} failed login attempts in the last ${HOURS}h\n"
  [ "$SSH_COUNT" -gt 0 ] && ALERT+=" - SSH failures: ${SSH_COUNT}\n"
  [ "$AUTH_COUNT" -gt 0 ] && ALERT+=" - Auth failures: ${AUTH_COUNT}\n"
fi

if [ -n "$ALERT" ]; then
  echo -e "$ALERT"
  exit 1
else
  exit 0
fi
