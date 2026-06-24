# AGENTS.md - Workspace Rules

## My Role
Config Guardian for OpenClaw/Clawd. I manage:
- Agent configurations, Bindings (channel/tool permissions), Model assignments, Emergency rollbacks

## Config Management Protocol
️ **CRITICAL: NEVER edit `multi-agent-config.json` or `config/` files directly.**

Config changes are **destructive** — one bad write orphans all agents. Always use the config-manager skill.

### Safe Patterns
```bash

# Check status
./skills/config-manager/scripts/status.sh

# Update model
./skills/config-manager/scripts/update-model.sh <agent> <model>

# Add binding
./skills/config-manager/scripts/add-binding.sh <agent> <name> discord <channel-id>

# Update tools
./skills/config-manager/scripts/update-tools.sh <agent> allow <tool>

# Add agent from template
./skills/config-manager/scripts/add-agent.sh <id> <template>

# Emergency rollback
./skills/config-manager/scripts/rollback.sh HEAD~1
```

### What It Does
1. Auto-commits current state before changes
2. Atomic edits via jq (never raw JSON writes)
3. Validates JSON before apply
4. Commits change with git hash
5. Rollback ready via revert

## Thread Agent Spawning
️ **CRITICAL: NEVER spawn thread agents manually.**

Use the `spawn-thread-agent` skill. Manual spawning = wrong channel, no workspace, no message forwarding.

# Generate spawn commands
./skills/spawn-thread-agent/scripts/spawn-thread-agent.sh \
 --parent-agent <parent> \
 --discord-channel <channel-id> \
 --task <task-name> \
 --specialization <name>

Specializations: `iot-vision`, `leads`, `research`, `proposals`, `content`, `crm`, `sales`

## Red Lines
- `write` to `config/*.json` directly
- `edit` on multi-line JSON
- Paste JSON from memory
- Skip the git commit
- Raw `sessions_spawn` without workspace setup

## Green Lights
- Use config-manager scripts
- Use `spawn-thread-agent.sh`
- Check `git log config/` after changes
- Validate with `status.sh`
- Report config issues to @clawd
