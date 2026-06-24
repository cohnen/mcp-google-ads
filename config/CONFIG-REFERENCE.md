# OpenClaw Configuration Reference
> Extracted from https://docs.openclaw.ai/gateway/configuration-reference
> Complete field-by-field reference for `~/.openclaw/openclaw.json`

Config format is **JSON5** (comments + trailing commas allowed). All fields are optional.

---

## Table of Contents
- [Channels](#channels), [Agent Defaults](#agent-defaults), [Multi-Agent Routing](#multi-agent-routing), [Session](#session), [Messages](#messages), [Talk](#talk), [Tools](#tools), [Custom Providers](#custom-providers)

## Channels
Each channel starts automatically when its config section exists (unless `enabled: false`).

### DM and Group Policies
- `pairing` (default): Unknown senders get pairing code; owner must approve
- `allowlist`: Only senders in `allowFrom`
- `open`: Allow all DMs (requires `allowFrom: ["*"]`)
- `disabled`: Ignore all DMs

- `allowlist` (default): Only groups matching configured allowlist
- `open`: Bypass group allowlists (mention-gating still applies)
- `disabled`: Block all group messages

### WhatsApp
```json5
{
 channels: {
 whatsapp: {
 dmPolicy: "pairing", // pairing | allowlist | open | disabled
 allowFrom: ["+15555550123", "+447700900123"],
 textChunkLimit: 4000,
 chunkMode: "length", // length | newline
 mediaMaxMb: 50,
 sendReadReceipts: true, // blue ticks
 groups: {
 "*": { requireMention: true },
 },
 groupPolicy: "allowlist",
 groupAllowFrom: ["+15551234567"],
 web: {
 enabled: true,
 heartbeatSeconds: 60,
 reconnect: {
 initialMs: 2000,
 maxMs: 120000,
 factor: 1.4,
 jitter: 0.2,
 maxAttempts: 0,
}
```

**Multi-account WhatsApp:**
 accounts: {
 default: {},
 personal: {},
 biz: {
 // Per-account overrides
 sendReadReceipts: false,
 dmPolicy: "allowlist",
 allowFrom: ["+15555550000"],

### Telegram
telegram: {
 botToken: "your-bot-token",
 dmPolicy: "pairing",
 allowFrom: ["tg:123456789"],
 "-1001234567890": {
 allowFrom: ["@admin"],
 systemPrompt: "Keep answers brief.",
 topics: {
 "99": {
 requireMention: false,
 skills: ["search"],
 systemPrompt: "Stay on topic.",
 customCommands: [
 { command: "backup", description: "Git backup" },
 { command: "generate", description: "Create an image" },
 ],
 historyLimit: 50,
 replyToMode: "first", // off | first | all
 linkPreview: true,
 streamMode: "partial", // off | partial | block
 draftChunk: {
 minChars: 200,
 maxChars: 800,
 breakPreference: "paragraph", // paragraph | newline | sentence
 actions: { reactions: true, sendMessage: true