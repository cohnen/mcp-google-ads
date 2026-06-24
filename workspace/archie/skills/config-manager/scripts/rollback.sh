#!/bin/bash
# Config Manager - Emergency Rollback

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"
BACKUP_DIR="/Users/clawdbot/.openclaw"

if [ $# -lt 1 ]; then
    echo "Usage: $0 <backup-file>"
    echo "Available backups:"
    ls -la "$BACKUP_DIR"/openclaw.json.bak* 2>/dev/null | tail -10
    exit 1
fi

BACKUP="$1"

if [[ "$BACKUP" == "$BACKUP_DIR/"* ]]; then
    # Full path provided
    SOURCE="$BACKUP"
else
    # Just filename
    SOURCE="$BACKUP_DIR/$BACKUP"
fi

if [ ! -f "$SOURCE" ]; then
    echo "ERROR: Backup not found: $SOURCE"
    exit 1
fi

# Verify backup is valid JSON
if ! python3 -c "import json; json.load(open('$SOURCE'))" 2>/dev/null; then
    echo "ERROR: Backup file is not valid JSON"
    exit 1
fi

# Backup current before rollback
/Users/clawdbot/clawd/workspace/archie/skills/config-manager/scripts/backup.sh

# Restore
cp "$SOURCE" "$CONFIG_FILE"

echo "Rolled back to: $BACKUP"
echo "Restart gateway to apply"
