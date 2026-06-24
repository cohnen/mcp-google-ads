# ORG.md — Organizational Protocols

> **Purpose**: Single source of truth for how this organization's file system works. Every agent reads this before touching shared folders.
> **Last updated**: 2026-05-25

---

## The Folder System

```
/Users/clawdbot/clawd/
├── businesses/              ← ALL business/project data lives here
│   ├── nomadixgear-sa/      ← Legal entity (company level)
│   │   ├── evergreen.md     ← Company bible (shared decisions, contacts, product line)
│   │   ├── operations/      ← Cross-brand ops: CRM, bookkeeping, shipping
│   │   │   └── evergreen.md
│   │   ├── enchantents/     ← Brand: B2B resort outreach
│   │   │   ├── evergreen.md
│   │   │   ├── funnels/     ← Conversion funnels for this brand
│   │   │   └── prospecting/ ← Sub-project with its own pipeline, scripts, data
│   │   ├── nomadixgear/     ← Brand: DTC consumer
│   │   │   ├── evergreen.md
│   │   │   └── funnels/     ← Conversion funnels for this brand
│   │   └── {new-brand}/     ← New brands/projects go here
│   ├── aiwithjai/           ← Personal brand / media business
│   │   ├── evergreen.md
│   │   └── funnels/         ← Conversion funnels for this brand
│   ├── madamgroovy/         ← Spiritual guidance brand
│   │   ├── evergreen.md
│   │   ├── tasks.md
│   │   ├── brand-assets/    ← ICP profiles, brand assets
│   │   ├── content/         ← Blog articles, research, social
│   │   └── funnels/         ← Conversion funnels (J, K, L, M)
│   ├── maps-landing-service/← Standalone project
│   │   ├── evergreen.md
│   │   └── tasks.md
│   ├── natureshares/ ← Standalone project: tokenized conservation real estate
│   │   ├── evergreen.md
│   │   ├── tasks.md
│   │   ├── brand-assets/ ← symlinked from newsletter project
│   │   ├── legal/ ← SA formation, token legal opinions
│   │   ├── tokenization/ ← smart contracts, platform research
│   │   ├── conservation/ ← impact metrics, forest health
│   │   ├── operations/ ← property management, maintenance
│   │   └── investor-relations/ ← pitch deck, financial projections
│   └── {entity}/ ← New entities get their own top-level folder
├── workspace/               ← Agent workspaces (one per agent)
├── agents/                  ← Agent configs and sub-agent workspaces
├── config/                  ← System configuration (gateway, bindings, tools)
├── content/                 ← Content assets (scripts, media projects)
├── skills/                  ← Reusable skills (hooks, tools, patterns)
└── memory/                  ← Session logs, daily notes

/Users/Shared/nomadixgear/   ← Nomadixgear operations hub (separate from businesses/)
├── AGENTS.md                ← Atlas (CEO orchestrator) rules
├── agents/                  ← Sub-agent workspaces
│   ├── sales-agent/         ← Skye (sales executive)
│   ├── research-agent/      ← Mira (research)
│   ├── ops-agent/           ← Tito (operations)
│   ├── manufacturing-po/    ← Paco (purchase orders)
│   ├── bookkeeping-agent/   ← Conta (bookkeeping)
│   └── nomadixgear-whatsapp-bridge/ ← WhatsApp receipt bridge
├── clients/                 ← Per-client folders (research, comms, ops)
├── bookkeeping/             ← Zoho Books CLI, financial scripts
├── business-knowledge/      ← Product specs, pricing, competitive intel
├── data/                    ← CRM exports, lead data
└── scripts/                 ← Memory sync, global intelligence
```

---

## Three-Tier Hierarchy

**Company → Brand → Project**

1. **Company** (`nomadixgear-sa/`): Legal entity, shared concerns (contacts, product line, production, shipping). Everything shared across brands goes here.
2. **Brand** (`enchantents/`, `nomadixgear/`): Audience, voice, outreach. Brand-specific decisions live at this level. **Never duplicate** company-level info — reference the parent.
3. **Project/Sub-project** (`enchantents/prospecting/`): Specific initiatives with their own pipeline, scripts, and data.

