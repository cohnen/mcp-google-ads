# Multi-Agent Routing
Goal: multiple *isolated* agents (separate workspace + agentDir + sessions), plus multiple channel accounts in one Gateway.

## What is "one agent"?
An **agent** is a fully scoped brain with its own:

- **Workspace** — files, AGENTS.md/SOUL.md/USER.md, local notes
- **State directory** (`agentDir`) for auth profiles, model registry
- **Session store** — chat history + routing state

Auth profiles are **per-agent**:

```
~/.openclaw/agents/<agentId>/agent/auth-profiles.json

## Quick Start
```bash

# Create each agent workspace
openclaw agents add coding
openclaw agents add social

# Verify
openclaw agents list --bindings

## Routing Rules
Bindings are **deterministic** — most specific wins:

1. `peer` match (exact DM/group/channel id)
2. `parentPeer` match
3. `guildId + roles`
4. `guildId`
5. `teamId`
6. `accountId` match
7. `accountId: "*"` (channel-wide)
8. Default agent

## Examples

### One WhatsApp number, multiple people (DM split)
```json5
{
 bindings: [
 agentId: "alex",
 match: { channel: "whatsapp", peer: { kind: "direct", id: "+15551230001" } },
 },
 agentId: "mia",
 match: { channel: "whatsapp", peer: { kind: "direct", id: "+15551230002" } },
 ],
}

### Same channel, one peer to Opus
agentId: "opus",
 match: { channel: "whatsapp", peer: { kind: "direct", id: "+15551234567" } },
 { agentId: "chat", match: { channel: "whatsapp" } },

### Family agent bound to WhatsApp group
agents: {
 list: [
 id: "family",
 workspace: "~/.openclaw/workspace-family",
 groupChat: {
 mentionPatterns: ["@family", "@familybot"],
 tools: {
 allow: ["exec", "read", "sessions_list"],
 deny: ["write", "edit", "browser", "canvas"],
 agentId: "family",
 match: {
 channel: "whatsapp",
 peer: { kind: "group", id: "120363999999999999@g.us" },

---
*Source: docs.openclaw.ai/concepts/multi-agent.md*