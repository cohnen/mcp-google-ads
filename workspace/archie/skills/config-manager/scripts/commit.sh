#!/bin/bash
# Config Manager - Git Commit Changes

cd /Users/clawdbot/.openclaw || exit 1

if [ -z "$1" ]; then
    echo "Usage: $0 <commit-message>"
    echo "Example: $0 'Update Rai model to big-pickle'"
    exit 1
fi

MSG="$1"

git add openclaw.json
git commit -m "$MSG"

echo "Changes committed. Push with: git push"
