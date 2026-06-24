#!/usr/bin/env bash
set -euo pipefail

# AI Employee Setup — Full Install
# Usage: ./install.sh <target-dir>
# Example: ./install.sh ~/my-ai-employee

TARGET="${1:-$HOME/ai-employee-setup}"
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "╔══════════════════════════════════════════╗"
echo "║   AI Employee Setup — Blueprint Library  ║"
echo "║   48-Hour Delivery System                ║"
echo "╚══════════════════════════════════════════╝"
echo ""
echo "Installing to: $TARGET"

mkdir -p "$TARGET"/{blueprints,kickoff,deployment,crash-protection,monitoring,scripts,config,memory}

cp "$SRC_DIR/manifest.json" "$TARGET/manifest.json"
cp "$SRC_DIR/README.md" "$TARGET/README.md"
cp "$SRC_DIR/blueprints/"*.json "$TARGET/blueprints/"
cp "$SRC_DIR/kickoff/5-questions.md" "$TARGET/kickoff/5-questions.md"
cp "$SRC_DIR/kickoff/config-sheet.template.md" "$TARGET/kickoff/config-sheet.template.md"
cp "$SRC_DIR/deployment/worker-env.template.json" "$TARGET/config/opencode.json"
cp "$SRC_DIR/deployment/deploy.sh" "$TARGET/scripts/deploy.sh"
cp "$SRC_DIR/crash-protection/fallback-responses.json" "$TARGET/crash-protection/fallback-responses.json"
cp "$SRC_DIR/crash-protection/kill-switch.md" "$TARGET/crash-protection/kill-switch.md"
cp "$SRC_DIR/crash-protection/daily-summary.template.md" "$TARGET/crash-protection/daily-summary.template.md"
cp "$SRC_DIR/monitoring/14-day-checklist.md" "$TARGET/monitoring/14-day-checklist.md"
cp "$SRC_DIR/monitoring/health-check.sh" "$TARGET/scripts/health-check.sh"

chmod +x "$TARGET/scripts/deploy.sh" "$TARGET/scripts/health-check.sh"

cat > "$TARGET/AGENTS.md" <<'EOF'
# AGENTS.md — AI Employee Workspace

Core rules:
- Do real work in the assigned Discord channel.
- Do not fabricate facts, numbers, customers, emails, or results.
- Draft external messages for approval unless explicitly authorized.
- Store durable context in Inkstone memory.
- Keep responses concise and action-oriented.
- End every work session with: completed, pending, blockers, next action.
- Kill switch: set env AGENT_KILL_SWITCH=1 for graceful shutdown.
- Fallback: if errors exceed max_consecutive_errors, serve fallback response and cooldown.

Channel routing (configure after kickoff):
- ai-support → Customer Support Agent
- ai-leads → Lead Qualifier Agent
- ai-research → Research Analyst Agent
- ai-data-entry → Data Entry Agent
EOF

cat > "$TARGET/MEMORY.md" <<'EOF'
# Workspace Memory

This file starts empty. Customer-specific facts go into Inkstone memory after kickoff.
Do not preload private context into customer workspaces.
EOF

echo ""
echo "✅ Installed to: $TARGET"
echo ""
echo "Next steps:"
echo "  1. cd $TARGET"
echo "  2. Review kickoff/5-questions.md — these are your kickoff call questions"
echo "  3. Run the kickoff call and fill out kickoff/config-sheet.template.md"
echo "  4. Deploy a blueprint: ./scripts/deploy.sh <blueprint-name> <client-dir>"
echo "  5. Connect Kimaki: kimaki --gateway"
echo "  6. Verify with: ./scripts/health-check.sh"