**Rule**: Information lives at the HIGHEST level where it's still accurate. If it's true for all brands, it goes in the company evergreen. If it's brand-specific, it goes in the brand evergreen.

---

## Evergreen Protocol (MANDATORY)

**Before working on any business task:**

1. **Read the evergreen.md** for the relevant business/brand/project
2. **Read tasks.md** for current work status
3. **When in doubt**: Read the company-level evergreen first, then drill down

**After working on any business task:**

1. **Update tasks.md** — mark completed items, add new ones
2. **Update evergreen.md** if anything changed: decisions, state, contacts, lessons
3. **Never duplicate** information that already lives in a parent evergreen — reference it instead

### What goes in evergreen.md
- What this entity IS
- Current state (working / in progress / blocked / not started)
- Key decisions with rationale and dates
- Contacts specific to this entity
- File locations (where to find related docs)
- Hard rules and constraints

### What does NOT go in evergreen.md
- Step-by-step procedures → use `pipeline.md` or `sop/`
- Scripts → use `scripts/` folder
- Raw data → use `sources/` or `data/` folders
- Daily task logs → use `tasks.md`

### Stateful Tracking Systems (multi-agent safe)

Some workflows have **live state** outside a draft file. Any agent touching them must know which artifact is canonical.

| Workflow | Canonical live state | Supporting docs | Drafts / working files |
|----------|----------------------|-----------------|------------------------|
| Enchantents outreach | `outreach/thread-tracker.json` + `outreach/thread-tracker.md` | `businesses/nomadixgear-sa/enchantents/tasks.md`, `.../evergreen.md` | `outreach/drafts/*.md` |
| AIwithJai X posting | `businesses/aiwithjai/smm-automation/x-posting-queue/x-post-queue.db` | `businesses/aiwithjai/tasks.md`, `.../evergreen.md` | `threads/`, source markdown drafts |
| AIwithJai LinkedIn posting | `businesses/aiwithjai/smm-automation/linkedin-posting-queue/linkedin-post-queue.db` | `businesses/aiwithjai/tasks.md`, `.../evergreen.md` | queued source posts |
| AIwithJai Medium posting | `businesses/aiwithjai/smm-automation/medium-posting-queue/medium-post-queue.db` | `businesses/aiwithjai/tasks.md`, `.../evergreen.md` | queued source drafts |

**Rules:**
1. Live tracker / queue DB beats draft headers and memory.
2. `tasks.md` records decision/state for humans and agents; tracker/DB records operational reality.
3. If draft text disagrees with live state, verify the live state first and patch the docs.
4. Do not invent or reuse IDs across unrelated systems.
5. Preserve identity boundaries: Clawver and Kestrel/Kimaki can touch the same system, but they are not the same agent.
6. Keep glamping/commercial-tent leads separate from AIwithJai lead systems unless the lead is clearly no longer a tent buyer or there is a verified major AI pain point worth solving.

---

## Where Things Live

### Business knowledge & strategy
| What | Where |
|------|-------|
| Business evergreen docs | `/Users/clawdbot/clawd/businesses/{entity}/evergreen.md` |
| Business task lists | `/Users/clawdbot/clawd/businesses/{entity}/tasks.md` |
| Conversion funnels | `/Users/clawdbot/clawd/businesses/{entity}/funnels/{brand-prefix}-{name}.md` |
| Product specs & pricing | `/Users/Shared/nomadixgear/business-knowledge/` |
| Client research | `/Users/Shared/nomadixgear/clients/{name}/` |
| CRM exports | `/Users/Shared/nomadixgear/data/` |
| Enchantents prospecting | `/Users/clawdbot/clawd/businesses/nomadixgear-sa/enchantents/prospecting/` |

### Agent workspaces
| What | Where |
|------|-------|
| Clawd agent workspaces | `/Users/clawdbot/clawd/workspace/{agent}/` |
| Clawd sub-agent workspaces | `/Users/clawdbot/clawd/agents/{agent}/` |
| Nomadixgear agent workspaces | `/Users/Shared/nomadixgear/agents/{agent}/` |
| Agent memory | Each agent's `memory/` subfolder |
| Agent long-term memory | Each agent's `MEMORY.md` |

