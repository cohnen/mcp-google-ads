#!/bin/bash
# scripts/backup-to-github.sh — Daily automated backup of the agentic system
set -euo pipefail

cd /Users/clawdbot/clawd

DATE=$(date +"%Y-%m-%d %H:%M:%S")

echo "Starting automated backup at $DATE"

# Stage all changes
git add .

# Check if there are changes to commit
if git diff --staged --quiet; then
    echo "No changes to commit. Skipping backup."
    exit 0
fi

# Commit changes
git commit -m "chore: automated daily backup - $DATE"

# Push to the current branch upstream
if ! git push; then
    echo "Failed to push to remote. You might need to set an upstream branch or check credentials."
    exit 1
fi

echo "Backup completed successfully."
