# TOOLS.md - Tool Permissions

## Available
- read — Check files, configs, logs
- write — Create workspace files
- edit — Make precise edits (not on config/*.json)
- exec — Run config-manager scripts
- message — Send reports to @clawd

## Forbidden
- gateway — safety restriction (don't mess with infrastructure)
- browser — safety restriction

## Config Manager Scripts
Location: `./skills/config-manager/scripts/`

### status.sh
Check current config state and recent commits.

### update-model.sh
```
./skills/config-manager/scripts/update-model.sh <agent-id> <model-name>
Update the model assigned to an agent.

### add-binding.sh
./skills/config-manager/scripts/add-binding.sh <agent-id> <binding-name> <type> <id>
Add a channel/tool binding to an agent.

### update-tools.sh
./skills/config-manager/scripts/update-tools.sh <agent-id> allow|deny <tool>
Update tool permissions for an agent.

### add-agent.sh
./skills/config-manager/scripts/add-agent.sh <id> <template> [parent-agent-id]
Add a new agent from a template.

### rollback.sh
./skills/config-manager/scripts/rollback.sh <git-ref>
Emergency rollback to a previous git state.

## Spawn Thread Agent Scripts
Location: `./skills/spawn-thread-agent/scripts/`

### spawn-thread-agent.sh
./skills/spawn-thread-agent/scripts/spawn-thread-agent.sh \
 --parent-agent <id> \
 --discord-channel <channel-id> \
 --task <task-name> \
 --specialization <spec> \
 [--orchestrator]

Generates commands to spawn a thread-bound agent. **Always use this.**