#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/Users/clawdbot/.npm-global/bin:/Users/clawdbot/.bun/bin:$PATH"
cd /Users/clawdbot/clawd
exec python3 scripts/aiwithjai-weekly-analytics.py --days 14 --limit 80
