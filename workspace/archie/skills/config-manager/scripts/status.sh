#!/bin/bash
# Config Manager - Status Check

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"
BACKUP_DIR="/Users/clawdbot/.openclaw"

echo "=== OpenClaw Config Status ==="
echo ""

# Check if config exists
if [ ! -f "$CONFIG_FILE" ]; then
    echo "ERROR: Config file not found at $CONFIG_FILE"
    exit 1
fi

# Check file permissions
echo "File permissions:"
ls -la "$CONFIG_FILE"
echo ""

# Count agents
echo "Agent count:"
grep -c '"id": "[a-z].*-[a-z]' "$CONFIG_FILE" 2>/dev/null || echo "0"
echo ""

# List all agents
echo "Agents in config:"
grep '"id": "[a-z].*-[a-z]' "$CONFIG_FILE" | grep -v "models\|providers" | head -20
echo ""

# Check last backup
echo "Recent backups:"
ls -la "$BACKUP_DIR"/openclaw.json.bak* 2>/dev/null | tail -5
echo ""

# Image model config
echo "Image model:"
grep -A1 "imageModel" "$CONFIG_FILE" | head -3
echo ""

# Gateway status
echo "Gateway status:"
pgrep -f openclaw-gateway > /dev/null && echo "RUNNING (PID $(pgrep -f openclaw-gateway))" || echo "NOT RUNNING"
