#!/bin/bash
# scripts/openclaw-weekly-check.sh
# Pulls the latest feature PRs from openclaw/openclaw merged in the last 7 days
# Outputs to a markdown file for the agent to analyze

OUT_FILE="/Users/clawdbot/clawd/memory/openclaw-features-$(date +%Y-%m-%d).md"
DATE_7_DAYS_AGO=$(date -v-7d +%Y-%m-%d 2>/dev/null || date -d "7 days ago" +%Y-%m-%d)

echo "# OpenClaw Weekly Feature Check - $(date +%Y-%m-%d)" > "$OUT_FILE"
echo "Fetching merged feature PRs from the last 7 days..."

# Fetch PRs merged in the last 7 days containing feat, add, or enhancement
gh pr list \
  --state merged \
  --repo openclaw/openclaw \
  --search "merged:>=$DATE_7_DAYS_AGO label:enhancement OR title:feat OR title:add OR title:new OR title:support" \
  --limit 50 \
  --json number,title,url,mergedAt,author \
  --template '{{range .}}- [PR #{{.number}}]({{.url}}): **{{.title}}** (by {{.author.login}} on {{.mergedAt}}){{"\n"}}{{end}}' >> "$OUT_FILE"

echo "Report generated at $OUT_FILE"
echo "Run this script weekly and have an agent summarize the features to adapt to Kimaki."
