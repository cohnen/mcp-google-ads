#!/bin/bash
# Config Manager - Backup

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"
BACKUP_DIR="/Users/clawdbot/.openclaw"

if [ ! -f "$CONFIG_FILE" ]; then
    echo "ERROR: Config file not found"
    exit 1
fi

# Create timestamped backup
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
cp "$CONFIG_FILE" "$BACKUP_DIR/openclaw.json.bak.$TIMESTAMP"

echo "Backup created: openclaw.json.bak.$TIMESTAMP"
echo "Total backups: $(ls -1 $BACKUP_DIR/openclaw.json.bak.* 2>/dev/null | wc -l)"

# Keep only last 10 backups
cd "$BACKUP_DIR" && ls -1t openclaw.json.bak.* | tail -n +11 | xargs -r rm

echo "Backup complete"
