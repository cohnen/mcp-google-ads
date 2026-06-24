#!/bin/bash
# run-pipeline.sh — Full Natureshares Tri-Format Content Engine
# Runs all 3 steps: validate → generate → publish
#
# Usage:
#   ./scripts/run-pipeline.sh                          # Full run (validated keywords)
#   ./scripts/run-pipeline.sh --pilot                  # Pilot: priority-1 only, publish as drafts
#   ./scripts/run-pipeline.sh --slug carbon-offset-software-engineer
#   SKIP_VALIDATE=1 ./scripts/run-pipeline.sh          # Skip validation (use existing validated.json)

set -e

# Load env
source ~/.openclaw/.env 2>/dev/null || true

BASE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SCRIPTS="$BASE_DIR/scripts"

SLUG_ARG=""
PILOT=false
SKIP_VALIDATE="${SKIP_VALIDATE:-0}"
WP_STATUS="publish"

# Parse args
while [[ $# -gt 0 ]]; do
  case $1 in
    --slug)    SLUG_ARG="--slug $2"; shift 2 ;;
    --pilot)   PILOT=true; WP_STATUS="draft"; shift ;;
    --draft)   WP_STATUS="draft"; shift ;;
    *)         shift ;;
  esac
done

echo ""
echo "🌿 Natureshares Tri-Format Content Engine"
echo "========================================="
echo "Mode: $([ "$PILOT" = true ] && echo 'PILOT (priority-1, drafts)' || echo 'FULL RUN')"
echo "WP Status: $WP_STATUS"
echo ""

# ── Step 1: Validate keywords ─────────────────────────────────────────────────
if [ "$SKIP_VALIDATE" = "0" ]; then
  echo "📍 Step 1: Keyword Validation"
  VALIDATE_ARGS="$SLUG_ARG"
  [ "$PILOT" = true ] && VALIDATE_ARGS="--priority 1"
  node "$SCRIPTS/1-validate-keywords.js" $VALIDATE_ARGS
  echo ""
else
  echo "📍 Step 1: Skipping validation (using existing validated.json)"
  echo ""
fi

# ── Step 2: Generate content ──────────────────────────────────────────────────
echo "📍 Step 2: Content Generation (3 formats per keyword)"
GENERATE_ARGS="$SLUG_ARG"
[ "$PILOT" = true ] && GENERATE_ARGS="--limit 5"
node "$SCRIPTS/2-generate-content.js" $GENERATE_ARGS
echo ""

# ── Step 3: Publish to WordPress ──────────────────────────────────────────────
echo "📍 Step 3: WordPress Publishing"
PUBLISH_ARGS="$SLUG_ARG --status $WP_STATUS"
node "$SCRIPTS/3-publish-wp.js" $PUBLISH_ARGS
echo ""

echo "🎉 Pipeline complete!"
echo "📊 View log: $BASE_DIR/published/log.json"
