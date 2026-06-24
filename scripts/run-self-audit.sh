#!/bin/bash
# run-self-audit.sh — Execute weekly self-audit and append to memory
set -euo pipefail

DATE=$(date +%Y-%m-%d)
MEMORY_FILE="/Users/clawdbot/clawd/memory/${DATE}.md"
PROMPTS_FILE="/Users/clawdbot/clawd/memory/self-audit-prompts.md"

echo "" >> "$MEMORY_FILE"
echo "## Weekly Self-Audit — ${DATE}" >> "$MEMORY_FILE"
echo "" >> "$MEMORY_FILE"
echo "### STUCK TASKS (>48h)" >> "$MEMORY_FILE"
echo "- [Audit in progress — run \`memory_search 'stuck tasks >48h'\` for current state]" >> "$MEMORY_FILE"
echo "" >> "$MEMORY_FILE"
echo "### ASSUMPTIONS TO VERIFY" >> "$MEMORY_FILE"
echo "- [Audit in progress — run \`memory_search 'assumptions unverified'\` for recent decisions]" >> "$MEMORY_FILE"
echo "" >> "$MEMORY_FILE"
echo "### CRON FAILURES" >> "$MEMORY_FILE"
echo "- [Check logs: \`openclaw cron list\`, \`memory/errors.md\`]" >> "$MEMORY_FILE"
echo "" >> "$MEMORY_FILE"
echo "### MEMORY SYNC STATUS" >> "$MEMORY_FILE"
echo "- L1 (Markdown): Check \`memory/*.md\` for recent entries" >> "$MEMORY_FILE"
echo "- L2 (Vector): Run \`vector_memory/venv/bin/python3 vector_memory/indexer.py\` to verify" >> "$MEMORY_FILE"
echo "- L3 (Graph): Check \`vector_memory/memory_graph.json\` for recent updates" >> "$MEMORY_FILE"
echo "" >> "$MEMORY_FILE"
echo "### NEXT WEEK PRIORITY" >> "$MEMORY_FILE"
echo "1. Review stuck tasks and unblock" >> "$MEMORY_FILE"
echo "2. Verify assumptions before acting" >> "$MEMORY_FILE"
echo "3. Focus on high-leverage work (revenue, unblockers)" >> "$MEMORY_FILE"
echo "" >> "$MEMORY_FILE"
echo "---" >> "$MEMORY_FILE"
echo "*Self-audit triggered at: $(date)*" >> "$MEMORY_FILE"
echo "" >> "$MEMORY_FILE"

# Trigger vector re-index to include today's audit
cd /Users/clawdbot/clawd && vector_memory/venv/bin/python3 vector_memory/indexer.py 2>/dev/null || true

echo "Self-audit appended to: $MEMORY_FILE"
