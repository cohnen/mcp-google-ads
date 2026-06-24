---
archived_at: 2026-05-18T01:07:50.634Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-10.md::3
original_path: /Users/clawdbot/clawd/memory/2026-03-10.md
lifecycle: archived
---

### Paperclip Configuration
- Mode: embedded-postgres (local, no external DB required)
- Deployment: local_trusted (private, loopback-only access)
- Server: http://127.0.0.1:3100
- API: http://127.0.0.1:3100/api
- Database: /Users/clawdbot/.paperclip/instances/default/db (port 54329)
- Config: /Users/clawdbot/.paperclip/instances/default/config.json
- Secrets: /Users/clawdbot/.paperclip/instances/default/secrets/master.key (local encrypted)
- Storage: /Users/clawdbot/.paperclip/instances/default/data/storage
- Logs: /Users/clawdbot/.paperclip/instances/default/logs
- Backups: Every 60 minutes, keep 30 days
- Heartbeat: Enabled (30,000ms)

### Learnings
- `npx paperclipai onboard --yes` works when direct npx commands were failing (likely version issue)
- Paperclip uses org charts, budgets, governance, and goal alignment - not just another chatbot
- Paperclip ORCHESTRATES agents (like OpenClaw) instead of replacing them
- "If OpenClaw is an employee, Paperclip is the company"

### Next Steps
- Configure OpenClaw agents to send heartbeats to Paperclip
- Set up org structure (CEO, CTO, engineers, marketers)
- Define company goals and budgets per agent
- Test agent delegation and task assignment through Paperclip UI

## Session Memory Flush — 8:43 PM CST

### Key Decisions
- Flushed context to memory due to disk usage at 59% (threshold: 50%)

### Actions Taken
- Checked system status for heartbeat check
- Discovered new error: Self-Critique cron job failed at 8:25 PM CST
- Investigated gateway logs but no detailed error messages found for Self-Critique job

### New Issue Identified
- **Self-Critique cron job error**
  - Job: Self-Critique — Every 4 Hours
  - Last run: 8:25 PM CST
