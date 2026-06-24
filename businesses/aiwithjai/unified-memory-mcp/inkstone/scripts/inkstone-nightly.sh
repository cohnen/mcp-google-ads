#!/usr/bin/env bash
# Inkstone Nightly Pipeline — thin wrapper around the Node.js orchestrator.
# The orchestrator saves state per-step, resumes on restart, and isolates step crashes.
# Usage:
#   bash inkstone-nightly.sh           # fresh run
#   bash inkstone-nightly.sh --resume  # resume from last state

set -uo pipefail

INKSTONE_ROOT="/Users/clawdbot/clawd/businesses/aiwithjai/unified-memory-mcp/inkstone"
NODE="/opt/homebrew/bin/node"
BUSINESS_ROOT="/Users/clawdbot/clawd/businesses"

export INKSTONE_DB="${INKSTONE_DB:-/Users/clawdbot/.inkstone/inkstone-full.db}"
export INKSTONE_WIKI="${INKSTONE_WIKI:-/Users/clawdbot/clawd/wiki}"

LOGDIR="$INKSTONE_ROOT/logs"
mkdir -p "$LOGDIR"
RUNLOG="$LOGDIR/inkstone-nightly_$(date +%F).log"

cd "$INKSTONE_ROOT" || { echo "FATAL: cannot cd to $INKSTONE_ROOT"; exit 1; }

exec > >(tee "$RUNLOG") 2>&1

echo "[$(date +%FT%T%z)] Starting nightly pipeline (logs: $RUNLOG)"
"$NODE" dist/index.js nightly --root="$BUSINESS_ROOT" "$@"
echo "[$(date +%FT%T%z)] Nightly script wrapper done"
