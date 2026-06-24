# TOOLS.md - config-manager

## Config Manager Scripts
Location: `/Users/clawdbot/clawd/skills/config-manager/scripts/`

### Status Check
```bash
./skills/config-manager/scripts/status.sh
```

### Update Model
./skills/config-manager/scripts/update-model.sh <agent> <model>

### Add Binding
./skills/config-manager/scripts/add-binding.sh <agent> <name> <platform> <channel-id>

### Update Tools
./skills/config-manager/scripts/update-tools.sh <agent> <action> <tool>

### Add Agent
./skills/config-manager/scripts/add-agent.sh --id <id> --template <template>

### Rollback
./skills/config-manager/scripts/rollback.sh HEAD~1

## Manual Validation
python3 -c "import json; json.load(open('config/defaults.json')); print('Valid')"

## Git Tracking
cd /Users/clawdbot/clawd
git log --oneline config/
git status config/

## Emergency Contacts
If stuck: spawn `@validator` agent for JSON checking