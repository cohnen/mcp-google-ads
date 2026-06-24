# Hermes Kanban CMO Pipeline

Automated business development pipeline using Hermes Agent's Kanban board + the CMO skill system.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    ORCHESTRATOR (cmo-orchestrator)               │
│  Reads brand/ context, creates tasks with deps, monitors board  │
└──────────┬──────────┬──────────┬──────────┬─────────────────────┘
           │          │          │          │
     ┌─────▼────┐ ┌──▼─────┐ ┌─▼──────┐ ┌▼──────────┐
     │brand-voice│ │research│ │position│ │ copywriter │
     │  worker   │ │ worker │ │ worker │ │  worker    │
     └───────────┘ └────────┘ └────────┘ └────────────┘
                                          ┌────────────┐
                                          │distributor  │
                                          │  worker     │
                                          └────────────┘
```

## Pipeline Phases

**Phase 1 — Foundation** (parallel, no deps)
- brand-voice → Extract/define brand voice
- audience-research → Build buyer personas
- competitive-intel → Map competitors + gaps

**Phase 2 — Strategy** (depends on Phase 1)
- positioning-angles → Find the angle (needs voice + audience + competitors)
- keyword-research → SEO keyword plan (needs positioning)
- pricing-strategy → Package pricing (needs competitors + positioning)

**Phase 3 — Content** (depends on Phase 2)
- seo-content → Landing page / article (needs positioning + keywords)
- direct-response-copy → Sales copy (needs positioning + pricing)
- email-sequences → Nurture flow (needs voice + positioning)

**Phase 4 — Distribution** (depends on Phase 3)
- social-campaign → Launch posts (needs content)
- typefully → X/threads (needs social content)

## Files

| File | Purpose |
|------|---------|
| `config/01-personalities.yaml` | Worker personality definitions for config.yaml |
| `config/02-kanban-settings.yaml` | Kanban dispatcher + board settings |
| `profiles/brand-voice-worker.md` | Brand voice specialist SOUL.md |
| `profiles/research-worker.md` | Research specialist SOUL.md |
| `profiles/positioning-worker.md` | Positioning specialist SOUL.md |
| `profiles/copywriter-worker.md` | Copywriter specialist SOUL.md |
| `profiles/distributor-worker.md` | Distribution specialist SOUL.md |
| `profiles/orchestrator.md` | CMO orchestrator SOUL.md |
| `skills/cmo-pipeline/SKILL.md` | Pipeline template skill for orchestrator |
| `scripts/bootstrap.sh` | One-command setup script |
| `scripts/launch-business.sh` | Launch a new business idea through the pipeline |

## Setup

```bash
# 1. Add personalities to Hermes config
hermes config edit  # paste contents of config/01-personalities.yaml into personalities: section

# 2. Create worker profile directories
bash scripts/bootstrap.sh

# 3. Initialize kanban board
hermes kanban init

# 4. Launch a business idea
bash scripts/launch-business.sh "AIWithJai consulting packages"
```

## Human Gates

These transitions auto-block for human review:
- After positioning-angles completes (must approve angle before content)
- After pricing-strategy completes (must approve pricing)
- Before social-campaign distributes (must approve posts)
- After email-sequences drafts (must approve sequence)
