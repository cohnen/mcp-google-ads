# Kimaki Kanban

SQLite-backed multi-agent task board for Kimaki/Opencode with **brand-agnostic workflow templates**.

This ports the useful part of Hermes Kanban — durable tasks, dependency links, task events, retries, and a visual board — while replacing Hermes workers with fast Kimaki/Opencode agents. Templates let you define reusable multi-step workflows once and stamp them per brand.

## Why

Hermes has a strong kanban design, but in practice the agent runtime is slow and token-heavy. Kimaki/Opencode produces much higher throughput. This package keeps the board and dashboard, swaps the execution engine, and adds templated workflows so agents can stamp production-ready DAGs for any brand without manual task creation.

## Features

- `tasks` table with `triage`, `todo`, `ready`, `running`, `blocked`, `done`, `archived`
- `task_links` dependency graph: child tasks promote when parents complete
- `task_events` append-only audit trail
- `task_runs` attempt history with circuit breaker support
- **Workflow templates**: brand-agnostic YAML DAGs with `{{variable}}` interpolation
- **`kanban stamp`**: one command to instantiate a template for any tenant
- CLI: create, list, show, complete, block, unblock, comment, link, templates, stamp
- Dispatcher: polls `ready` tasks and spawns Kimaki workers
- Dashboard: local browser board at `http://127.0.0.1:4717`
- Worker skill: `skills/kanban/SKILL.md`

## Quick Start

```bash
bun install
bun src/cli.mjs init

# List available workflow templates
bun src/cli.mjs templates --details

# Stamp a template for a specific brand
bun src/cli.mjs stamp blog-social-campaign \
  --var topic="solar chargers" \
  --var tenant=nomadixgear \
  --var audience=campers

# Start the dispatcher to execute tasks
bun src/dispatcher.mjs --interval 30 --workdir /path/to/project --channel <id> --agent general
```

## CLI Reference

```bash
kanban init [--db path]
kanban create "title" [--body text] [--assignee name] [--tenant name] [--skill a,b] [--parent id,id]
kanban list [--status ready] [--assignee name] [--tenant name]
kanban show <task_id>
kanban complete <task_id> --summary text
kanban block <task_id> --reason text
kanban unblock <task_id>
kanban promote <task_id> [--assignee name] [--skill a,b] [--body text]
kanban assign <task_id> --assignee name [--skill a,b]
kanban status <task_id> --status <status>
kanban comment <task_id> --body text [--author name]
kanban link <parent_id> <child_id>
kanban archive <task_id>
kanban stats
kanban ready

# Template commands
kanban templates [--details]
kanban stamp <template-name> --var key=value [--var ...] [--tenant name]
kanban stamp-help
```

## Workflow Templates

Templates are brand-agnostic YAML files that define a DAG of tasks with skills, dependencies, and variable placeholders. You stamp a template for a specific brand by providing variable values — the system creates all tasks in the DB with correct dependency links.

### Listing Templates

```bash
# Short list
bun src/cli.mjs templates

# Full details with variables and task DAG
bun src/cli.mjs templates --details
```

### Stamping a Template

```bash
bun src/cli.mjs stamp <template-name> --var key=value [--var ...]
```

The `template-name` can be a file from `templates/` (without `.yaml` extension) or a full path.

Examples:

```bash
# Blog campaign
bun src/cli.mjs stamp blog-social-campaign \
  --var topic="solar chargers" \
  --var tenant=nomadixgear \
  --var audience=campers

# Product launch
bun src/cli.mjs stamp product-launch \
  --var product="HyperFrames" \
  --var tenant=aiwithjai \
  --var vertical="developer tools"

# B2B outreach
bun src/cli.mjs stamp b2b-outreach \
  --var vertical=resorts \
  --var tenant=nomadixgear \
  --var region=Caribbean

# SEO silo
bun src/cli.mjs stamp seo-silo \
  --var seed_keyword="solar chargers" \
  --var tenant=nomadixgear \
  --var page_count=30
```

### Building a New Template

Create a YAML file in `templates/`:

```yaml
name: My Workflow
description: What this workflow does

variables:
  - name: topic
    required: true
    description: The main topic or focus
  - name: tenant
    required: true
    description: Brand/project tenant name
  - name: audience
    default: general
    description: Target audience

tasks:
  - id: step_one
    title: "Step 1: {{topic}}"
    assignee: researcher
    skills: [keyword-research]
    priority: 3
    body: |
      Research {{topic}} for {{audience}}.
      Save output to the brand's content directory.

  - id: step_two
    title: "Step 2: {{topic}}"
    assignee: writer
    skills: [Publishing Blog Articles]
    parents: [step_one]
    priority: 2
    body: |
      Use the research from step_one to write about {{topic}}.
```

**Template rules:**

