---
archived_at: 2026-05-18T01:07:50.578Z
original_chunk_id: /Users/clawdbot/clawd/AGENTS.md::7
original_path: /Users/clawdbot/clawd/AGENTS.md
lifecycle: archived
---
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

### What It Does
1. **Auto-commits** current state before changes
2. **Atomic edits** via jq (never `write` raw)
3. **Validates** JSON before apply
4. **Commits** change with hash
5. **Rollback ready** via git revert

### Why This Exists
- **2026-02-15:** Accidentally overwrote entire `multi-agent-config.json`
- Lost: Fabric agents, tool profiles, bindings, detailed prompts
- Taught: Config is critical infrastructure, not data

### Never Do
- `write` to `config/*.json` directly
- `edit` on multi-line JSON
- Raw jq edits on config files
- Paste JSON from memory
- Skip the git commit
- Improvise when a script doesn't exist — build the script first

