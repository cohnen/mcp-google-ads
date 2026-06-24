#!/bin/bash
# Session Memory Flush
# Extracts key learnings from recent session transcripts and writes to memory
# Runs nightly via cron to flush short-term memory to long-term storage

set -euo pipefail

WORKSPACE="/Users/clawdbot/clawd"
SESSION_DIR="$HOME/.openclaw/agents/chief-of-staff/sessions"
MEMORY_DIR="$WORKSPACE/memory"
DATE=$(date +%Y-%m-%d)
MEMORY_FILE="$MEMORY_DIR/$DATE.md"

cd "$WORKSPACE"

# Ensure memory file exists
touch "$MEMORY_FILE"

# Section header
echo "" >> "$MEMORY_FILE"
echo "## Session Memory Flush — $(date +%Y-%m-%d\ %H:%M)" >> "$MEMORY_FILE"
echo "" >> "$MEMORY_FILE"

# Extract recent sessions (last 24 hours)
# Find session files modified in last 24 hours, extract key content
echo "Processing recent sessions..." >&2

find "$SESSION_DIR" -type f -name "*.jsonl" -mtime -1 | while read -r session_file; do
  SESSION_ID=$(basename "$session_file" .jsonl)

  # Extract last 20 messages from session
  # Look for user messages and assistant decisions/learnings
  LAST_MESSAGES=$(tail -n 20 "$session_file" | jq -r 'select(.role == "assistant" or .role == "user") | .content' 2>/dev/null | head -n 10)

  if [ -n "$LAST_MESSAGES" ]; then
    echo "### Session: $SESSION_ID" >> "$MEMORY_FILE"
    echo "" >> "$MEMORY_FILE"
    echo "$LAST_MESSAGES" >> "$MEMORY_FILE"
    echo "" >> "$MEMORY_FILE"
  fi
done

echo "Memory flushed to $MEMORY_FILE" >&2

# Re-index vector DB
cd "$WORKSPACE"
source vector_memory/venv/bin/activate
python3 vector_memory/indexer.py

echo "Vector DB re-indexed" >&2
