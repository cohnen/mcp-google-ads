# Agent Creation Guide — OpenClaw
*From official docs + real-world experience. Built for tomorrow's step-by-step session.*

---

## Source Documentation Links
- Multi-Agent Routing: https://docs.openclaw.ai/concepts/multi-agent.md, Agent Workspace: https://docs.openclaw.ai/concepts/agent-workspace.md, Agent Bootstrapping: https://docs.openclaw.ai/start/bootstrapping.md, Discord Setup: https://docs.openclaw.ai/channels/discord.md, WhatsApp Setup: https://docs.openclaw.ai/channels/whatsapp.md, Sub-Agents: https://docs.openclaw.ai/tools/subagents.md, Configuration Reference: https://docs.openclaw.ai/gateway/configuration-reference.md, Default AGENTS.md: https://docs.openclaw.ai/reference/AGENTS.default.md, Channel Routing: https://docs.openclaw.ai/channels/channel-routing.md
- Tools / Multi-Agent Sandbox: https://docs.openclaw.ai/tools/multi-agent-sandbox-tools.md

## Part 1: Core Concepts (Read First)

### What is an "agent" in OpenClaw?
An agent is a fully isolated brain with its own:
- **Workspace** — files, AGENTS.md, SOUL.md, USER.md, persona rules
- **State directory (`agentDir`)** — auth profiles, model registry, per-agent config
- **Session store** — chat history + routing state
 - Located at: `~/.openclaw/agents/<agentId>/sessions/`

**Critical:** Never reuse `agentDir` across agents — causes auth/session collisions.

### Path Map
```
~/.openclaw/openclaw.json ← config file
~/.openclaw/agents/<id>/agent/ ← state (auth, registry)
~/.openclaw/agents/<id>/sessions/ ← session transcripts
~/.openclaw/workspace/ ← default workspace (main agent)
<custom-path>/ ← per-agent workspace

## Part 2: Workspace Bootstrap Files
These files go INSIDE the agent's workspace directory:

`AGENTS.md`, Purpose=Operating instructions, rules, priorities, Loaded When=Every session
`SOUL.md`, Purpose=Persona, tone, boundaries, Loaded When=Every session
`USER.md`, Purpose=Who the user is, Loaded When=Every session
`IDENTITY.md`, Purpose=Agent name, emoji, vibe, Loaded When=Every session
`TOOLS.md`, Purpose=Local tool notes (guidance only), Loaded When=Every session
`HEARTBEAT.md`, Purpose=Heartbeat checklist, Loaded When=Every session
`BOOT.md`, Purpose=Startup checklist (on gateway restart), Loaded When=On restart
`BOOTSTRAP.md`, Purpose=First-run ritual only, Loaded When=Once (then deleted)
`memory/YYYY-MM-DD.md`, Purpose=Daily logs, Loaded When=On demand
`MEMORY.md`, Purpose=Long-term curated memory, Loaded When=Main/private sessions only

**Important:** Sub-agents ONLY get `AGENTS.md` + `TOOLS.md` — not SOUL, IDENTITY, USER, HEARTBEAT, or BOOTSTRAP.

**Size limits:**
- Per file: `bootstrapMaxChars` default 20,000 chars
- Total across all files: `bootstrapTotalMaxChars` default 150,000 chars

**Auto-creation:** OpenClaw auto-creates missing bootstrap files unless `skipBootstrap: true`.

## Part 3: Creating a New Agent — Step by Step

### Step 1: Create the workspace directory
```bash
mkdir -p /path/to/new-agent-workspace

**Our pattern:**
- Main CoS: `/Users/clawdbot/clawd`, Nomadix: `/Users/Shared/nomadixgear`, AIwithJai: `/Users/clawdbot/aiwithjai`, Muse: `/Users/clawdbot/clawd/workspace/muse-smm`

### Step 2: Create workspace files
Minimum required files:

# AGENTS.md — operating instructions
cat > /path/to/workspace/AGENTS.md << 'EOF'

# AGENTS.md - [Agent Name] Workspace Rules

## Role
[What this agent does]

## Autonomy
[What it can do without asking]
EOF

# SOUL.md — personality
cat > /path/to/workspace/SOUL.md << 'EOF'

# SOUL.md - Who [Agent Name] Is
[Personality, tone, values]

