---
name: cmo-pipeline
description: >
  Automated business development pipeline. Takes a raw business idea through
  Foundation → Strategy → Content → Distribution using specialist kanban workers.
  Triggered by "launch business idea", "develop business", "cmo pipeline", "business pipeline".
version: 1.0.0
metadata:
  hermes:
    tags: [marketing, business, automation, pipeline, cmo]
    category: marketing
---

# CMO Pipeline — Automated Business Development

## When to Use
Trigger this skill when:
- User says "launch [business idea]"
- User says "develop [product/service] marketing"
- User says "cmo pipeline [idea]"
- A triage task contains a new business or product idea

## Prerequisites
- Kanban board initialized (`hermes kanban init`)
- Worker personalities configured in `config.yaml`
- Brand directory exists at workspace root (`brand/`)
- Gateway running (`hermes gateway start`)

## Pipeline Template

### Input Required
- **Business idea** (1-3 sentences)
- **Existing brand URL** (optional, for voice extraction)
- **Target market hint** (optional, e.g., "B2B SaaS", "DTC consumer")

### Phase 1: Foundation (Duration: ~30 min)

Create these tasks in parallel via `kanban_create`:

| Task | Assignee | Skills | Output |
|------|----------|--------|--------|
| Extract brand voice | brand-voice | brand-voice | brand/voice-profile.md |
| Build audience profile | research | audience-research | brand/audience.md |
| Competitive analysis | research | competitive-intel | brand/competitors.md |

No dependencies between these — all three run simultaneously.

**Completion trigger**: All 3 tasks reach `done` status.

### Phase 2: Strategy (Duration: ~45 min)

Create these tasks with Phase 1 parents:

| Task | Assignee | Skills | Depends On | Human Gate |
|------|----------|--------|------------|------------|
| Positioning angles | positioning | positioning-angles | All Phase 1 | **YES** |
| Keyword plan | keyword-strategist | keyword-research | Positioning | No |
| Pricing strategy | pricing | pricing-strategy | Competitors + Positioning | **YES** |

**Human gates**: Positioning worker auto-blocks. You unblock only after human confirms chosen angle.

**Completion trigger**: All 3 tasks reach `done` AND human has approved positioning + pricing.

### Phase 3: Content (Duration: ~60 min)

Create these tasks with Phase 2 parents:

| Task | Assignee | Skills | Depends On |
|------|----------|--------|------------|
| Landing page copy | copywriter | direct-response-copy | Positioning + Keywords + Pricing |
| Email nurture sequence | copywriter | email-sequences | Voice + Positioning |
| SEO pillar article | seo-writer | seo-content | Keywords + Positioning |

**Completion trigger**: All 3 tasks reach `done`.

### Phase 4: Distribution (Duration: ~20 min)

| Task | Assignee | Skills | Depends On | Human Gate |
|------|----------|--------|------------|------------|
| Social launch campaign | distributor | social-campaign | All Phase 3 | **YES** |

**Human gate**: Distributor auto-blocks before publishing. Human approves final posts.

## Orchestrator Instructions

When this skill is loaded:

1. Read the business idea from the task body
2. Check if `brand/` directory has any existing assets
3. If existing assets found, skip completed phases
4. Create Phase 1 tasks immediately
5. Enter monitoring loop — check board every 30 seconds
6. When a phase completes, create the next phase's tasks
7. At human gates, comment the task with a clear summary and wait for unblock
8. When Phase 4 completes, call `kanban_complete` with full pipeline summary

## Example Invocation

```
hermes kanban create "Launch AIWithJai consulting packages — 1:1 AI strategy sessions for small business owners" \
  --assignee cmo-orchestrator \
  --skill cmo-pipeline \
  --body "Business idea: AI consulting packages targeting small business owners who want to implement AI but don't know where to start. Three tiers: Audit ($500), Roadmap ($1500), Implementation ($5000). Existing brand: x.com/AIwithJai. Market: B2B services, English-speaking, 10-50 employee companies."
```

## Error Recovery

| Scenario | Action |
|----------|--------|
| Worker gives_up | Read error, add guidance comment, unblock for retry |
| Worker blocked for info | Provide info via comment, unblock |
| Low quality output | Comment with specific improvements, unblock |
| Missing dependencies | Create missing tasks, link as parents |
| Phase stalled >2 hours | Escalate to human via block with status summary |
