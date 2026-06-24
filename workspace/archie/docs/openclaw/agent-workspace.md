# Agent Workspace
The workspace is the agent's home — the only working directory for file tools and workspace context.

## Default Location
- Default: `~/.openclaw/workspace`
- If `OPENCLAW_PROFILE` is set: `~/.openclaw/workspace-<profile>`

```json5
{
 agent: {
 workspace: "~/.openclaw/workspace",
 },
}
```

## Workspace File Map
`AGENTS.md`, Purpose=Operating instructions, Loaded When=Every session
`SOUL.md`, Purpose=Persona, tone, boundaries, Loaded When=Every session
`USER.md`, Purpose=Who the user is, Loaded When=Every session
`IDENTITY.md`, Purpose=Agent name, emoji, vibe, Loaded When=Every session
`TOOLS.md`, Purpose=Local tool notes, Loaded When=Every session
`HEARTBEAT.md`, Purpose=Heartbeat checklist, Loaded When=Every session
`BOOT.md`, Purpose=Startup checklist, Loaded When=On restart
`memory/YYYY-MM-DD.md`, Purpose=Daily memory log, Loaded When=On demand
`MEMORY.md`, Purpose=Curated long-term memory, Loaded When=Main session only

## What is NOT in the workspace
- `~/.openclaw/openclaw.json` (config)
- `~/.openclaw/credentials/` (OAuth tokens, API keys)
- `~/.openclaw/agents/<agentId>/sessions/` (session transcripts)
- `~/.openclaw/skills/` (managed skills)

## Git Backup (Recommended)
```bash
cd ~/.openclaw/workspace
git init
git add AGENTS.md SOUL.md TOOLS.md IDENTITY.md USER.md HEARTBEAT.md memory/
git commit -m "Add agent workspace"

## Moving Workspaces
1. Clone repo to desired path
2. Set `agents.defaults.workspace` in `openclaw.json`
3. Run `openclaw setup --workspace <path>` to seed missing files

---
*Source: docs.openclaw.ai/concepts/agent-workspace.md*