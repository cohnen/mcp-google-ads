#!/usr/bin/env bash
set -euo pipefail

# Kaizen Newsletter Pipeline
# Usage: kaizen-pipeline.sh [--dry-run] <kaizen-report.md>
# Steps: 1) Generate blog articles  2) Publish to WP  3) Send email digest
# --dry-run: build email but don't send

DRY_RUN=false
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=true
  shift
fi

KAIZEN_REPORT="${1:?Usage: kaizen-pipeline.sh [--dry-run] <kaizen-report.md>}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
RECIPIENT="${KAIZEN_RECIPIENT:-changizin@gmail.com}"
SENDER="${KAIZEN_SENDER:-clawvershipps@gmail.com}"

if [ ! -f "$KAIZEN_REPORT" ]; then
  echo "ERROR: Report not found: $KAIZEN_REPORT"
  exit 1
fi

REPORT_DATE=$(basename "$KAIZEN_REPORT" | grep -o '[0-9]\{4\}-[0-9]\{2\}-[0-9]\{2\}' || echo "$(date +%Y-%m-%d)")
[ -z "$REPORT_DATE" ] && REPORT_DATE=$(date +%Y-%m-%d)

DRAFTS_DIR="/Users/clawdbot/clawd/drafts/blog/kaizen-${REPORT_DATE}"
mkdir -p "$DRAFTS_DIR"

echo "=== KAIZEN PIPELINE ==="
echo "Report: $KAIZEN_REPORT"
echo "Date: $REPORT_DATE"
echo "Drafts dir: $DRAFTS_DIR"
echo ""
echo "IMPORTANT: Before generating articles, the agent MUST:"
echo "  1. Search memory for 'blog publishing standard' to get AEO+Narrative format rules"
echo "  2. Read $SCRIPT_DIR/blog-generation-prompt.md for the FULL publishing format"
echo "  3. Study an existing published article at /Users/Shared/clawd/newsletter/brands/ai.withjai/content/03-production/blog/ for format reference"
echo "  4. Each finding gets TWO posts: AEO structured + Narrative human-readable"
echo ""

# Step 1: Check for blog drafts
echo "[1/3] Checking for blog drafts..."
DRAFT_COUNT=$(find "$DRAFTS_DIR" -name "*.md" -type f 2>/dev/null | wc -l | tr -d ' ')

if [ "$DRAFT_COUNT" -eq 0 ]; then
  echo "No blog drafts found. The agent must generate them first."
  echo ""
  echo "To generate articles, read the kaizen report and create deep-dive"
  echo "blog articles for the top 3-5 findings using the prompt at:"
  echo "  $SCRIPT_DIR/blog-generation-prompt.md"
  exit 1
fi

echo "Found $DRAFT_COUNT draft(s):"
find "$DRAFTS_DIR" -name "*.md" -type f -exec basename {} \;
echo ""

# Step 2: Publish to WordPress
echo "[2/3] Publishing to ai.withjai.com..."
WP_URL="https://ai.withjai.com"
WP_USER="jairod"
WP_PASS="tTLM sKTQ FCcB eEy8 I0zU 3vz6"

PUBLISHED_LOG="$DRAFTS_DIR/.published.json"
echo "[]" > "$PUBLISHED_LOG"

for draft in "$DRAFTS_DIR"/*.md; do
  [ ! -f "$draft" ] && continue
  slug=$(basename "$draft" .md)
  echo "  Publishing: $slug..."

  RESULT=$(node /Users/clawdbot/clawd/scripts/publish-wordpress-draft.js \
    --file "$draft" \
    --url "$WP_URL" \
    --username "$WP_USER" \
    --password "$WP_PASS" \
    --status draft 2>&1 || true)

  if echo "$RESULT" | grep -q "Published"; then
    POST_URL=$(echo "$RESULT" | grep "^URL:" | awk '{print $2}')
    POST_TITLE=$(head -1 "$draft" | sed 's/^# //')
    echo "    -> $POST_URL"

    tmp=$(mktemp)
    jq --arg t "$POST_TITLE" --arg u "$POST_URL" --arg s "$slug" \
      '. += [{"title": $t, "url": $u, "slug": $s}]' \
      "$PUBLISHED_LOG" > "$tmp" && mv "$tmp" "$PUBLISHED_LOG"
  else
    echo "    FAILED: $RESULT"
  fi
done

PUBLISHED_COUNT=$(jq length "$PUBLISHED_LOG")
echo "Published: $PUBLISHED_COUNT article(s)"
echo ""

# Step 3: Build and send email
echo "[3/3] Building email digest..."

EMAIL_HTML="/tmp/kaizen-digest-${REPORT_DATE}.html"
# Generate hook-style subject from report findings
HOOK_SUBJECT=$(grep -m1 "^###.*[0-9]\." "$KAIZEN_REPORT" | sed 's/^### [0-9]*\. //' | head -c 60)
SUBJECT="Weekly Kaizen: ${HOOK_SUBJECT} + more"
PLAIN_BODY="This week in AI agent research: ${HOOK_SUBJECT}, and 9 more findings with deep-dive breakdowns.

Read the full breakdowns: https://ai.withjai.com

Follow @aiwithjai for daily AI systems thinking."

echo "Subject: $SUBJECT"

# Build HTML from template + published articles
node "$SCRIPT_DIR/build-email.js" \
  --report "$KAIZEN_REPORT" \
  --published "$PUBLISHED_LOG" \
  --output "$EMAIL_HTML" 2>&1

if [ ! -f "$EMAIL_HTML" ]; then
  echo "Email generation failed."
  exit 1
fi

echo "Email built: $EMAIL_HTML"
echo ""

export GOG_KEYRING_PASSWORD="${GOG_KEYRING_PASSWORD:-Kestrel}"
export PATH="$HOME/.local/bin:$PATH"

if [ "$DRY_RUN" = true ]; then
  echo "[DRY RUN] Would send email:"
  echo "  From: $SENDER"
  echo "  To: $RECIPIENT"
  echo "  Subject: $SUBJECT"
  echo "  HTML: $EMAIL_HTML"
  echo ""
  echo "To send manually:"
  echo "  gog gmail send --account $SENDER --to $RECIPIENT --subject \"\$SUBJECT\" --body \"\$PLAIN_BODY\" --body-html \"\$(cat $EMAIL_HTML)\" --no-input"
else
  echo "Sending email..."
  HTML_BODY=$(cat "$EMAIL_HTML")
  gog gmail send \
    --account "$SENDER" \
    --to "$RECIPIENT" \
    --subject "$SUBJECT" \
    --body "$PLAIN_BODY" \
    --body-html "$HTML_BODY" \
    --no-input 2>&1

  echo "Email sent to $RECIPIENT"
fi

echo ""
echo "=== PIPELINE COMPLETE ==="
echo "Articles: $PUBLISHED_COUNT published to $WP_URL (draft status)"
echo "Newsletter: $EMAIL_HTML"
echo "Review and publish articles at: $WP_URL/wp-admin/edit.php"
