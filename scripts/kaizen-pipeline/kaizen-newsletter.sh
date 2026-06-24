#!/usr/bin/env bash
set -euo pipefail

KAIZEN_REPORT="${1:?Usage: kaizen-newsletter.sh <kaizen-report.md>}"
RECIPIENT="${2:-changizin@gmail.com}"
SENDER="${3:-clawvershipps@gmail.com}"
WP_URL="https://ai.withjai.com"
WP_USER="jairod"
WP_PASS="tTLM sKTQ FCcB eEy8 I0zU 3vz6"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
DRAFTS_DIR="/Users/clawdbot/clawd/drafts/blog/kaizen-$(date +%Y-%m-%d)"
PUBLISHED_LOG="/Users/clawdbot/clawd/memory/kaizen-published.json"

mkdir -p "$DRAFTS_DIR"

echo "=== KAIZEN NEWSLETTEER PIPELINE ==="
echo "Report: $KAIZEN_REPORT"
echo "Date: $(date +%Y-%m-%d)"
echo ""

if [ ! -f "$KAIZEN_REPORT" ]; then
  echo "ERROR: Report not found: $KAIZEN_REPORT"
  exit 1
fi

echo "[1/3] Checking for blog drafts in $DRAFTS_DIR..."
DRAFT_COUNT=$(find "$DRAFTS_DIR" -name "*.md" -type f 2>/dev/null | wc -l | tr -d ' ')

if [ "$DRAFT_COUNT" -eq 0 ]; then
  echo "No blog drafts found. Run blog generation first."
  echo "The agent should generate deep-dive articles from the kaizen findings."
  exit 1
fi

echo "Found $DRAFT_COUNT draft(s)."

echo ""
echo "[2/3] Publishing blog articles to ai.withjai.com..."

PUBLISHED_ARTICLES=()

