# Telegram Setup Checklist

**Platform:** Telegram (via Bot API)
**Status:** Template — requires gateway adapter

## Prerequisites

- [ ] Telegram account
- [ ] Node.js 18+ runtime for bot polling or webhook server

## Step 1: Create Telegram Bot

- [ ] Open Telegram, search for [@BotFather](https://t.me/BotFather)
- [ ] Send `/newbot`
- [ ] Choose a display name (e.g., "AI Employee Gateway")
- [ ] Choose a username ending in `bot` (e.g., `ai_employee_gateway_bot`)
- [ ] Copy the **Bot Token** (`123456:ABC-DEF...`) → store as `TELEGRAM_BOT_TOKEN`

## Step 2: Configure Bot Settings

- [ ] Send `/setprivacy` to BotFather → select your bot → choose **Disable** (bot needs to read all group messages)
- [ ] Send `/setjoingroups` → choose **Enable** (bot can join groups)
- [ ] Optional: `/setcommands` to register commands:
  ```
  status - Check agent health
  kill - Emergency stop
  task - Assign task to agent
  ```
- [ ] Optional: `/setmenubutton` to add a menu button to bot chat

## Step 3: Create Agent Groups

- [ ] Create Telegram groups (supergroups recommended):
  - **AI Support** — Customer Support Agent
  - **AI Leads** — Lead Qualifier Agent
  - **AI Research** — Research Analyst Agent
  - **AI Data Entry** — Data Entry Agent
  - **AI Ops** — System alerts
- [ ] Add bot to each group as admin
- [ ] Set group permissions: restrict non-admins from posting if needed

## Step 4: Get Chat IDs

- [ ] Send a message in each group
- [ ] Call `GET https://api.telegram.org/bot<TOKEN>/getUpdates`
- [ ] Extract `chat.id` from response for each group (negative numbers for groups)
- [ ] Update `channel-map.json` with actual chat IDs

## Step 5: Configure Gateway Adapter

- [ ] Set environment variables (see `gateway-config.md`)
- [ ] Choose connection mode:
  - **Polling** — Simple, no public URL needed (set `TELEGRAM_POLLING=true`)
  - **Webhook** — Requires public HTTPS URL (set `TELEGRAM_WEBHOOK_URL`)
- [ ] Start gateway → verify bot appears online
- [ ] Test: send a message in any group → verify bot processes it

## Step 6: Test Each Agent

- [ ] Send test message in **AI Support** group → verify agent responds
- [ ] Send test message in **AI Leads** group → verify agent responds
- [ ] Send test message in **AI Research** group → verify agent responds
- [ ] Send test message in **AI Data Entry** group → verify agent responds
- [ ] Check **AI Ops** for startup confirmation

## Step 7: Production Hardening

- [ ] Enable rate limiting (Telegram: 30 msg/sec, 20 msg/min per group)
- [ ] Set up crash protection
- [ ] Configure monitoring and daily summaries
- [ ] Restrict who can trigger agents (check `from.id` against allowlist, or use group admin check via `getChatMember`)

## Chat ID Lookup

Send a message to the group, then call:
```bash
curl "https://api.telegram.org/bot<TOKEN>/getUpdates" | jq '.result[].message.chat'
```
