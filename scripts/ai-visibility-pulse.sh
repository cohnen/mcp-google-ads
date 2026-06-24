#!/bin/bash
# AI Visibility Pulse — Weekly citation audit cron
# Runs every Monday at 10am UTC via crontab
# Usage: ./ai-visibility-pulse.sh [brand] [tenant]
# If no args, reads from pulse config

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
LOG_DIR="/tmp/clawver-results"
mkdir -p "$LOG_DIR"

BRAND="${1:-aiwithjai}"
TENANT="${2:-aiwithjai}"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
LOG_FILE="$LOG_DIR/ai-visibility-pulse-${TIMESTAMP}.log"

echo "=== AI Visibility Pulse: $BRAND ===" | tee "$LOG_FILE"
echo "Started: $(date -u +%Y-%m-%dT%H:%M:%SZ)" | tee -a "$LOG_FILE"
echo "" | tee -a "$LOG_FILE"

cd "$PROJECT_ROOT"

PROMPT="AI VISIBILITY PULSE — ${BRAND}

Run the ai-visibility-audit skill for ${BRAND}.
Use 15 buyer prompts from brand files.
Test across: google-ai, chatgpt, perplexity.
Compare results to previous audit if one exists at businesses/${TENANT}/marketing/seo/ai-visibility-audit.md.

After the audit:
1. Post a delta summary to Discord:
   - Visibility score this week vs last week
   - Prompts gained/lost mentions
   - Top competitor movements
   - Any new citation sources spotted
2. If visibility dropped more than 10% since last audit:
   - Recommend: kanban stamp ai-visibility-sprint --var brand=${BRAND} --var tenant=${TENANT}
   - Flag as NEEDS ATTENTION in the Discord post
3. If visibility improved:
   - Note what changed (new content? new platform presence?)
   - Double down on that approach

Write the updated audit to businesses/${TENANT}/marketing/seo/ai-visibility-audit.md
Do NOT stamp the kanban template yourself — just recommend it to Jai."

if command -v kimaki &>/dev/null; then
    echo "Launching via kimaki send..." | tee -a "$LOG_FILE"
    kimaki send "$PROMPT" --agent build --cwd "$PROJECT_ROOT" --tag "ai-visibility-pulse" --tag "$BRAND" 2>&1 | tee -a "$LOG_FILE"
else
    echo "WARN: kimaki not found. Falling back to opencode." | tee -a "$LOG_FILE"
    echo "$PROMPT" | opencode --non-interactive 2>&1 | tee -a "$LOG_FILE"
fi

echo "" | tee -a "$LOG_FILE"
echo "Completed: $(date -u +%Y-%m-%dT%H:%M:%SZ)" | tee -a "$LOG_FILE"
