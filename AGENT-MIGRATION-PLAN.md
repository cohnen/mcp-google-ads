# Agent Migration Plan: Evergreen-Driven Architecture

> **Principle**: Agents live at the HIGHEST functional level where their capability is still accurate. Brand intelligence comes from evergreen.md files, not from agent identity. Unless an agent's *skills* are specialized to a brand, the agent should live at a higher level.

---

## Current State (17 agent configs, 15 active)

### Top Level — `/clawd/agents/` + `/clawd/config/agents/`
| Agent | ID | Role | Workspace | Brand-Specific? |
|-------|-----|------|-----------|-----------------|
| Clawver | `main` | Chief of Staff (all businesses) | `/clawd/` | No — cross-entity |
| Archie | (no config) | Config Guardian | `/clawd/agents/archie/` | No — infra |
| MadamGroovy | `madamgroovy` | Business manager for Madam Groovy brand | `/clawd/agents/chief-of-staff/madamgroovy/` | **Yes** — single brand |
| Harper | `harper` | Multi-brand content orchestrator | (no dedicated workspace dir) | **No** — intentionally multi-brand |
| GPTShop CEO | `thegptshop-ceo` | GPT Shop business | `/clawdbot/thegptshop` | **Yes** — single business |

### Entity Level — Nomadixgear (`/Shared/nomadixgear/`)
| Agent | ID | Role | Workspace | Brand-Specific? |
|-------|-----|------|-----------|-----------------|
| Atlas/Clawd | `nomadix` | Entity orchestrator (CEO) | `/Shared/nomadixgear/` | Yes — entity-level, correct |
| Skye | (no config — sub-agent) | VP Sales | `/Shared/nomadixgear/agents/sales-agent/` | Yes — entity sales, correct |
| Mira | (no config — sub-agent) | Research | `/Shared/nomadixgear/agents/research-agent/` | Yes — Nomadix pipeline, correct |
| Tito | (no config — sub-agent) | Operations | `/Shared/nomadixgear/agents/ops-agent/` | Yes — entity ops, correct |
| Paco | `nomadix-po` | Manufacturing POs | `/Shared/nomadixgear/agents/manufacturing-po/` | Yes — single vendor, correct |
| Conta | (no config — sub-agent) | Bookkeeping | `/Shared/nomadixgear/agents/bookkeeping-agent/` | Yes — Zoho org, correct |
| Bridge | `nomadixgear-whatsapp-bridge` | WhatsApp↔Discord bridge | `/Shared/nomadixgear/` | Yes — entity comms, correct |
| Rai | `zoho-books-receipts` | Receipt processing | `/Shared/nomadixgear/agents/nomadix/zoho-books-receipts/` | Yes — entity bookkeeping, correct |
| Dex | (no config) | Product encyclopedia | `/Shared/nomadixgear/agents/nomadix/` | Yes — single product line, correct |
| Nomadix HR | `nomadix-hr` | Employee management | `/Shared/nomadixgear/` | Yes — entity HR, correct |
| Nomadix Thinker | `nomadix-thinker` | Strategic thinking | `/Shared/nomadixgear/` | **Borderline** — thinking is general, but context is entity-specific |
| Nomadix Leads | `nomadix-leads` | Lead qualification | `/Shared/nomadixgear/agents/nomadix/nomadix-leads/` | **Borderline** — overlaps with Skye |
| Camera Pico MVP | `camera-pico-mvp` | Camera product MVP | `/Shared/nomadixgear/agents/nomadix/camera-pico-mvp/` | Yes — project-level, correct |
| Lead: Andrew Kiefer | `lead-andrew-kiefer` | Single lead tracking | `/Shared/nomadixgear/` | **Yes but** — should be project-level/ephemeral |

### Entity Level — Other Businesses
| Agent | ID | Role | Workspace | Brand-Specific? |
|-------|-----|------|-----------|-----------------|
| Teyoapa Orchestrator | `teyoapa-orchestrator` | Farm business CEO | `/clawd/workspace/teyoapa/` | **Yes** — full farm operation (livestock, crops, breeding, health), correct entity-level placement |
| Teyoapa | `teyoapa` | Redundant secondary agent | `/Shared/clawd/newsletter/brands/teyoapa.com/` | **Yes** — overlaps with orchestrator |

---

## Proposed Architecture

### Tier 1: System Level — `/clawd/agents/`
Agents whose function is NOT specific to any business. They read evergreen.md files for brand context at task time.

