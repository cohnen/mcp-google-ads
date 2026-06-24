#!/usr/bin/env bash
# Launch a business idea through the CMO pipeline
# Usage: bash scripts/launch-business.sh "Your business idea description"
#
# Optional flags:
#   --url <url>        Existing brand website for voice extraction
#   --market <market>  Target market hint (e.g., "B2B SaaS", "DTC")
#   --tenant <name>    Kanban tenant tag for grouping (default: cmo-pipeline)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

IDEA=""
URL=""
MARKET=""
TENANT="cmo-pipeline"

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --url)
      URL="$2"
      shift 2
      ;;
    --market)
      MARKET="$2"
      shift 2
      ;;
    --tenant)
      TENANT="$2"
      shift 2
      ;;
    -*)
      echo "Unknown flag: $1"
      exit 1
      ;;
    *)
      IDEA="$IDEA $1"
      shift
      ;;
  esac
done

IDEA="$(echo "$IDEA" | xargs)" # trim whitespace

if [ -z "$IDEA" ]; then
  echo "Usage: bash scripts/launch-business.sh \"Your business idea\" [--url <url>] [--market <market>] [--tenant <name>]"
  exit 1
fi

# Build task body
BODY="Business idea: ${IDEA}"
if [ -n "$URL" ]; then
  BODY="${BODY}\nExisting brand URL: ${URL}"
fi
if [ -n "$MARKET" ]; then
  BODY="${BODY}\nTarget market: ${MARKET}"
fi

echo "→ Launching CMO Pipeline..."
echo "  Idea: $IDEA"
echo "  Tenant: $TENANT"
echo ""

# Create the orchestrator task
hermes kanban create "$IDEA" \
  --assignee cmo-orchestrator \
  --skill cmo-pipeline \
  --tenant "$TENANT" \
  --body "$BODY"

echo ""
echo "→ Orchestrator task created. Start the gateway to begin:"
echo "  hermes gateway start"
echo ""
echo "→ Monitor progress:"
echo "  hermes kanban list --tenant $TENANT"
echo "  hermes kanban watch"
echo "  hermes dashboard"
