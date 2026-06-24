#!/bin/bash
exec >> /tmp/kanban-tunnel-loop.log 2>&1
while true; do
  echo "--- Starting tunnel: $(date) ---"
  /Users/clawdbot/.kimaki/bin/kimaki tunnel -t kanban -p 4717
  echo "Tunnel exited (code $?), restarting in 3s..."
  sleep 3
done
