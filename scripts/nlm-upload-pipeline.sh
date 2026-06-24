#!/usr/bin/env bash
set -euo pipefail

NLM=${NLM:-/Users/clawdbot/.local/bin/nlm}
CLEANER="/Users/clawdbot/clawd/scripts/clean-session-for-nlm.mjs"
SOURCES_DIR="/Users/clawdbot/clawd/memory/nlm-sources"
SESSIONS_DIR="${1:-/tmp/nlm-sessions-raw}"

DRY_RUN=false
NOTEBOOK_ID=""
TAG_FILTER=""

while [[ $# -gt 0 ]]; do
  case $1 in
    --notebook) NOTEBOOK_ID="$2"; shift 2 ;;
    --tag) TAG_FILTER="$2"; shift 2 ;;
    --dry-run) DRY_RUN=true; shift ;;
    --help|-h)
      echo "Usage: nlm-upload-pipeline.sh [OPTIONS]"
      echo ""
      echo "Reads kimaki sessions, cleans them, uploads to NLM notebook."
      echo ""
      echo "Options:"
      echo "  --notebook ID   Target NLM notebook ID (required for upload)"
      echo "  --tag TAG       Only upload sessions matching this tag"
      echo "  --dry-run       Clean only, don't upload"
      echo "  --help          Show this help"
      exit 0 ;;
    *) shift ;;
  esac
done

mkdir -p "$SOURCES_DIR" "$SESSIONS_DIR"

echo "=== NLM Session Upload Pipeline ==="
echo ""

if [ -z "$(ls -A "$SOURCES_DIR" 2>/dev/null)" ]; then
  echo "No cleaned sources found. Run clean-session-for-nlm.mjs first."
  echo "Example:"
  echo "  kimaki session read <session_id> > /tmp/session.md"
  echo "  node $CLEANER /tmp/session.md"
  exit 1
fi

UPLOAD_COUNT=0
SKIP_COUNT=0

for file in "$SOURCES_DIR"/*.md; do
  [ -f "$file" ] || continue

  filename=$(basename "$file")

  if [ -n "$TAG_FILTER" ]; then
    if ! grep -q "tags:.*\[$TAG_FILTER" "$file" 2>/dev/null && ! grep -q "$TAG_FILTER" "$file" 2>/dev/null; then
      SKIP_COUNT=$((SKIP_COUNT + 1))
      continue
    fi
  fi

  title=$(grep '^title:' "$file" | head -1 | sed 's/title: *"//;s/"$//')
  date=$(grep '^date:' "$file" | head -1 | sed 's/date: *//')
  content=$(cat "$file")

  if [ "$DRY_RUN" = true ]; then
    echo "  [DRY RUN] Would upload: $filename ($title, $date)"
    UPLOAD_COUNT=$((UPLOAD_COUNT + 1))
    continue
  fi

  if [ -z "$NOTEBOOK_ID" ]; then
    echo "  [NO NOTEBOOK] $filename — use --notebook <id> to upload"
    SKIP_COUNT=$((SKIP_COUNT + 1))
    continue
  fi

  echo "  Uploading: $filename..."

  if echo "$content" | "$NLM" source add "$NOTEBOOK_ID" --text "$(cat "$file")" --title "$title" --wait 2>&1; then
    echo "    OK"
    UPLOAD_COUNT=$((UPLOAD_COUNT + 1))
  else
    echo "    FAILED (will retry next run)"
  fi

  sleep 2
done

echo ""
echo "=== Done: $UPLOAD_COUNT uploaded, $SKIP_COUNT skipped ==="
