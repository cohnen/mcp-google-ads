# OpenClaw Docs Fetcher Skill
This skill fetches OpenClaw documentation on demand.

## Usage
```
/docs [page]

### Available Pages
`config-reference`, Description=Complete field-by-field config reference, URL=https://docs.openclaw.ai/gateway/configuration-reference
`configuration`, Description=Task-oriented configuration overview, URL=https://docs.openclaw.ai/gateway/configuration
`configuration-examples`, Description=Common patterns and starter configs, URL=https://docs.openclaw.ai/gateway/configuration-examples
`multi-agent`, Description=Multi-agent routing and bindings, URL=https://docs.openclaw.ai/concepts/multi-agent
`agent-workspace`, Description=Workspace structure and files, URL=https://docs.openclaw.ai/gateway/agent-workspace
`channels`, Description=All channel configs, URL=https://docs.openclaw.ai/gateway/configuration-reference#channels
`whatsapp`, Description=WhatsApp-specific config, URL=https://docs.openclaw.ai/gateway/configuration-reference#whatsapp
`discord`, Description=Discord-specific config, URL=https://docs.openclaw.ai/gateway/configuration-reference#discord
`telegram`, Description=Telegram-specific config, URL=https://docs.openclaw.ai/gateway/configuration-reference#telegram
`slack`, Description=Slack-specific config, URL=https://docs.openclaw.ai/gateway/configuration-reference#slack
`models`, Description=Model configuration, URL=https://docs.openclaw.ai/gateway/configuration-reference#agent-defaults
`image-model`, Description=Vision/image models, URL=https://docs.openclaw.ai/gateway/configuration-reference#agentsdefaultsimage
`tools`, Description=Tool permissions, URL=https://docs.openclaw.ai/tools/
`tool-profiles`, Description=Tool profiles reference, URL=https://docs.openclaw.ai/gateway/configuration-reference#tools
`sessions`, Description=Session management, URL=https://docs.openclaw.ai/gateway/configuration-reference#session
`skills`, Description=Creating custom skills, URL=https://docs.openclaw.ai/skills/
`sandbox`, Description=Docker sandboxing, URL=https://docs.openclaw.ai/gateway/sandboxing
`heartbeat`, Description=Heartbeat configuration, URL=https://docs.openclaw.ai/gateway/configuration-reference#agentsdefaultsheartbeat
`bindings`, Description=Agent bindings, URL=https://docs.openclaw.ai/concepts/multi-agent#bindings
`troubleshooting`, Description=Common issues, URL=https://docs.openclaw.ai/troubleshooting/

## Examples
/docs config-reference
/docs multi-agent
/docs discord
/docs image-model
/docs bindings

## Quick Reference

### Config File Location
~/.openclaw/openclaw.json

### Key Config Sections
- `channels` - Channel configurations
- `agents.defaults` - Default agent settings
- `agents.list` - Individual agent configs
- `bindings` - Agent routing rules
- `models` - Model catalog
- `tools` - Tool permissions

### Model Aliases
- `opus`: anthropic/claude-opus-4-6, `sonnet`: anthropic/claude-sonnet-4-5, `gpt`: openai/gpt-4.1, `gemini-flash`: google/gemini-2.5-flash

### Tool Profiles
- `minimal`: session_status only
- `coding`: fs, runtime, sessions, memory, image
- `messaging`: messaging tools, sessions
- `full`: No restrictions

## Critical Rules
1. **NEVER edit config directly** - Always use scripts in skills/config-manager/
2. **Backup before changes** - Always run backup.sh first
3. **Validate after changes** - Run `openclaw doctor` to verify
4. **Restart gateway** - After config changes: `pkill -f openclaw-gateway && cd /Users/clawdbot/openclaw-install && openclaw gateway &`
5. **Check bindings first** - When routing issues, verify bindings section