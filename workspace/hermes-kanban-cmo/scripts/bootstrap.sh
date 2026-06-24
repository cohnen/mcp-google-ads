#!/bin/bin/env bash
# Bootstrap script — sets up Hermes for the CMO kanban pipeline
# Run once: bash scripts/bootstrap.sh

set -euo pipefail

HERMES_HOME="${HERMES_HOME:-$HOME/.hermes}"
SKILLS_DIR="$HERMES_HOME/skills"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "→ Bootstrapping Hermes CMO Kanban Pipeline..."
echo ""

# 1. Copy the cmo-pipeline skill
echo "1. Installing cmo-pipeline skill..."
mkdir -p "$SKILLS_DIR/cmo-pipeline"
cp "$PROJECT_DIR/skills/cmo-pipeline/SKILL.md" "$SKILLS_DIR/cmo-pipeline/SKILL.md"
echo "   ✓ Installed to $SKILLS_DIR/cmo-pipeline/SKILL.md"

# 2. Copy worker SOUL.md files to personality-specific directories
echo ""
echo "2. Setting up worker profile directories..."
for profile in brand-voice research positioning copywriter distributor orchestrator; do
  PROFILE_DIR="$HERMES_HOME/profiles/$profile"
  mkdir -p "$PROFILE_DIR"
  
  SOURCE=""
  case $profile in
    brand-voice) SOURCE="brand-voice-worker.md" ;;
    research) SOURCE="research-worker.md" ;;
    positioning) SOURCE="positioning-worker.md" ;;
    copywriter) SOURCE="copywriter-worker.md" ;;
    distributor) SOURCE="distributor-worker.md" ;;
    orchestrator) SOURCE="orchestrator.md" ;;
  esac
  
  if [ -f "$PROJECT_DIR/profiles/$SOURCE" ]; then
    cp "$PROJECT_DIR/profiles/$SOURCE" "$PROFILE_DIR/SOUL.md"
    echo "   ✓ $profile → $PROFILE_DIR/SOUL.md"
  fi
done

# 3. Initialize kanban board
echo ""
echo "3. Initializing kanban board..."
if [ -f "$HERMES_HOME/kanban.db" ]; then
  echo "   ✓ Board already exists at $HERMES_HOME/kanban.db"
else
  hermes kanban init 2>/dev/null || echo "   ⚠ Run 'hermes kanban init' manually after starting hermes"
  echo "   ✓ Board initialized"
fi

# 4. Reminder about config
echo ""
echo "4. Configuration reminder:"
echo "   Add the personalities from config/01-personalities.yaml to your"
echo "   $HERMES_HOME/config.yaml under the 'personalities:' section."
echo ""
echo "   Merge kanban settings from config/02-kanban-settings.yaml"
echo "   into the 'kanban:' section of your config.yaml."
echo ""
echo "   Commands:"
echo "     hermes config edit"
echo ""
echo "5. Ready to launch!"
echo "   Start the gateway:"
echo "     hermes gateway start"
echo ""
echo "   Launch a business idea:"
echo "     bash scripts/launch-business.sh \"Your business idea here\""
