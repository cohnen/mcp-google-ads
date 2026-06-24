# Task Queue from CoS (Chief of Staff)
*Last updated: 2026-02-27 22:02 CST*

## Pending Tasks

### 1. QMD Embed Cron (PRIORITY)
Add to `/Users/clawdbot/.openclaw/cron/jobs.json`:
- agentId: `chief-of-staff`
- name: `QMD Embed Index Refresh`
- enabled: true
- schedule: `*/15 * * * *`, tz: `America/Mexico_City`
- sessionTarget: `isolated`, wakeMode: `now`
- payload: kind: `agentTurn`, timeoutSeconds: 120, model: `google/gemini-3-flash-preview`
- message: `Run: /Users/clawdbot/.bun/bin/qmd embed /Users/clawdbot/clawd --silent. Reply NO_REPLY when done.`
- delivery: none

### 2. QMD Enable on All Agents
Add to `config/defaults.json` under `agents.defaults`:
```json
"memory": {
 "backend": "qmd",
 "scope": { "default": "allow" }
}
```

### 3. Memory Flush Cron
- name: `Memory Flush — Conversation to Daily Log`
- payload: kind: `agentTurn`, timeoutSeconds: 90, model: `google/gemini-3-flash-preview`
- message: `Silent memory flush. Read memory/conversations/$(date +%Y-%m-%d).jsonl. Extract what matters. Append bullets to memory/$(date +%Y-%m-%d).md under ## Conversation Digest [HH:MM]. Max 5 bullets, under 15 words each. Reply NO_REPLY.`

### 4. Conversations Folder in QMD Index
The conversation-logger hook writes to `{workspace}/memory/conversations/YYYY-MM-DD.jsonl`. Update QMD config so this folder is indexed. Check `~/.cache/qmd/` for config location.

### 5. Sessions Visibility Fix (BONUS)
Set `tools.sessions.visibility = "all"` so CoS can use sessions_send to reach other agents directly — fixes the root cause of this whole problem.