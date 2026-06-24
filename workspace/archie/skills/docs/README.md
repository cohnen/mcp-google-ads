# OpenClaw Docs Fetcher Skill
This skill fetches OpenClaw documentation on demand.

## Usage
```
/docs [page]

### Available Pages
- `config-reference`: Complete field-by-field config reference
- `configuration`: Task-oriented configuration overview
- `multi-agent`: Multi-agent routing and bindings
- `agent-workspace`: Workspace structure and files
- `channels`: Channel configuration (WhatsApp, Discord, etc.)
- `models`: Model configuration and aliases
- `tools`: Tool permissions and profiles
- `sessions`: Session management
- `skills`: Creating custom skills
- `sandbox`: Docker sandboxing
- `troubleshooting`: Common issues and fixes
- `all`: Full documentation index

## Examples
/docs config-reference
/docs multi-agent
/docs channels

## Direct URLs
- Main docs: https://docs.openclaw.ai/, Config reference: https://docs.openclaw.ai/gateway/configuration-reference, Multi-agent: https://docs.openclaw.ai/concepts/multi-agent, Agent workspace: https://docs.openclaw.ai/gateway/agent-workspace, Skills: https://docs.openclaw.ai/skills/

## Best Practices
1. **Check docs before making config changes** - Always verify correct field names
2. **Use the index** - `/docs all` shows all available pages
3. **Bookmark common pages** - config-reference, multi-agent, and tools are most used
4. **Validate JSON** - Always verify config after changes with `openclaw doctor`
5. **Backup before changes** - Use the backup script before any modification