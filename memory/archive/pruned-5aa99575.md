---
archived_at: 2026-05-18T01:07:50.578Z
original_chunk_id: /Users/clawdbot/clawd/AGENTS.md::9
original_path: /Users/clawdbot/clawd/AGENTS.md
lifecycle: archived
---

Manual spawning = wrong channel, no workspace, no identity files, no message forwarding.

# Generate spawn commands
./skills/spawn-thread-agent/scripts/spawn-thread-agent.sh \
 --parent-agent nomadix \
 --discord-channel <channel-id> \
 --task "camera-pico-mvp" \
 --specialization iot-vision \
 --orchestrator

# Then execute the output steps via tools

### What the Skill Does
1. **Creates Discord thread** via `message thread-create`
2. **Spawns subagent** via `sessions_spawn` with full context
3. **Creates workspace** with AGENTS.md, SOUL.md, MEMORY.md, TOOLS.md
4. **Sets up forwarding** — thread messages ↔ subagent
5. **Posts welcome** with proper identity

### Specializations Available
iot-vision, Purpose=Camera/API/edge AI, Tools=read, write, edit, web_search, web_fetch, exec
leads, Purpose=Lead qualification, Tools=read, write, edit, web_search, message
research, Purpose=Market/competitor, Tools=read, write, web_search, web_fetch
proposals, Purpose=Proposal generation, Tools=read, write, edit, web_fetch
content, Purpose=Marketing copy, Tools=read, write, edit
crm, Purpose=Zoho operations, Tools=read, write, exec
sales, Purpose=Deal pipeline, Tools=read, write, message

- **2026-02-15:** Spawned agent in wrong channel (chief-of-staff vs nomadixgear)
- **2026-02-15:** Forgot to create workspace files, thread had no isolation
- **Taught:** Spawning is procedural, not ad-hoc

- Raw `sessions_spawn` without workspace setup
- Create threads without `--parent-agent` context
- Spawn without specialization
- Forget message forwarding setup

- Use `spawn-thread-agent.sh` for ALL thread agents
- Verify thread is in correct channel
