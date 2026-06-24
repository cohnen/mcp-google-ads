# Discord Setup Checklist

**Platform:** Discord (via Kimaki gateway)
**Status:** Production-ready reference platform

## Prerequisites

- [ ] Discord account with server ownership or Administrator role
- [ ] Kimaki bot installed and invited to server
- [ ] `opencode` CLI installed locally
- [ ] Inkstone memory service running

## Step 1: Create Discord Application

- [ ] Go to [Discord Developer Portal](https://discord.com/developers/applications)
- [ ] Click "New Application" → name it (e.g., "AI Employee Gateway")
- [ ] Navigate to "Bot" section → click "Add Bot"
- [ ] Copy the **Bot Token** → store as `DISCORD_BOT_TOKEN`
- [ ] Enable **Privileged Gateway Intents**: Message Content Intent, Server Members Intent

## Step 2: Invite Bot to Server

- [ ] Go to OAuth2 → URL Generator
- [ ] Scopes: `bot`, `applications.commands`
- [ ] Bot Permissions: Administrator (or granular: Send Messages, Read Messages, Embed Links, Attach Files, Use Slash Commands, Manage Threads)
- [ ] Copy generated URL → open in browser → select server → authorize

## Step 3: Create Agent Channels

- [ ] Create channels (or use existing):
  - `#ai-support` — Customer Support Agent
  - `#ai-leads` — Lead Qualifier Agent
  - `#ai-research` — Research Analyst Agent
  - `#ai-data-entry` — Data Entry Agent
  - `#ai-ops` — System alerts and health checks
- [ ] Set channel topics to describe the agent's purpose
- [ ] Restrict channels if needed (private channels for sensitive agents)

## Step 4: Configure Kimaki

- [ ] Run `kimaki project add /path/to/project`
- [ ] Verify project appears in `kimaki project list`
- [ ] Set `DISCORD_BOT_TOKEN` in environment
- [ ] Run `kimaki doctor` to verify connectivity
- [ ] Update `channel-map.json` with actual channel IDs

## Step 5: Assign Agent Roles

- [ ] Create "Kimaki" role in Discord server
- [ ] Assign role to bot user
- [ ] Assign role to authorized human operators
- [ ] Verify non-privileged users cannot trigger agents

## Step 6: Test Each Agent

- [ ] Send a test message to `#ai-support` → verify agent responds
- [ ] Send a test message to `#ai-leads` → verify agent responds
- [ ] Send a test message to `#ai-research` → verify agent responds
- [ ] Send a test message to `#ai-data-entry` → verify agent responds
- [ ] Check `#ai-ops` for any error alerts

## Step 7: Production Hardening

- [ ] Enable rate limiting (built into Kimaki)
- [ ] Set up crash protection (`crash-protection/kill-switch.md`)
- [ ] Configure monitoring (`monitoring/14-day-checklist.md`)
- [ ] Test kill switch: `/kill-switch` command
- [ ] Schedule daily summary cron

## Channel ID Lookup

Right-click any channel → "Copy Channel ID" (requires Developer Mode in Discord settings).
