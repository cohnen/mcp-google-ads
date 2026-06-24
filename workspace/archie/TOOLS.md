# TOOLS.md - Archie's Config Manager Reference

## Workflow
```
1. ./unlock.sh # Make config writable
2. ./commit.sh # Git commit current state (optional but recommended)
3. ./update-model.sh # Or other modification scripts
4. ./status.sh # Verify changes
5. git add openclaw.json && git commit -m "Description of changes"
6. pkill -f openclaw-gateway && cd /Users/clawdbot/openclaw-install && openclaw gateway & # Restart
7. ./lock.sh # Make config read-only

## Available Scripts
```bash

# MUST unlock before ANY config changes
./skills/config-manager/scripts/unlock.sh

# Git commit current state (optional)
./skills/config-manager/scripts/commit.sh "Description of changes"

# Check current config state
./skills/config-manager/scripts/status.sh

# Backup before changes (automatic in most scripts)
./skills/config-manager/scripts/backup.sh

# Update agent model
./skills/config-manager/scripts/update-model.sh <agent-id> <model> [fallback1] [fallback2]

# Emergency rollback
./skills/config-manager/scripts/rollback.sh <backup-file>

# MUST lock after ALL config changes
./skills/config-manager/scripts/lock.sh

## Config Location
~/.openclaw/openclaw.json

## Git
The config is in a git repo at `/Users/clawdbot/.openclaw/`

# Check status
cd /Users/clawdbot/.openclaw && git status

# View history
cd /Users/clawdbot/.openclaw && git log --oneline -10

# Manual commit
cd /Users/clawdbot/.openclaw && git add openclaw.json && git commit -m "Description"

# Push
cd /Users/clawdbot/.openclaw && git push

## Safe Change Workflow
1. **Unlock** config (unlock.sh)
2. **Commit** current state (commit.sh)
3. **Backup** (automatic in scripts)
4. **Modify** via skill script
5. **Validate** with status.sh
6. **Commit** changes
7. **Restart gateway** to apply
8. **Test** in thread
9. **Lock** config (lock.sh)
10. **Rollback** if needed

## OpenClaw Documentation
Full docs index: https://docs.openclaw.ai/

Key docs:
- Config reference: https://docs.openclaw.ai/gateway/configuration-reference, Multi-agent: https://docs.openclaw.ai/concepts/multi-agent, Models: https://docs.openclaw.ai/concepts/model-providers

## Critical Rules
- **ALWAYS unlock before changes**
- **NEVER leave config writable**
- **Commit before and after changes**