| Agent | Role | Serves | Context Source |
|-------|------|--------|----------------|
| **Clawver** (`main`) | Chief of Staff | All entities | All evergreens |
| **Archie** | Config Guardian | Infrastructure | N/A |
| **Harper** ✨ | Writer (all businesses) | All brands | Reads `{brand}/evergreen.md` before writing |
| **Muse** 🆕 | Social/distribution (all businesses) | All brands | Reads `{brand}/evergreen.md` before posting |

### Tier 2: Entity Level — `/{entity}/agents/`
Agents whose *function* is domain-specific, not just their context.

| Agent | Role | Entity | Why entity-level |
|-------|------|--------|-----------------|
| **Atlas** (`nomadix`) | Entity CEO | Nomadixgear | Orchestrates entity-specific sub-agents |
| **Skye** | Sales VP | Nomadixgear | Sales IS the specialization (B2B resort, 3 product lines) |
| **Mira** | Research | Nomadixgear | Research feeds Nomadix sales pipeline specifically |
| **Tito** | Ops | Nomadixgear | Installation logistics is entity-specific |
| **Paco** | POs | Nomadixgear | Locked to single Zoho vendor/org |
| **Conta** | Bookkeeping | Nomadixgear | Locked to Zoho org, entity financials |
| **Rai** | Receipts | Nomadixgear | Entity bookkeeping, Zoho org |
| **Bridge** | WhatsApp↔Discord | Nomadixgear | Routes entity-specific channels |
| **Dex** | Product encyclopedia | Nomadixgear | Nomadix product bible only |
| **Nomadix HR** | Employee mgmt | Nomadixgear | Entity HR, correct |
| **Teyoapa Orchestrator** | Farm business CEO | Teyoapa | Full farm operation (livestock, crops, breeding, health). Entity-level, correct |
| **MadamGroovy** | Brand manager | Madam Groovy | Single brand, correct |
| **GPTShop CEO** | Business owner | GPT Shop | Single business, correct |

### Tier 3: Project Level (ephemeral, spawned)
Short-lived agents for specific initiatives. Created by entity orchestrators, deleted when done.

| Agent (example) | Role | Parent | Why project-level |
|-----------------|------|--------|-------------------|
| Camera Pico MVP | Product dev | Atlas | Specific product initiative |
| Lead: [Name] | Single lead pursuit | Skye/Atlas | Ephemeral per-lead agent |
| Enchantents content batch | Content generation | Harper (skill) | Pipeline run, not persistent agent |

---

## Migration Actions

### Phase 1: Promote Harper to System Level (already mostly there)
**Current**: Config at `/clawd/config/agents/harper.json`, Discord binding to 1480692949825355846, no dedicated workspace dir.
**Target**: Full system-level agent with workspace at `/clawd/agents/harper/`

- [ ] **1a.** Create `/clawd/agents/harper/` workspace with SOUL.md, IDENTITY.md, AGENTS.md, MEMORY.md
- [ ] **1b.** SOUL.md: Define Harper as multi-brand writer. Core capability: writing. Brand voice comes from evergreen.md files. Must read `{entity}/evergreen.md` before any writing task.
- [ ] **1c.** AGENTS.md: Evergreen-gated writing protocol — cannot start a writing task without reading the relevant evergreen first. Lists all business evergreen paths.
- [ ] **1d.** Update `harper.json` workspace to `/clawd/agents/harper/`
- [ ] **1e.** Copy ORG.md to new workspace, run sync-org-md.sh
- [ ] **1f.** RAG access: already has `newsletter` index. Add `nomadixgear` index access so Harper can research for Enchantents content too.
- [ ] **1g.** Cronjobs: Enchantents Content Factory (2 jobs) already run via Harper's Discord channel. Update their `deliver` to Harper's channel. No agent-id change needed.

### Phase 2: Create Muse (Social/Distribution Agent) 🆕
**Target**: System-level agent for social media management across all brands.