# IDENTITY.md — name/emoji/role
cat > /path/to/workspace/IDENTITY.md << 'EOF'

# IDENTITY.md
- Name: [Agent Name], Emoji: [emoji], Role: [role]

# TOOLS.md — local notes
cat > /path/to/workspace/TOOLS.md << 'EOF'

# TOOLS.md - Local Notes
[Environment-specific notes]

# Create memory directory
mkdir -p /path/to/workspace/memory

### Step 3: Add agent to config
**ALWAYS use config-manager scripts — NEVER edit JSON directly.**

cd /Users/clawdbot/clawd
./skills/config-manager/scripts/add-agent.sh \
 --id "agent-id" \
 --template basic

# Then update the model if needed
./skills/config-manager/scripts/update-model.sh agent-id sonnet

**What this writes to config (example):**

```json5
{
 agents: {
 list: [
 id: "muse",
 default: false,
 name: "Muse",
 workspace: "/Users/clawdbot/clawd/workspace/muse-smm",
 model: "anthropic/claude-sonnet-4-6",
 identity: {
 emoji: "",
 theme: "social media manager"
 },
 groupChat: {
 mentionPatterns: ["@muse", "muse"]
 sandbox: { mode: "off" },
 subagents: { allowAgents: ["*"] },
 tools: {
 profile: "coding",
 allow: ["browser", "web_search", "message"],
 deny: ["canvas"],
 elevated: { enabled: true }
 }
 ]

### Step 4: Add Discord channel binding
**OPTION A: Bind to a specific Discord channel (channel-bound agent like Muse)**

./skills/config-manager/scripts/add-binding.sh \
 muse \
 "muse-discord" \
 discord \
 <channel-id>

Config result:
 bindings: [
 agentId: "muse",
 match: {
 channel: "discord",
 peer: { kind: "channel", id: "1473666004570607777" }

**OPTION B: Bind to a Discord guild (server-level)**

 agentId: "nomadix",
 guildId: "1109630805409529916",
 channelId: "1472707282780426300" // optional: specific channel

**️ BINDING PRECEDENCE (most specific wins):**
1. `peer` match (specific DM/group/channel id) ← MOST SPECIFIC
2. `parentPeer` match
3. `guildId + roles`
4. `guildId`
5. `teamId`
6. `accountId` (exact)
7. `accountId: "*"` (any account in channel)
8. Default agent ← LEAST SPECIFIC

**Common mistake:** Using `channelId` in binding when you should use `peer.kind: "channel"` with `id`.

### Step 5: Add agent to Discord guild allowlist
The channel must be explicitly allowed in the Discord guild config:

 channels: {
 discord: {
 guilds: {
 "YOUR_GUILD_ID": {
 requireMention: false,
 "channel-slug": { allow: true },
 // OR use channel ID directly
 "1473666004570607777": { allow: true }

**Important:** If a guild has a `channels` block, ONLY listed channels are allowed. Unlisted channels are denied.

### Step 6: Create Discord channel (if needed)
```javascript
// Via message tool
message({
 action: "channel-create",
 guildId: "YOUR_GUILD_ID",
 name: "channel-name"
})

**Required Discord bot permissions:**
- View Channels, Send Messages, Read Message History, Embed Links, Attach Files, Add Reactions (optional)
- Manage Channels (if creating channels via bot)

# Validate and apply
openclaw gateway restart

# Verify
openclaw agents list --bindings
openclaw channels status --probe

### Step 8: Test
Send a message to the bound channel. Check:
- Agent responds
- Agent uses correct workspace (check identity)
- Memory writes go to correct path

## Part 4: WhatsApp Binding

### Bind to WhatsApp DM from specific number
agentId: "personal",
 channel: "whatsapp",
 peer: { kind: "direct", id: "+15551234567" }

### Bind to WhatsApp group
agentId: "family",
 peer: { kind: "group", id: "120363999999999999@g.us" }

**How to find WhatsApp group ID:**
- Check OpenClaw logs when a group message comes in
- Group IDs end in `@g.us`

