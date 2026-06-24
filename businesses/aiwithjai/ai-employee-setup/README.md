# AI Employee Setup — Blueprint Library

Pre-built AI employee blueprints + operational scaffolding for **48-hour delivery**.

This is the system behind the $10K-$25K AI Employee Setup engagement. It extends the `premade-starter-agents` pack with service-delivery scaffolding: standardized kickoff, crash protection, monitoring, and deployment templates.

## What's Included

### 4 Role Blueprints

| Blueprint | Primary Job | Deployment | Channel |
|-----------|-------------|------------|---------|
| **Customer Support Agent** | Resolve issues, escalate what you can't fix | Always-on | `ai-support` |
| **Lead Qualifier Agent** | Score, enrich, route leads to sales | Scheduled (30min) | `ai-leads` |
| **Research Analyst Agent** | Sourced decision briefs with recommendations | On-demand | `ai-research` |
| **Data Entry Agent** | Extract, transform, load data. Zero hallucinated fields | Scheduled (3x/day) | `ai-data-entry` |

Each blueprint includes:
- Agent instructions with operating rules and default workflow
- Crash protection config (fallback responses, error cooldown, max errors)
- Monitoring config (metrics, daily summary fields, health check interval)
- Deployment config (worker type, scaling, memory, timeout, env vars)

### Kickoff System

- **5 Questions** — every answer maps directly to a config field
- **Config Sheet Template** — one-page client sign-off document with all mapped fields

### Crash Protection

- **Fallback Responses** — per-blueprint messages for errors, rate limits, system down
- **Kill Switch** — 4 activation methods (env var, API, Slack, dashboard) + auto-kill triggers
- **Daily Summary Template** — structured report delivered to escalation channel

### 14-Day Monitoring

- **14-Day Checklist** — shadow mode → guided autonomy → full operation → validation
- **Health Check Script** — checks agent response, kill switch, error rate, env, memory

### Cloud Deployment

- **Worker Environment Template** — opencode.json with deployment notes
- **Deploy Script** — one command to scaffold a customer workspace from any blueprint

## Quick Start

```bash
cd businesses/aiwithjai/ai-employee-setup

# Deploy a single blueprint
./deployment/deploy.sh support-agent ~/client-workspace

# Or deploy from the install script
./install.sh ~/my-ai-employee
```

## 48-Hour Delivery Flow

```
Hour 0-1:   Kickoff call (5 questions → config sheet)
Hour 1-4:   Deploy blueprint + customize from config sheet
Hour 4-8:   Connect integrations, seed memory, test kill switch
Hour 8-12:  Shadow mode (agent runs, drafts only, no auto-send)
Hour 12-24: Guided autonomy (approved auto-sends, monitor metrics)
Hour 24-48: Full operation + handoff to 14-day monitoring
```

## Directory Structure

```
ai-employee-setup/
├── manifest.json              Blueprint registry
├── README.md                  This file
├── install.sh                 One-command install
├── blueprints/                4 role blueprints (JSON)
│   ├── support-agent.json
│   ├── lead-qualifier.json
│   ├── research-analyst.json
│   └── data-entry.json
├── kickoff/                   Standardized kickoff system
│   ├── 5-questions.md
│   └── config-sheet.template.md
├── deployment/                Cloud deployment
│   ├── worker-env.template.json
│   └── deploy.sh
├── crash-protection/          Fallback + kill switch + summaries
│   ├── fallback-responses.json
│   ├── kill-switch.md
│   └── daily-summary.template.md
├── monitoring/                14-day test period
│   ├── 14-day-checklist.md
│   └── health-check.sh
└── scripts/                   Utility scripts
```

## Relationship to Premade Starter Agents

The `premade-starter-agents` pack (5 agents, $29 product) is the self-serve DIY product. This blueprint library is the **service-delivery system** used when a client pays $10K-$25K for a custom AI employee setup. Same runtime (Kimaki + Inkstone + Discord), different depth:

| | Premade Starters | AI Employee Setup |
|--|--|--|
| **Price** | $29 (DIY) | $10K-$25K (done-for-you) |
| **Agents** | 5 prebuilt | 4 blueprints, customized per client |
| **Kickoff** | Self-serve checklist | 5-question call + config sheet |
| **Crash protection** | Basic | Full (fallback, kill switch, daily summary) |
| **Monitoring** | None | 14-day test period + health checks |
| **Deployment** | Manual | Scripted deploy + cloud templates |