### Content & publishing
| What | Where |
|------|-------|
| Newsletter/publishing system | `/Users/Shared/clawd/newsletter/` |
| Content assets | `/Users/clawdbot/clawd/content/` |
| Brand content files | `/Users/Shared/clawd/newsletter/brands/{brand}/` |

### System config
| What | Where |
|------|-------|
| Gateway & agent config | `/Users/clawdbot/clawd/config/` |
| Skills | `/Users/clawdbot/clawd/skills/` |

---

## Write Permissions

### Who writes where

| Agent | Writes to | Reads |
|-------|-----------|-------|
| Any agent on a business task | The relevant `businesses/{entity}/` tree | Company-level evergreen first |
| Skye (sales) | `/Users/Shared/nomadixgear/clients/`, CRM | `enchantents/evergreen.md`, company evergreen |
| Mira (research) | `/Users/Shared/nomadixgear/clients/{name}/research/` | Same as Skye |
| Tito (ops) | `/Users/Shared/nomadixgear/clients/{name}/ops/` | Same as Skye |
| Paco (POs) | Zoho Books via MCP | Product specs, pricing CSV |
| Conta (bookkeeping) | Zoho Books via CLI | Financial data only |
| Muse (SMM) | Own workspace + `aiwithjai/` content files | `aiwithjai/evergreen.md` |
| Content agents | `content/` + relevant brand folders | Brand evergreen |

### Off-limits (read-only unless explicitly approved)
- `config/` — only config agents touch this
- Other agents' workspace folders
- Company evergreen: any agent can UPDATE it, but never overwrite or remove existing decisions without approval

---

## Naming Conventions

- **Folders**: kebab-case (`maps-landing-service/`, `prospecting/`)
- **Evergreen files**: always `evergreen.md`
- **Task files**: always `tasks.md`
- **Pipeline/SOP docs**: `pipeline.md` or `sop/{name}.md`
- **Scripts**: `scripts/{verb}-{noun}.mjs` or `.sh`
- **Data exports**: `sources/exports/{descriptor}.json` or `.csv`
- **Outreach templates**: `outreach/templates/template-{N}-{angle}-{lang}.md`
- **Client folders**: `/Users/Shared/nomadixgear/clients/{lead-name-slug}/`
- **Funnel files**: `funnels/{brand-prefix}-{descriptive-name}.md` (e.g., `enc-cold-email-to-call.md`, `mg-blog-to-keen.md`)
- **Funnel README**: `funnels/README.md` — routing table mapping funnel IDs to files and priorities

---

## Adding a New Business/Project

1. Create `businesses/{entity}/evergreen.md` — what is it, current state, key decisions
2. Create `businesses/{entity}/tasks.md` — active tasks + backlog
3. Create `businesses/{entity}/funnels/` — conversion funnel documentation (one .md per funnel + README.md routing table)
4. If it has sub-projects, create `businesses/{entity}/{project}/` with its own evergreen + tasks
4. If it's under an existing company, nest it under that company folder
5. If it's a standalone entity, give it its own top-level folder under `businesses/`
6. Reference this ORG.md in the agent AGENTS.md that will work on it

---

## Syncing ORG.md to Agent Workspaces

Because sandboxed agents can't read outside their workspace, each agent gets a **local copy** of ORG.md in their workspace folder. The AGENTS.md in each workspace points to the local copy, not the canonical path.

**After updating the canonical ORG.md** (`/Users/clawdbot/clawd/ORG.md`), run:

```bash
/Users/clawdbot/clawd/scripts/sync-org-md.sh
```

This copies the canonical ORG.md to all 17 agent workspaces. Use `--dry-run` to preview changes.

**Who has access to what:**
- **Broad filesystem access**: Clawver (the Hermes top-level agent) and Kestrel/Kimaki (the Kimaki top-level agent) can both read the canonical ORG.md directly. They are separate systems, not interchangeable identities.
- **Sandboxed agents**: All other agents — read their local `ORG.md` copy, need permission to read outside their workspace
- **When spawning new agents**: Copy ORG.md into their workspace as part of setup

---

*This file is the single source of truth. Sandbox agents get local copies via `scripts/sync-org-md.sh`. Update the canonical, then sync.*
