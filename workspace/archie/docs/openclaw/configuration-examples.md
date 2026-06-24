# Configuration Examples
Examples aligned with the current config schema.

## Quick Start

### Absolute minimum
```json5
{
 agent: { workspace: "~/.openclaw/workspace" },
 channels: { whatsapp: { allowFrom: ["+15555550123"] } },
}
```

### Recommended starter
identity: {
 name: "Clawd",
 theme: "helpful assistant",
 emoji: "",
 },
 agent: {
 workspace: "~/.openclaw/workspace",
 model: { primary: "anthropic/claude-sonnet-4-5" },
 channels: {
 whatsapp: {
 allowFrom: ["+15555550123"],
 groups: { "*": { requireMention: true } },

## Common Patterns

### Multi-platform setup
whatsapp: { allowFrom: ["+15555550123"] },
 telegram: {
 enabled: true,
 botToken: "YOUR_TOKEN",
 allowFrom: ["123456789"],
 discord: {
 token: "YOUR_TOKEN",
 dm: { allowFrom: ["yourname"] },

### Secure DM mode (multi-user)
session: { dmScope: "per-channel-peer" },
 dmPolicy: "allowlist",
 allowFrom: ["+15555550123", "+15555550124"],

### OAuth with API key failover
auth: {
 profiles: {
 "anthropic:subscription": {
 provider: "anthropic",
 mode: "oauth",
 email: "me@example.com",
 "anthropic:api": {
 mode: "api_key",
 order: {
 anthropic: ["anthropic:subscription", "anthropic:api"],

### Work bot (restricted access)
name: "WorkBot",
 theme: "professional assistant",
 workspace: "~/work-openclaw",
 elevated: { enabled: false },
 slack: {
 botToken: "xoxb-...",
 "#engineering": { allow: true, requireMention: true },