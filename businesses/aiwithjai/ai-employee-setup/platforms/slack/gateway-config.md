# Slack Gateway Config

**Platform:** Slack
**Gateway:** Slack Bolt SDK (WebSocket or HTTP)

## Environment Variables

```env
SLACK_BOT_TOKEN=xoxb-your-bot-token-here
SLACK_SIGNING_SECRET=your_signing_secret_here
SLACK_APP_TOKEN=xapp-your-app-token-here

# Optional (Socket Mode — no public URL needed)
SLACK_SOCKET_MODE=true

# Kimaki / OpenCode
KIMAKI_AGENT=default_agent_name
OPENCODE_SESSION_MODEL=z-ai/glm-5.1

# Memory
INKSTONE_API_KEY=your_inkstone_key
INKSTONE_API_URL=http://localhost:4020

# Optional
SLACK_OPS_CHANNEL_ID=channel_id_for_alerts
```

## Webhook Configuration

| Mode | Endpoint | Notes |
|------|----------|-------|
| HTTP | `https://your-domain.com/slack/events` | Requires public URL + SSL |
| Socket Mode | WebSocket via `connections:write` | No public URL needed, preferred for dev |

**Verification:** Slack sends a `challenge` parameter on Event Subscriptions setup. Gateway must respond with `{"challenge": "<value>"}`.

## API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `chat.postMessage` | POST | Send agent responses |
| `chat.postThreadMessage` | POST | Threaded replies |
| `conversations.history` | GET | Read channel messages |
| `conversations.list` | GET | List channels, resolve IDs |
| `files.upload` | POST | Upload reports and exports |
| `reactions.add` | POST | Acknowledge messages |
| `app.event` (WS) | — | Receive incoming messages |

## Bot Token Scopes Required

```
channels:read         — List and view channels
chat:write            — Send messages
chat:write.customize  — Custom username/emoji per agent
chat:write.public     — Post in any public channel
files:write           — Upload files and reports
app_mentions:read     — Detect @agent mentions
channels:history      — Read message context
commands              — Slash command registration
```

## Rate Limits

| Tier | Limit | Window |
|------|-------|--------|
| Tier 1 (chat.postMessage) | 1 message | 1 second per channel |
| Tier 2 (conversations.*) | 20+ requests | 1 minute |
| Tier 3 (files.upload) | 100 requests | 1 minute |
| Tier 4 (admin.*) | 100+ requests | 1 minute |

Slack returns `429 Too Many Requests` with `Retry-After` header. Gateway must respect this.

## Security Notes

- Bot token (`xoxb-...`) and signing secret are secrets — never commit
- Slack validates request signatures using `X-Slack-Signature` header (HMAC-SHA256)
- Socket Mode uses app-level token (`xapp-...`) for WebSocket auth
- Restrict bot to specific channels via Slack admin settings
- Kill switch: implement as `/ai-kill` slash command that stops all sessions
