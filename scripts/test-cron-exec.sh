#!/bin/bash
# Simple test for cron execution

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Test cron execution starting..."
echo "PATH: $PATH"
echo "User: $(whoami)"
echo "Home: $HOME"
sleep 1
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Test cron execution complete."

exit 0
