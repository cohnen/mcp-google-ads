#!/bin/bash
# Fetch OpenClaw documentation

BASE_URL="https://docs.openclaw.ai"

# Fetch index once and cache it
CACHE_FILE="/tmp/openclaw_docs_index.txt"

if [ ! -f "$CACHE_FILE" ] || [ $# -eq 1 ]; then
    curl -s "$BASE_URL/llms.txt" > "$CACHE_FILE"
fi

if [ -z "$1" ]; then
    echo "Usage: $0 <doc-name>"
    echo ""
    echo "Available docs (from llms.txt):"
    grep -oP '\[.*?\]\(https://docs\.openclaw\.ai/[^)]+\)' "$CACHE_FILE" | sed 's/.*\[\(.*\)\](\(.*\))/\1 | \2/' | head -50
    echo ""
    echo "Run with a doc name to see more options"
    exit 1
fi

# Search for the doc in the index
QUERY="$1"
grep -i "$QUERY" "$CACHE_FILE" | head -20