### Bind by WhatsApp account (multi-number setup)
whatsapp: {
 accounts: {
 personal: {},
 biz: {}
 { agentId: "home", match: { channel: "whatsapp", accountId: "personal" } },
 { agentId: "work", match: { channel: "whatsapp", accountId: "biz" } }

**Link each account:**
openclaw channels login --channel whatsapp --account personal
openclaw channels login --channel whatsapp --account biz

## Part 5: Discord Bot Setup (Per New Agent Bot)
If the agent needs its OWN Discord bot (not sharing the main bot):

1. Go to https://discord.com/developers/applications
2. New Application → name it
3. Bot → Add Bot → copy token
4. Enable **Message Content Intent** + **Server Members Intent**
5. OAuth2 → URL Generator → select `bot` + `applications.commands`
6. Bot Permissions: View Channels, Send Messages, Read Message History, Embed Links, Attach Files
7. Copy invite URL → add bot to server
8. Enable Developer Mode in Discord → right-click server → Copy Server ID

**Config for multi-bot setup:**
 default: {
 token: "MAIN_BOT_TOKEN",
 "GUILD_ID": {
 channels: { "channel-id": { allow: true } }
 muse: {
 token: "MUSE_BOT_TOKEN",
 channels: { "1473666004570607777": { allow: true } }
 { agentId: "main", match: { channel: "discord", accountId: "default" } },
 { agentId: "muse", match: { channel: "discord", accountId: "muse" } }

## Part 6: Verification Checklist
After creating any agent, verify:

- [ ] Workspace directory exists and has AGENTS.md, SOUL.md, IDENTITY.md, TOOLS.md
- [ ] memory/ directory exists
- [ ] Agent appears in `openclaw agents list`
- [ ] Binding appears in `openclaw agents list --bindings`
- [ ] `openclaw channels status --probe` shows no errors
- [ ] `openclaw doctor` shows no warnings
- [ ] Send test message → agent responds
- [ ] Agent responds with correct identity/name
- [ ] Memory writes go to correct workspace path (not main workspace)

## Part 7: Common Failure Modes (From Experience)
Agent responds from wrong workspace, Cause=Binding not specific enough (fell through to default), Fix=Make binding more specific (`peer` match instead of `guildId`)
Agent doesn't respond at all, Cause=Channel not in guild allowlist, Fix=Add channel to `channels.discord.guilds.GUILD_ID.channels`
Config reverted, Cause=Bad JSON patch, Fix=Use config-manager scripts, never write JSON directly
Auth/session collisions, Cause=Shared `agentDir`, Fix=Each agent MUST have unique `agentDir`
Agent uses main agent memory, Cause=Wrong workspace path in config, Fix=Verify `workspace` field in agent config
Bot doesn't see messages, Cause=Message Content Intent not enabled, Fix=Discord Developer Portal → Bot → enable intents
`requireMention` not working, Cause=Set in wrong config location, Fix=Must be under `channels.discord.guilds.<id>` not top-level
Binding ignored, Cause=Lower precedence than existing binding, Fix=Check binding order — most specific first

## Part 8: Quick Reference Configs

### Minimal new agent (Discord channel-bound)
// In agents.list
 identity: { name: "Muse", emoji: "" },
 groupChat: { mentionPatterns: ["@muse"] },
 tools: { profile: "coding" }

// In bindings
 peer: { kind: "channel", id: "CHANNEL_ID" }

// In channels.discord.guilds.GUILD_ID
 "CHANNEL_ID": { allow: true }

### Minimal new agent (WhatsApp group-bound)
id: "family",
 name: "Family Bot",
 workspace: "/path/to/workspace",
 identity: { name: "Family Bot", emoji: "‍‍" },
 groupChat: { mentionPatterns: ["@family", "@familybot"] },
 sandbox: { mode: "off" }

# Agent management
openclaw agents add <agentId> # wizard to add new agent
openclaw agents list # list agents
openclaw agents list --bindings # show agents + their bindings

# Channel management
openclaw channels login --channel whatsapp --account <id>
openclaw channels status # check all channels
openclaw channels status --probe # check with permission probes

# Gateway
openclaw gateway restart # apply config changes
openclaw doctor # health check, warns about issues
openclaw logs --follow # watch logs in real-time

# Pairing
openclaw pairing list discord # see pending pair requests
openclaw pairing approve discord <CODE>

*Last updated: 2026-02-19*
*Sources: docs.openclaw.ai + real-world Nomadix/AIwithJai/Muse creation experience*