# Discord Gateway Config

**Platform:** Discord
**Gateway:** Kimaki (Discord.js WebSocket)

## Environment Variables

```env
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_GUILD_ID=your_server_id_here
DISCORD_CLIENT_ID=your_application_id_here

# Kimaki
KIMAKI_AGENT=default_agent_name
OPENCODE_SESSION_MODEL=z-ai/glm-5.1

# Memory
INKSTONE_API_KEY=your_inkstone_key
INKSTONE_API_URL=http://localhost:4020

# Optional
DISCORD_OPS_CHANNEL_ID=channel_id_for_alerts
```

## Webhook Configuration

Discord bots use WebSocket (gateway) connections, not traditional webhooks.

| Setting | Value |
|---------|-------|
| Gateway URL | `wss://gateway.discord.gg/?v=10&encoding=json` |
| Intents | `GuildMessages`, `MessageContent`, `GuildMembers` |
| Encoding | JSON |
| Compression | zlib (optional) |

## API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/channels/{id}/messages` | POST | Send agent responses |
| `/channels/{id}/messages` | GET | Read incoming messages |
| `/channels/{id}/threads` | POST | Create thread per session |
| `/interactions` | POST | Slash command responses |
| `/webhooks/{id}/{token}` | POST | Rich embed messages |

## Bot Permissions Required

```
Send Messages      — Agent replies
Read Messages      — Receive user input
Embed Links        — Rich response formatting
Attach Files       — Deliver reports, exports
Use Slash Commands — /kill-switch, /status, etc.
Manage Threads     — Auto-thread creation per session
Read Message History — Context recovery
```

## Rate Limits

| Bucket | Limit | Window |
|--------|-------|--------|
| Global | 50 requests | 1 second |
| Per-channel | 5 messages | 5 seconds |
| Per-route | Varies by endpoint | See Discord docs |

Kimaki handles rate limiting automatically.

## Security Notes

- Bot token is a secret — never commit to git
- Use `DISCORD_BOT_TOKEN` env var, loaded at runtime
- Kimaki validates sender permissions before processing (role check: Administrator, Manage Server, or Kimaki role)
- Other bots are ignored by default unless assigned "Kimaki" role
- Kill switch available via `/kill-switch` slash command or `kimaki session close --all`
