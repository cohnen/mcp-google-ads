---
name: config-manager
description: Manage OpenClaw config - backup, restore, modify agents/models/bindings
metadata:
 {
 "openclaw": { "requires": { "bins": ["bash", "python3"] } },
 }

# Config Manager Skill
Manage OpenClaw configuration safely.

## Scripts
All scripts are in `{baseDir}/scripts/`:

- `unlock.sh`: Make config writable (ALWAYS run first)
- `lock.sh`: Make config read-only (ALWAYS run after changes)
- `status.sh`: Check current config state
- `backup.sh`: Create timestamped backup
- `update-model.sh`: Update agent model
- `rollback.sh`: Restore from backup

## Workflow
```
1. ./unlock.sh # REQUIRED - make config writable
2. ./update-model.sh ... # Make your changes
3. pkill -f openclaw-gateway && cd /Users/clawdbot/openclaw-install && openclaw gateway & # Restart
4. ./lock.sh # REQUIRED - make config read-only

## Examples
```bash

# Update Rai's model
./update-model.sh zoho-books-receipts opencodezen/big-pickle opencodezen/glm-5-free

# Check status
./status.sh

# Rollback to last backup
./rollback.sh openclaw.json.bak.20260227

# Emergency: list backups
ls -la /Users/clawdbot/.openclaw/openclaw.json.bak*

## Critical Rules
- **ALWAYS unlock before changes** - `unlock.sh`
- **NEVER leave config writable**
- **Backup is automatic** in most scripts

## Config Location
~/.openclaw/openclaw.json