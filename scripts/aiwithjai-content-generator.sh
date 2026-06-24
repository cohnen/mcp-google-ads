#!/bin/bash
# AIwithJai Content Generator - Phase 1: Generate Ideas
# Run via cron: 9 AM, 1 PM, 5 PM
# This script generates 5 post ideas and waits for user selection

STATE_FILE="/Users/clawdbot/clawd/shared-brain/aiwithjai-approval-state.json"
INTEL_FILE="/Users/clawdbot/clawd/shared-brain/intel-feed.json"
BANGER_VAULT="/Users/clawdbot/clawd/shared-brain/banger-vault.json"

echo "=== AIwithJai Content Generator ==="
echo "Phase 1: Generating 5 post ideas..."

# Read current signals from intel-feed
if [ -f "$INTEL_FILE" ]; then
    SIGNALS=$(cat "$INTEL_FILE" | python3 -c "
import json, sys
data = json.load(sys.stdin)
signals = data.get('entries', [{}])[0].get('signals', [])
for s in signals[:5]:
    print(f\"- {s.get('headline', 'N/A')}: {s.get('detail', 'N/A')}\")
" 2>/dev/null)
    echo "Today's signals:"
    echo "$SIGNALS"
else
    echo "No intel-feed.json found"
fi

# Check for recycled ideas from banger-vault
if [ -f "$BANGER_VAULT" ]; then
    echo ""
    echo "Checking for recyclable high-performers..."
    # Get top tweets by engagement (if metrics available)
    RECYCLED=$(cat "$BANGER_VAULT" | python3 -c "
import json, sys
data = json.load(sys.stdin)
tweets = data.get('tweets', [])
# Sort by engagement if metrics exist
for t in tweets[:3]:
    print(f\"- {t.get('hook', 'N/A')}\")
" 2>/dev/null)
    echo "$RECYCLED"
fi

echo ""
echo "Ideas would be generated here with hook-generator skill"
echo "Then sent to Discord with buttons 1-5 for user to pick"
echo ""
echo "State file: $STATE_FILE"

# This is Phase 1 - just generates ideas
# Phase 2 (hook generation) happens after user picks an idea
# Phase 3 (full post) happens after user picks a hook
# Phase 4 (post to X) happens after user approves
