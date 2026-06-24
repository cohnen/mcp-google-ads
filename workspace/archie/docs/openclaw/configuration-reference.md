# Configuration Reference
Complete field-by-field reference for ~/.openclaw/openclaw.json

## Channels

### DM and group access
- `pairing` (default): Unknown senders get a one-time pairing code; owner must approve
- `allowlist`: Only senders in `allowFrom` (or paired allow store)
- `open`: Allow all inbound DMs (requires `allowFrom: ["*"]`)
- `disabled`: Ignore all inbound DMs

- `allowlist` (default): Only groups matching the configured allowlist
- `open`: Bypass group allowlists (mention-gating still applies)
- `disabled`: Block all group/room messages

### WhatsApp
```json5
{
 channels: {
 whatsapp: {
 dmPolicy: "pairing",
 allowFrom: ["+15555550123", "+447700900123"],
 textChunkLimit: 4000,
 chunkMode: "length",
 mediaMaxMb: 50,
 sendReadReceipts: true,
 groups: {
 "*": { requireMention: true },
 },
 groupPolicy: "allowlist",
 groupAllowFrom: ["+15551234567"],
}
```

### Telegram
telegram: {
 enabled: true,
 botToken: "your-bot-token",
 allowFrom: ["tg:123456789"],
 "-1001234567890": {
 allowFrom: ["@admin"],
 systemPrompt: "Keep answers brief.",
 topics: {
 "99": {
 requireMention: false,
 skills: ["search"],
 systemPrompt: "Stay on topic.",

### Discord
discord: {
 token: "your-bot-token",
 allowFrom: ["1234567890", "steipete"],
 guilds: {
 "123456789012345678": {
 slug: "friends-of-openclaw",
 general: { allow: true },
 help: { allow: true, requireMention: true },

## Agent Defaults

### Model Configuration
agents: {
 defaults: {
 model: {
 primary: "nvidia/moonshotai/kimi-k2.5",
 fallbacks: ["zai/glm-4.7", "openrouter/anthropic/claude-3.5-sonnet"],
 models: {
 "nvidia/moonshotai/kimi-k2.5": { alias: "kimi" },
 "zai/glm-4.7": { alias: "GLM" },

**Built-in aliases:**

- `opus`: `anthropic/claude-opus-4-6`, `sonnet`: `anthropic/claude-sonnet-4-5`, `gpt-mini`: `openai/gpt-4.1-mini`, `gemini-flash`: `google/gemini-2.5-flash`

### Sandbox Configuration
sandbox: {
 mode: "non-main", // off | non-main | all
 scope: "agent", // session | agent | shared
 workspaceAccess: "none", // none | ro | rw
 docker: {
 image: "openclaw-sandbox:bookworm-slim",
 network: "none",
 user: "1000:1000",

## Multi-Agent Routing
list: [
 { id: "home", default: true, workspace: "~/.openclaw/workspace-home" },
 { id: "work", workspace: "~/.openclaw/workspace-work" },
 ],
 bindings: [
 { agentId: "home", match: { channel: "whatsapp", accountId: "personal" } },
 { agentId: "work", match: { channel: "whatsapp", accountId: "biz" } },

**Binding match precedence (most specific wins):**

1. `match.peer`
2. `match.guildId`
3. `match.teamId`
4. `match.accountId`
5. `match.accountId: "*"`
6. Default agent

## Tools

### Tool Profiles
- `minimal`: `session_status` only
- `coding`: `group:fs`, `group:runtime`, `group:sessions`, `group:memory`, `image`
- `messaging`: `group:messaging`, `sessions_*`, `session_status`
- `full`: No restriction

### Tool Groups
- `group:runtime`: `exec`, `process`
- `group:fs`: `read`, `write`, `edit`, `apply_patch`
- `group:sessions`: `sessions_list`, `sessions_history`, `sessions_send`, `sessions_spawn`, `session_status`
- `group:memory`: `memory_search`, `memory_get`, `group:web`: `web_search`, `web_fetch`, `group:ui`: `browser`, `canvas`, `group:automation`: `cron`, `gateway`, `group:messaging`: `message`

## Session
session: {
 scope: "per-sender",
 dmScope: "main",
 reset: {
 mode: "daily",
 atHour: 4,
 idleMinutes: 60,
 maintenance: {
 mode: "warn",
 pruneAfter: "30d",
 maxEntries: 500,
 rotateBytes: "10mb",

---
*Source: docs.openclaw.ai/gateway/configuration-reference.md*