#!/usr/bin/env bash
# scan-projects.sh — Discover all projects and rebuild the routing table in tasks.md
# Run daily via cron, or manually when projects change.
# Usage: bash scan-projects.sh

set -euo pipefail

TASKS_FILE="/Users/clawdbot/clawd/tasks.md"
BUSINESSES_DIR="/Users/clawdbot/clawd/businesses"
TIMESTAMP=$(date -u +"%Y-%m-%d %H:%M UTC")

# Extract the standalone tasks section (everything after "## Standalone Tasks")
STANDALONE=""
if [ -f "$TASKS_FILE" ]; then
  STANDALONE=$(sed -n '/^## Standalone Tasks/,$ p' "$TASKS_FILE")
fi

# Build routing table header
cat > "$TASKS_FILE" <<HEADER
# Task Router

> **Auto-scanned**: $TIMESTAMP
> **Purpose**: Cross-project rollup + routing table. Read on startup to know what's active.
> **Protocol**: Click a business → click a project → load its evergreen.md + tasks.md

## Active Projects

| # | Business | Project | Evergreen | Tasks | Status |
|---|----------|---------|-----------|-------|--------|
HEADER

# Scan businesses directory
row=1
while IFS= read -r evergreen; do
  project_dir=$(dirname "$evergreen")
  rel_dir=$(realpath --relative-to="$BUSINESSES_DIR/.." "$project_dir")
  
  # Extract business and project names from path
  # businesses/entity/brand/project → entity / brand → project
  parts=()
  IFS='/' read -ra parts <<< "$rel_dir"
  
  if [ ${#parts[@]} -eq 2 ]; then
    # businesses/entity/
    business="${parts[1]}"
    project="—"
  elif [ ${#parts[@]} -eq 3 ]; then
    # businesses/entity/brand/
    business="${parts[1]}"
    project="${parts[2]}"
  elif [ ${#parts[@]} -ge 4 ]; then
    # businesses/entity/brand/subproject/
    business="${parts[1]} / ${parts[2]}"
    project="${parts[3]}"
  else
    business="$rel_dir"
    project="—"
  fi
  
  # Check for tasks.md
  tasks_file="$project_dir/tasks.md"
  tasks_rel="—"
  if [ -f "$tasks_file" ]; then
    tasks_rel="$rel_dir/tasks.md"
  fi
  
  # Derive status from tasks.md if it exists
  status="active"
  if [ -f "$tasks_file" ]; then
    # Count pending vs done
    pending=$(grep -c '⏳ pending\|in_progress' "$tasks_file" 2>/dev/null || echo "0")
    done=$(grep -c '✅ done' "$tasks_file" 2>/dev/null || echo "0")
    if [ "$pending" -eq 0 ] && [ "$done" -gt 0 ]; then
      status="complete"
    fi
  fi
  
  echo "| $row | $business | $project | \`$rel_dir/evergreen.md\` | \`$tasks_rel\` | $status |" >> "$TASKS_FILE"
  row=$((row + 1))
done < <(find "$BUSINESSES_DIR" -name "evergreen.md" -type f | sort)

# Re-append standalone tasks
if [ -n "$STANDALONE" ]; then
  echo "" >> "$TASKS_FILE"
  echo "$STANDALONE" >> "$TASKS_FILE"
else
  cat >> "$TASKS_FILE" <<FOOTER

## Standalone Tasks

- [ ] (none yet)

## Routing Protocol

1. On startup, read this file
2. If the user's first message doesn't match a project keyword, offer Discord buttons
3. User picks business → offer project buttons → load evergreen.md + tasks.md
4. Work from the project tasks.md as your checklist
5. Update project tasks.md on completion, mirror active task here

## Discord Button Menu

**Businesses (first click):**
FOOTER
  
  # Generate button labels from the routing table
  row=1
  businesses_seen=""
  while IFS='|' read -r num business project evergreen tasks status; do
    biz=$(echo "$business" | xargs)
    if [ -n "$biz" ] && [ "$biz" != "Business" ] && ! echo "$businesses_seen" | grep -qF "$biz"; then
      echo "- \`$biz\` → drill into projects" >> "$TASKS_FILE"
      businesses_seen="$businesses_seen|$biz"
    fi
    row=$((row + 1))
  done < <(tail -n +5 "$TASKS_FILE" | head -n $((row - 2)))
fi

echo "Scanned and updated $TASKS_FILE"
HEADER

# Run the scan
bash /Users/clawdbot/clawd/scripts/scan-projects.sh
