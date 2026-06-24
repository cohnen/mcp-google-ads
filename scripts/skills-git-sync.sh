#!/bin/bash
cd /Users/clawdbot/.claude/skills || { echo "ERROR: skills dir not found"; exit 1; }

if [ -z "$(git status --porcelain)" ]; then
  echo "**Skills sync:** No changes."
  exit 0
fi

CHANGED=$(git diff --stat | tail -1)
FILES=$(git diff --name-only | sed 's/^/• /')

git add -A
git commit -m "auto-sync: skill changes $(date +%Y-%m-%d_%H:%M)" --quiet
PUSH_OUTPUT=$(git push origin main 2>&1)
PUSH_EXIT=$?

echo "**Skills synced:** ${CHANGED}"
echo ""
echo "$FILES"

if [ $PUSH_EXIT -ne 0 ]; then
  echo ""
  echo "**ERROR: Push failed.**"
  echo "$PUSH_OUTPUT"
  exit 1
fi