for draft in "$DRAFTS_DIR"/*.md; do
  if [ ! -f "$draft" ]; then continue; fi

  slug=$(basename "$draft" .md)
  echo "  Publishing: $slug..."

  RESULT=$(node /Users/clawdbot/clawd/scripts/publish-wordpress-draft.js \
    --file "$draft" \
    --url "$WP_URL" \
    --username "$WP_USER" \
    --password "$WP_PASS" \
    --status draft 2>&1)

  if echo "$RESULT" | grep -q "Published"; then
    POST_URL=$(echo "$RESULT" | grep "^URL:" | awk '{print $2}')
    POST_TITLE=$(head -1 "$draft" | sed 's/^# //')
    echo "    OK: $POST_URL"
    PUBLISHED_ARTICLES+=("$POST_TITLE|$POST_URL")
  else
    echo "    FAILED: $RESULT"
  fi
done

echo ""
echo "[3/3] Building newsletter digest..."

REPORT_DATE=$(grep -oP '\d{4}-\d{2}-\d{2}' "$KAIZEN_REPORT" | head -1)
[ -z "$REPORT_DATE" ] && REPORT_DATE=$(date +%Y-%m-%d)

NEWSLETTER_FILE="/tmp/kaizen-digest-${REPORT_DATE}.html"

# Extract findings from the report
FINDINGS_SECTION=$(awk '/^## Top [0-9]+ Finding/,/^## /' "$KAIZEN_REPORT" | head -100)

# Build HTML email
cat > "$NEWSLETTER_FILE" << 'HEADER'
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:20px 0;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;">
HEADER

cat >> "$NEWSLETTER_FILE" << HEREDOC
<tr><td style="background:#1a1a2e;padding:30px 40px;">
<h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;">Kaizen Research Digest</h1>
<p style="margin:8px 0 0;color:#a0a0c0;font-size:14px;">${REPORT_DATE}</p>
</td></tr>
<tr><td style="padding:30px 40px;">
<p style="margin:0 0 20px;color:#333;font-size:16px;line-height:1.6;">
Weekly research findings from AI agent infrastructure, automation tooling, and the personal assistant landscape. Each finding links to a deep-dive article on <a href="https://ai.withjai.com" style="color:#4361ee;">ai.withjai.com</a>.
</p>
HEREDOC

# Add each finding with blog link
ARTICLE_IDX=0
while IFS='|' read -r title url; do
  ARTICLE_IDX=$((ARTICLE_IDX + 1))
  cat >> "$NEWSLETTER_FILE" << HEREDOC
<div style="margin:0 0 24px;padding:20px;background:#f8f9fa;border-radius:6px;border-left:4px solid #4361ee;">
<h2 style="margin:0 0 8px;font-size:18px;color:#1a1a2e;">${ARTICLE_IDX}. ${title}</h2>
<p style="margin:0 0 12px;color:#555;font-size:14px;line-height:1.5;">
Read the full deep-dive analysis with implementation details, code examples, and strategic recommendations.
</p>
<a href="${url}" style="display:inline-block;padding:8px 16px;background:#4361ee;color:#ffffff;text-decoration:none;border-radius:4px;font-size:14px;font-weight:600;">Read Deep Dive &rarr;</a>
</div>
HEREDOC
done < <(printf '%s\n' "${PUBLISHED_ARTICLES[@]}" 2>/dev/null)

# Add remaining findings without blog links (just summaries from report)
SUMMARY_COUNT=0
while IFS= read -r line; do
  if [[ "$line" =~ ^###\ ([0-9]+)\.\ (.+)$ ]]; then
    SUMMARY_COUNT=$((SUMMARY_COUNT + 1))
    if [ $SUMMARY_COUNT -le ${#PUBLISHED_ARTICLES[@]} ]; then
      continue
    fi
    finding_title="${BASH_REMATCH[2]}"
    cat >> "$NEWSLETTER_FILE" << HEREDOC
<div style="margin:0 0 16px;padding:16px 20px;background:#ffffff;border:1px solid #e0e0e0;border-radius:6px;">
<h3 style="margin:0 0 4px;font-size:15px;color:#333;">${finding_title}</h3>
<p style="margin:0;color:#888;font-size:13px;">Full article coming soon.</p>
</div>
HEREDOC
  fi
done < "$KAIZEN_REPORT"

# Close email HTML
cat >> "$NEWSLETTER_FILE" << FOOTER
<tr><td style="padding:20px 40px;background:#f8f9fa;border-top:1px solid #e0e0e0;">
<p style="margin:0;color:#888;font-size:12px;line-height:1.5;">
Kaizen Research Digest by <a href="https://ai.withjai.com" style="color:#4361ee;">AI WithJai</a><br>
Research-driven insights on AI agents, automation, and infrastructure.<br>
<a href="https://x.com/aiwithjai" style="color:#4361ee;">@aiwithjai</a>
</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>
FOOTER

echo "Newsletter HTML built: $NEWSLETTER_FILE"
echo ""
echo "=== SUMMARY ==="
echo "Articles published: ${#PUBLISHED_ARTICLES[@]}"
for article in "${PUBLISHED_ARTICLES[@]}"; do
  IFS='|' read -r title url <<< "$article"
  echo "  - $title"
  echo "    $url"
done
echo ""
echo "Newsletter ready at: $NEWSLETTER_FILE"
echo ""

export GOG_KEYRING_PASSWORD="${GOG_KEYRING_PASSWORD:-Kestrel}"
export PATH="$HOME/.local/bin:$PATH"

SUBJECT="Kaizen Research Digest - ${REPORT_DATE}"
PLAIN_BODY="Weekly AI agent research findings. Read the breakdowns at https://ai.withjai.com"

echo "Sending newsletter to $RECIPIENT..."
HTML_BODY=$(cat "$NEWSLETTER_FILE")
gog gmail send \
  --account "$SENDER" \
  --to "$RECIPIENT" \
  --subject "$SUBJECT" \
  --body "$PLAIN_BODY" \
  --body-html "$HTML_BODY" \
  --no-input 2>&1

echo "Newsletter sent to $RECIPIENT"
