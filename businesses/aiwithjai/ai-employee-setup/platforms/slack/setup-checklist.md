# Slack Setup Checklist

**Platform:** Slack (via Bolt SDK)
**Status:** Template — requires gateway adapter

## Prerequisites

- [ ] Slack workspace with admin or owner permissions
- [ ] Slack app created at [api.slack.com/apps](https://api.slack.com/apps)
- [ ] Node.js 18+ runtime for Bolt app

## Step 1: Create Slack App

- [ ] Go to [api.slack.com/apps](https://api.slack.com/apps) → "Create New App" → "From scratch"
- [ ] Name the app (e.g., "AI Employee Gateway")
- [ ] Select target workspace

## Step 2: Configure OAuth & Permissions

- [ ] Navigate to "OAuth & Permissions"
- [ ] Add Bot Token Scopes:
  - `channels:read` — List and view channels
  - `chat:write` — Send messages
  - `chat:write.customize` — Custom username/avatar
  - `chat:write.public` — Post in channels bot isn't member of
  - `files:write` — Upload reports and exports
  - `app_mentions:read` — Respond to @mentions
  - `channels:history` — Read message history
  - `commands` — Register slash commands
- [ ] Install app to workspace → copy **Bot User OAuth Token** (`xoxb-...`)
- [ ] Copy **Signing Secret** from "Basic Information" page

## Step 3: Enable Event Subscriptions

- [ ] Navigate to "Event Subscriptions" → enable
- [ ] Set Request URL to your gateway's `/slack/events` endpoint
- [ ] Subscribe to bot events:
  - `message.channels` — Listen in public channels
  - `message.groups` — Listen in private channels
  - `app_mention` — Respond to @agent mentions
- [ ] Enable **Socket Mode** (alternative to public URL for development)
  - Generate App-Level Token with `connections:write` scope

## Step 4: Create Agent Channels

- [ ] Create channels:
  - `#ai-support` — Customer Support Agent
  - `#ai-leads` — Lead Qualifier Agent
  - `#ai-research` — Research Analyst Agent
  - `#ai-data-entry` — Data Entry Agent
  - `#ai-ops` — System alerts
- [ ] Set channel purpose/topic for each
- [ ] Invite bot to each channel: `/invite @AI Employee Gateway`

## Step 5: Configure Gateway Adapter

- [ ] Set environment variables (see `gateway-config.md`)
- [ ] Deploy Bolt app or configure Kimaki Slack adapter
- [ ] Verify health check: send `@agent hello` in `#ai-ops`
- [ ] Update `channel-map.json` with actual channel IDs

## Step 6: Register Slash Commands (Optional)

- [ ] Navigate to "Slash Commands" → "Create New Command"
  - `/ai-status` — Check agent health
  - `/ai-kill` — Emergency stop
  - `/ai-task` — Assign task to agent
- [ ] Set Request URL to gateway endpoint

## Step 7: Test Each Agent

- [ ] Post test message in `#ai-support` → verify response
- [ ] Post test message in `#ai-leads` → verify response
- [ ] Post test message in `#ai-research` → verify response
- [ ] Post test message in `#ai-data-entry` → verify response
- [ ] Verify threads work: reply in thread stays in thread

## Step 8: Production Hardening

- [ ] Enable rate limiting (Slack: 1 msg/sec per channel, 20+ for tier methods)
- [ ] Set up crash protection with kill switch
- [ ] Configure monitoring and daily summaries
- [ ] Restrict who can mention the bot (if needed via Slack admin settings)

## Channel ID Lookup

Right-click channel name → "Copy Link" → extract channel ID from URL, or use API: `GET /api/conversations.list`.
