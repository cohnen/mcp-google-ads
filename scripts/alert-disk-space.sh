#!/bin/bash
# alert-disk-space.sh - Monitor disk usage before it's too late
set -uo pipefail

WARN_THRESHOLD=${1:-85}
CRIT_THRESHOLD=${2:-90}
ALERT=""

# Local Mac disk
LOCAL_USAGE=$(df -h / | tail -1 | awk '{gsub(/%/, "",$5); print $5}')
LOCAL_AVAIL=$(df -h / | tail -1 | awk '{print $4}')

if [ "$LOCAL_USAGE" -ge "$CRIT_THRESHOLD" ]; then
  ALERT+="🔴 CRITICAL: Mac disk at ${LOCAL_USAGE}% (${LOCAL_AVAIL} free)\n"
  ALERT+=" Action needed NOW - system may become unstable.\n"
  ALERT+=" Top space consumers:\n"
  du -sh ~/Library/Caches ~/Library/Application\ Support ~/.Trash ~/Downloads 2>/dev/null | sort -rh | head -5 | while read -r line; do
    ALERT+=" $line\n"
  done
elif [ "$LOCAL_USAGE" -ge "$WARN_THRESHOLD" ]; then
  ALERT+="⚠️ Mac disk at ${LOCAL_USAGE}% (${LOCAL_AVAIL} free) - approaching limit.\n"
fi

# Homebrew cache
BREW_CACHE_SIZE=$(du -sh "$(brew --cache 2>/dev/null)" 2>/dev/null | awk '{print $1}' || echo "0")
BREW_CACHE_BYTES=$(du -s "$(brew --cache 2>/dev/null)" 2>/dev/null | awk '{print $1}' || echo "0")
if [ "$BREW_CACHE_BYTES" -gt 5000000 ]; then
  ALERT+="💡 Homebrew cache is ${BREW_CACHE_SIZE} - run 'brew cleanup' to reclaim space.\n"
fi

# OpenClaw workspace
WORKSPACE_SIZE=$(du -sh ~/clawd 2>/dev/null | awk '{print $1}')
WORKSPACE_BYTES=$(du -s ~/clawd 2>/dev/null | awk '{print $1}' || echo "0")
if [ "$WORKSPACE_BYTES" -gt 2000000 ]; then
  ALERT+="⚠️ OpenClaw workspace is ${WORKSPACE_SIZE} - check for build artifacts or deps.\n"
fi

if [ -n "$ALERT" ]; then
  echo -e "💾 Disk Space Alert:\n$ALERT"
  exit 1
else
  exit 0
fi
