#!/usr/bin/env bash
set -euo pipefail

# AI Employee Deployment Script
# Usage: ./deploy.sh <blueprint-name> <target-dir>
# Example: ./deploy.sh support-agent ~/client-workspace

BLUEPRINT="${1:?Usage: deploy.sh <blueprint-name> <target-dir>}"
TARGET="${2:?Usage: deploy.sh <blueprint-name> <target-dir>}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

BLUEPRINT_FILE="$ROOT_DIR/blueprints/${BLUEPRINT}.json"
if [[ ! -f "$BLUEPRINT_FILE" ]]; then
  echo "ERROR: Blueprint not found: $BLUEPRINT_FILE"
  echo "Available blueprints:"
  ls "$ROOT_DIR/blueprints/"*.json | xargs -I{} basename {} .json
  exit 1
fi

echo "Deploying AI Employee: $BLUEPRINT"
echo "Target: $TARGET"

mkdir -p "$TARGET"/{agents,config,crash-protection,monitoring,memory,scripts}

cp "$BLUEPRINT_FILE" "$TARGET/agents/${BLUEPRINT}.json"
cp "$ROOT_DIR/deployment/worker-env.template.json" "$TARGET/config/opencode.json"
cp "$ROOT_DIR/crash-protection/fallback-responses.json" "$TARGET/crash-protection/fallback-responses.json"
cp "$ROOT_DIR/crash-protection/kill-switch.md" "$TARGET/crash-protection/kill-switch.md"
cp "$ROOT_DIR/crash-protection/daily-summary.template.md" "$TARGET/crash-protection/daily-summary.template.md"
cp "$ROOT_DIR/monitoring/14-day-checklist.md" "$TARGET/monitoring/14-day-checklist.md"
cp "$ROOT_DIR/monitoring/health-check.sh" "$TARGET/scripts/health-check.sh"
chmod +x "$TARGET/scripts/health-check.sh"

cat > "$TARGET/AGENTS.md" <<EOF
# AGENTS.md — AI Employee: $BLUEPRINT

Core rules:
- Do real work in the assigned Discord channel.
- Do not fabricate facts, numbers, customers, emails, or results.
- Draft external messages for approval unless explicitly authorized.
- Store durable context in Inkstone memory.
- Keep responses concise and action-oriented.
- End every work session with: completed, pending, blockers, next action.
- Kill switch: set env AGENT_KILL_SWITCH=1 to trigger graceful shutdown.
- Fallback: if errors exceed max_consecutive_errors, serve fallback response and cooldown.
EOF

cat > "$TARGET/MEMORY.md" <<EOF
# Workspace Memory — $BLUEPRINT

This file starts empty. Customer-specific facts go into Inkstone memory after kickoff.
Do not preload private context.
EOF

cat > "$TARGET/README.md" <<EOF
# AI Employee: $BLUEPRINT

Deployed: $(date -u +%Y-%m-%dT%H:%M:%SZ)

## Quick Start
\`\`\`bash
cd $TARGET
kimaki --gateway
\`\`\`

## Monitoring
\`\`\`bash
./scripts/health-check.sh
\`\`\`

## Kill Switch
See crash-protection/kill-switch.md
EOF

echo ""
echo "Deployed $BLUEPRINT to $TARGET"
echo "Next steps:"
echo "  1. Fill out kickoff/config-sheet.template.md with the client"
echo "  2. Set env vars from config sheet in .env"
echo "  3. cd $TARGET && kimaki --gateway"
echo "  4. Run ./scripts/health-check.sh to verify"
