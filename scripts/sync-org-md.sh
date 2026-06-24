#!/bin/bash
# sync-org-md.sh — Propagate the canonical ORG.md to all agent workspaces
#
# Usage: ./scripts/sync-org-md.sh [--dry-run]
#
# The canonical ORG.md lives at /Users/clawdbot/clawd/ORG.md
# Each sandboxed agent gets a local copy in their workspace.
# Run this after updating the canonical ORG.md.

CANONICAL="/Users/clawdbot/clawd/ORG.md"
DRY_RUN=false

if [[ "$1" == "--dry-run" ]]; then
    DRY_RUN=true
    echo "🔍 DRY RUN — no files will be written"
    echo ""
fi

# All agent workspaces that need a local ORG.md copy
WORKSPACES=(
    # Clawd workspace agents
    "/Users/clawdbot/clawd/workspace/buzz-smm"
    "/Users/clawdbot/clawd/workspace/echo-writer"
    "/Users/clawdbot/clawd/workspace/madamgroovy"
    "/Users/clawdbot/clawd/workspace/muse-smm"
    "/Users/clawdbot/clawd/workspace/teyoapa"
    # Clawd sub-agents
    "/Users/clawdbot/clawd/agents/chief-of-staff/madamgroovy"
    # Clawd content/config
    "/Users/clawdbot/clawd/content/enchantents-storm-script-a"
    "/Users/clawdbot/clawd/config"
    # Nomadixgear
    "/Users/Shared/nomadixgear"
    "/Users/Shared/nomadixgear/agents/bookkeeping-agent"
    "/Users/Shared/nomadixgear/agents/manufacturing-po"
    "/Users/Shared/nomadixgear/agents/nomadixgear-whatsapp-bridge"
    "/Users/Shared/nomadixgear/agents/ops-agent"
    "/Users/Shared/nomadixgear/agents/research-agent"
    "/Users/Shared/nomadixgear/agents/sales-agent"
    # Newsletter
    "/Users/Shared/clawd/newsletter"
    "/Users/Shared/clawd/newsletter/scripts/automation/notebooklm-extension"
)

UPDATED=0
SKIPPED=0
FAILED=0

for ws in "${WORKSPACES[@]}"; do
    TARGET="$ws/ORG.md"
    
    if [[ ! -d "$ws" ]]; then
        echo "⚠️  SKIP (workspace gone): $ws"
        ((SKIPPED++))
        continue
    fi
    
    if [[ -f "$TARGET" ]] && diff -q "$CANONICAL" "$TARGET" &>/dev/null; then
        ((SKIPPED++))
        continue
    fi
    
    if $DRY_RUN; then
        echo "📝 Would update: $TARGET"
        ((UPDATED++))
    else
        if cp "$CANONICAL" "$TARGET" 2>/dev/null; then
            ((UPDATED++))
        else
            echo "❌ FAILED: $TARGET"
            ((FAILED++))
        fi
    fi
done

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Canonical: $CANONICAL"
echo "Updated: $UPDATED | Skipped (unchanged): $SKIPPED | Failed: $FAILED"
echo "Total workspaces: ${#WORKSPACES[@]}"

# Also check for any AGENTS.md files that still reference the old-style path
echo ""
echo "Checking AGENTS.md references..."
OLD_REFS=$(grep -rl "Before touching any shared folder, read.*ORG.md" \
    /Users/clawdbot/clawd/workspace/*/AGENTS.md \
    /Users/Shared/nomadixgear/agents/*/AGENTS.md \
    /Users/Shared/nomadixgear/AGENTS.md \
    /Users/Shared/clawd/newsletter/AGENTS.md \
    /Users/clawdbot/clawd/agents/*/AGENTS.md \
    /Users/clawdbot/clawd/agents/chief-of-staff/*/AGENTS.md \
    /Users/clawdbot/clawd/content/*/AGENTS.md \
    /Users/clawdbot/clawd/config/AGENTS.md \
    2>/dev/null | wc -l | tr -d ' ')

if [[ "$OLD_REFS" -gt 0 ]]; then
    echo "⚠️  $OLD_REFS AGENTS.md files still have old-style ORG.md references (pointing to canonical path instead of local copy)"
else
    echo "✅ All AGENTS.md references point to local ORG.md copy"
fi