1. **Variables** — Use `{{variable_name}}` in `title` and `body` fields. Required variables MUST be provided when stamping. Optional variables fall back to `default`.
2. **Task IDs** — Must be unique within the template. These are logical IDs; the DB assigns real IDs (`t_xxxxxxxx`).
3. **Dependencies** — Use `parents: [task_id]` to create dependency links. Child tasks start as `todo` and auto-promote to `ready` when all parents complete.
4. **Skills** — List skill names from `~/.claude/skills/` or the agent's `available_skills`. The worker agent loads these when executing the task.
5. **Assignees** — Logical role names (researcher, writer, social, etc.). The dispatcher maps these to agent sessions.
6. **Body** — This is the prompt sent to the worker agent. Be specific: what to produce, where to save it, what to reference from parent tasks.
7. **Tenant** — The `tenant` variable namespaces tasks per brand. Include it as required in most templates.

### Execution Flow

```
stamp → creates tasks in DB
         root tasks → "ready"
         child tasks → "todo"

dispatcher polls "ready" tasks
         → spawns Kimaki worker session
         → worker completes task
         → child tasks auto-promote to "ready"
         → next dispatch tick picks them up
         → repeat until all done or blocked
```

## Dashboard

```bash
bun src/server.mjs
open http://127.0.0.1:4717
```

The dashboard is intentionally dependency-light: a Fastify JSON API plus one static HTML file.

## Dispatcher

```bash
bun src/dispatcher.mjs --interval 30 --workdir /path/to/project --channel <discord-channel-id> --user <discord-user-id> --agent general
```

The dispatcher:

- Finds tasks with `status='ready'` and an `assignee`
- Skips tasks whose parents are not `done`
- Marks the task `running`
- Spawns `kimaki send` with the kanban task context, creating a Discord worker thread
- If the worker exits without completing/blocking the task, records a failure and retries until `max_retries`

## Stall Detector

```bash
bun src/stall-detector.mjs --once
# or continuous:
bun src/stall-detector.mjs
```

Detects tasks stuck in `running` with no session activity and resets them to `ready` so the dispatcher can retry.

## Agent Quick Reference

Run `kanban stamp-help` in any agent session for the full guide. Key commands:

| Command | Purpose |
|---------|---------|
| `kanban templates` | List available workflow templates |
| `kanban templates --details` | Show variables + task DAG for each template |
| `kanban stamp <name> --var k=v` | Instantiate a workflow for a tenant |
| `kanban list --tenant X` | See all tasks for a tenant |
| `kanban show <id>` | Inspect a task with deps, events, runs |
| `kanban complete <id> --summary "..."` | Mark task done (promotes children) |
| `kanban block <id> --reason "..."` | Block a task needing human input |
| `kanban stamp-help` | Full agent guide for building + running templates |

## Included Templates

| Template | Tasks | Description |
|----------|-------|-------------|
| `blog-social-campaign` | 3 | Research (keywords + Reddit pain + PAA) → AEO triplet publish → multi-platform distribution |
| `ai-visibility-sprint` | 5 | AI citation audit → gap analysis → content overhaul → distribute → weekly tracking setup |
| `product-launch` | 4 | Positioning → launch assets → directory listings + social announcement |
| `b2b-outreach` | 4 | Lead scraping → deep research → email crafting → send (human gate) |
| `seo-silo` | 4 | Keyword silo → hub pages → spoke pages → off-page link building |

## Project Structure

```
kimaki-kanban/
├── templates/              # Brand-agnostic workflow YAML files
│   ├── blog-social-campaign.yaml
│   ├── product-launch.yaml
│   ├── b2b-outreach.yaml
│   └── seo-silo.yaml
├── src/
│   ├── kanban.mjs          # SQLite DB layer (tasks, links, events, runs)
│   ├── stamp.mjs           # Template parser + stamping engine
│   ├── cli.mjs             # CLI entry point (all commands)
│   ├── dispatcher.mjs      # Polls ready tasks → spawns kimaki workers
│   ├── stall-detector.mjs  # Revives stuck running tasks
│   ├── server.mjs          # Dashboard HTTP server
│   └── kanban.test.mjs     # Test suite
├── skills/
│   └── kanban/SKILL.md     # Worker agent skill
└── dashboard/
    └── index.html          # Visual board UI
```

## PR Integration Plan

For upstreaming into `remorses/kimaki`, this should become:

- `src/kanban/kanban.ts` — DB layer
- `src/kanban/stamp.ts` — Template engine
- `src/cli-commands/kanban.ts` — CLI command
- `src/kanban/dispatcher.ts` — worker dispatcher
- `src/kanban/dashboard.ts` — local dashboard route/server
- `skills/kanban/SKILL.md` — worker procedural memory

The first PR should keep it opt-in and local-only. No Discord side effects, no external publishing, no config migration.
