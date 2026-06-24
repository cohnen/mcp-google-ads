#!/bin/bash
# Session Startup Memory Retrieval
# Runs at session startup to find and inject relevant memories

set -euo pipefail

WORKSPACE="/Users/clawdbot/clawd"
cd "$WORKSPACE"

# Activate virtual environment and run retrieval
source vector_memory/venv/bin/activate

# Run auto-retrieve with current context
# This will be called during session initialization
python3 vector_memory/auto_retrieve.py --context-file "memory/$(date +%Y-%m-%d).md"

echo "Session startup memory retrieved" >&2