- [ ] **2a.** Create `/clawd/agents/muse/` workspace with SOUL.md, IDENTITY.md, AGENTS.md, MEMORY.md
- [ ] **2b.** SOUL.md: Multi-brand social/distribution agent. Posts to X, manages content calendars, runs distribution. Reads evergreen.md for brand voice and posting rules.
- [ ] **2c.** IDENTITY.md: Name "Muse", emoji TBD. Lane: social distribution, not writing (that's Harper).
- [ ] **2d.** AGENTS.md: Evergreen-gated protocol — must read brand evergreen before posting. Currently handles @AIwithJai X automation. Could expand to Enchantents social, Madam Groovy social, etc.
- [ ] **2e.** Create `muse.json` agent config (model: cheap, kimi-k2.5 or gemini-flash)
- [ ] **2f.** Add Discord binding for Muse's channel
- [ ] **2g.** Migrate AIwithJai X automation cronjobs/skills from Clawver to Muse
- [ ] **2h.** Copy ORG.md to workspace, run sync-org-md.sh

### Phase 3: Merge/Sunset Redundant Nomadix Agents
Several Nomadix agents overlap or are vestigial.

- [ ] **3a. Merge `nomadix-leads` into Skye**. Skye already owns the pipeline. nomadix-leads has no dedicated workspace content (just inherits Nomadix README). Kill the config, let Skye handle lead qualification.
  - Delete `nomadix-leads.json`
  - Remove binding if any (none in bindings.json)
  - Update Atlas AGENTS.md to remove nomadix-leads reference

- [ ] **3b. Evaluate `nomadix-thinker`**. Strategic thinking is a *capability*, not a specialization. Two options:
  - **Option A**: Promote to system level as a general "Thinker" agent that reads entity evergreens for context. Useful across all businesses.
  - **Option B**: Kill it — thinking should be done by the entity orchestrator (Atlas) or delegated to sub-agents. No persistent thinker needed.
  - **Recommendation**: Option B. Atlas already does strategic thinking. If you want deep analysis, spawn a sub-agent with thinking:on for that session. A persistent thinker agent sitting idle most of the time is overhead.

- [ ] **3c. Archive `richard-nelson-agent`**. Empty directory. The "greenhouse prospect thread" concept can be a Skye sub-task or a project-level spawn.

- [ ] **3d. Archive `lead-andrew-kiefer`**. Per-lead agents should be ephemeral. If Andrew Kiefer is an active lead, Skye handles it. The config is a template for a pattern that should be dynamic, not persistent.

- [ ] **3e. Merge `teyoapa` into `teyoapa-orchestrator`**. Two agents for one business is redundant. The orchestrator already does content + editing. Kill the bare `teyoapa` agent, keep the orchestrator.

### Phase 4: Establish Teyoapa as Business Entity
Teyoapa is a full farm operation (livestock, crops, breeding, health tracking) — not just a newsletter. It needs proper business entity placement.

- [ ] **4a.** Create `/clawd/businesses/teyoapa/evergreen.md` — extract from workspace MEMORY.md: livestock inventory (~170 animals: cattle, goats, sheep, pigs), breeding/pregnancy tracking, crop records (coffee, grasses, vegetables), operational status, key contacts (Panjuma, etc.)
- [ ] **4b.** Create `/clawd/businesses/teyoapa/tasks.md` — migrate from workspace TASKS.md (7 items, several blocked waiting on Jairo)
- [ ] **4c.** Merge bare `teyoapa` agent into `teyoapa-orchestrator`. Delete `teyoapa.json` config. Remove Discord binding for channel 1481846036786843853 (the bare agent's channel) — the orchestrator already has channel 1468810228324892824.
- [ ] **4d.** Update `teyoapa-orchestrator.json` prompt: change "Newsletter Editor" to "Farm Business CEO". Add evergreen-gated protocol (read `/clawd/businesses/teyoapa/evergreen.md` before farm tasks). Keep newsletter capability as a sub-function, not the identity.
- [ ] **4e.** Update Teyoapa orchestrator's IDENTITY.md: role = "CEO-level agent for Teyoapa farm" (already mostly correct), expand specializations to include livestock management, breeding tracking, crop planning alongside newsletter editing
- [ ] **4f.** Keep workspace at `/clawd/workspace/teyoapa/` (it has rich memory: bitácora, fichas_animales, embarazos_activos). Consider symlinking or referencing from `/clawd/businesses/teyoapa/` for consistency with ORG.md hierarchy.
- [ ] **4g.** Update ORG.md folder hierarchy to include `teyoapa/` under `businesses/`

### Phase 5: Clean Up Workspace Placement
Ensure each agent's workspace matches its tier.

- [ ] **5a.** Paco: `nomadix-po.json` workspace points to `/Shared/nomadixgear/agents/manufacturing-po/` ✅ (correct)
- [ ] **5b.** Rai: `zoho-books-receipts.json` workspace points to `/Shared/nomadixgear/agents/nomadix/zoho-books-receipts/` — should be `/Shared/nomadixgear/agents/bookkeeping-agent/` or `/Shared/nomadixgear/agents/receipts/`. Currently nested inside `nomadix/` which is Dex's dir. Move to own dir.
- [ ] **5c.** Camera Pico MVP: workspace nested in `/Shared/nomadixgear/agents/nomadix/camera-pico-mvp/` — should be project-level. If it's an active project, move to `/clawd/businesses/nomadixgear-sa/camera-pico/agents/mvp/` or keep ephemeral.
- [ ] **5d.** Bridge: workspace is `/Shared/nomadixgear/` (entity root, same as Atlas). Should have own dir: `/Shared/nomadixgear/agents/whatsapp-bridge/`. Low priority (it's a bridge service, workspace size minimal).

### Phase 6: Update ORG.md with Agent Placement Principle
Add a new section defining the architectural rule.

- [ ] **6a.** Add "Agent Architecture" section to ORG.md (see draft below)
- [ ] **6b.** Run `sync-org-md.sh` to propagate to all 17 workspaces
- [ ] **6c.** Update each agent's AGENTS.md to reference the principle (especially Harper, Muse, and any agent that reads evergreen.md for context)

### Phase 7: Documentation & Verification
- [ ] **7a.** Update this migration plan with completion dates
- [ ] **7b.** Test Harper with multi-brand writing (read AIwithJai evergreen, write post → read Enchantents evergreen, write article)
- [ ] **7c.** Test Muse with X posting via evergreen-gated protocol
- [ ] **7d.** Verify no orphaned cronjobs reference deleted agents
- [ ] **7e.** Verify all bindings still route correctly after merges

---

## ORG.md Addition: Agent Architecture Section

```markdown
## Agent Architecture

### Placement Principle

Agents live at the **highest functional level** where their capability is still accurate. Brand intelligence comes from `evergreen.md` files, not from agent identity. Unless an agent's *skills* are specialized to a brand, the agent should live at a higher level.

### Three Tiers

| Tier | Location | Criteria | Examples |
|------|----------|----------|---------|
| **System** | `/clawd/agents/` | Function is general; brand context comes from evergreen.md at task time | Harper (writer), Muse (social), Archie (config), Clawver (CoS) |
| **Entity** | `/{entity}/agents/` | Function IS the specialization — domain-specific skills, locked integrations, persistent entity memory | Atlas (CEO), Skye (sales), Paco (POs), Conta (bookkeeping) |
| **Project** | Spawned ephemeral | Initiative-specific, created and destroyed with the project | Camera MVP, per-lead agents, content batches |

### Evergreen-Gated Protocol

System-level agents that serve multiple brands MUST read the relevant `evergreen.md` before starting any brand-specific task. This is a gate, not a suggestion — the agent cannot write for a brand without having read its evergreen in the current session.

Protocol:
1. Identify which business/brand the task targets
2. Read that entity's `evergreen.md` (and `tasks.md` if applicable)
3. Read parent evergreen if the brand is nested under a company
4. Execute task with that context injected
5. Do NOT carry brand context from a previous task into the next one — re-read the evergreen

### When to Create a New Agent

Create a persistent agent when ALL three conditions are met:
1. The function requires **persistent, accumulated domain memory** (not just reading docs)
2. The volume of work **justifies a dedicated agent** (not just a one-off task or sub-agent spawn)
3. The agent's **skills are specialized** to a domain (not just its context source)

Otherwise: use a system-level agent + the right skill + evergreen context, or spawn an ephemeral sub-agent.

### Agent vs. Skill

- **Agent** = persistent identity + workspace + memory + bindings. Expensive to maintain.
- **Skill** = loaded capability at task time. Cheap, composable, no maintenance burden.

If the same function could be achieved by a system-level agent loading a skill + reading an evergreen, prefer that over creating a new agent.
```

---

## Summary: What Changes Concretely

| Action | Agent | From | To |
|--------|-------|------|-----|
| **Promote** | Harper | No workspace dir | `/clawd/agents/harper/` (system level) |
| **Create** | Muse | N/A | `/clawd/agents/muse/` (system level) |
| **Merge** | nomadix-leads → Skye | Standalone config | Removed; Skye absorbs |
| **Archive** | nomadix-thinker | Entity-level config | Removed (Atlas handles thinking) |
| **Archive** | richard-nelson-agent | Empty dir | Removed |
| **Archive** | lead-andrew-kiefer | Per-lead config | Removed (ephemeral pattern) |
| **Merge** | teyoapa → teyoapa-orchestrator | Redundant pair | Keep orchestrator only. Create `/clawd/businesses/teyoapa/evergreen.md` with farm context from workspace MEMORY.md |
| **Move** | Rai workspace | Nested in nomadix/ | Own dir under bookkeeping |
| **Document** | ORG.md | No agent architecture section | Agent Architecture section added |

**Net result**: 15 active configs → 12 (remove 4 redundant, add 1 new Muse). Cleaner hierarchy. Every agent has a clear reason for its tier. Brand context flows through evergreens, not through agent sprawl.
