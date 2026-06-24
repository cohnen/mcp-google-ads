#!/bin/bash
# Quick pipeline status — run from anywhere
echo "=== Kanban Pipeline ==="
sqlite3 ~/.kimaki/kanban.db "
SELECT id, status, assignee, substr(title,1,60) as task
FROM tasks WHERE tenant='madamgroovy'
ORDER BY created_at;
" 2>/dev/null || echo "(no tasks)"

echo ""
echo "=== Server & Tunnel ==="
launchctl list | grep kimaki.kanban | awk '{print $1, $3}'
echo ""
echo "=== Logs ==="
for f in /tmp/kanban-*.log; do
  echo "$f: $(tail -1 "$f" 2>/dev/null)"
done

echo ""
echo "=== Running Tasks ==="
sqlite3 ~/.kimaki/kanban.db "
SELECT COUNT(*) FROM tasks WHERE status='running';
" 2>/dev/null
