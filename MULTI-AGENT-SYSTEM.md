# Nomadixgear Multi-Agent System

## Hierarchy Overview
```
┌─────────────────────────────────────────────────────────┐
│ Level 1: Chief of Staff (main / clawd) │
│ • Routes to project agents │
│ • Personal assistance │
│ • Cross-project coordination │
└────────────────────┬────────────────────────────────────┘
 │
 ├─────────────────────────────────────┐
 │ │
┌────────────────────▼────────────────────────────────────┐
│ Level 2: Project Orchestrator (nomadix) │
│ • Manages Nomadixgear business │
│ • Coordinates sub-agents │
│ • Full business context (Enchantents) │
 ┌───────────┼───────────┬───────────┬───────────┐
 │ │ │ │ │
┌────────▼──┐ ┌──────▼───┐ ┌────▼────┐ ┌───▼────┐ ┌───▼────┐
│ Leads │ │Proposals │ │ CRM │ │ Sales │ │Research│
│ Agent │ │ Agent │ │ Agent │ │ Agent │ │ Agent │
└───────────┘ └──────────┘ └─────────┘ └────────┘ └────────┘

## Agent Definitions

### Level 1: Chief of Staff (main)
**ID:** `main`
**Workspace:** `/Users/clawdbot/clawd`
**Emoji:** ‍⬛

**Responsibilities:**
- Routes requests to appropriate project agents
- Personal assistance (calendar, notes, general tasks)
- Cross-project coordination
- Non-project-specific work

**How to reach:**
- Telegram DM (default)
- Direct mentions in personal groups

---

### Level 2: Nomadixgear Orchestrator (nomadix)
**ID:** `nomadix`
**Workspace:** `/Users/Shared/nomadixgear`
**Emoji:**

- Oversees all Nomadixgear operations
- Manages sub-agent delegation
- Knows full Enchantents business context
- Coordinates cross-functional workflows

**Business Context:**
- Company: Enchantents (enchantents.com)
- Product: Glamping tents (NOT "geodesic domes"!)
- Primary products: Octagome, Hexagome
- Lead source: Google Ads → Website → Zoho Bigin
- Markets: International (Qatar, etc.)

**Key Files:**
- `CLAUDE.md` - Product terminology, USPs, email standards
- `AGENTS.md` - Coding guidelines, build commands
- `README.md` - Project overview, architecture
- `business-knowledge/` - Curated business artifacts
- `business-assets/` - Templates, brand assets

- Telegram group for Nomadixgear business
- Mention @nomadix in messages

### Level 3: Specialized Sub-agents (spawned by nomadix)
These are **sub-agent sessions** spawned via `sessions_spawn` by the nomadix orchestrator.

#### 1. Leads Agent (nomadix-leads)
**Purpose:** Lead capture, qualification, follow-up

**Capabilities:**
- Monitor new leads from Zoho Bigin
- Qualify leads based on criteria
- Draft follow-up emails (via Content Agent)
- Route to Proposals Agent for opportunity qualification

**Typical Tasks:**
```bash
"Qualify new lead from Google Ads"
"Check recent leads from trade show"
"Prepare follow-up for Juan Pablo Mondragon"

#### 2. Proposals Agent (nomadix-proposals)
**Purpose:** Proposal generation, customization, delivery

- Generate proposals from templates
- Customize with client research
- Include accurate product specs (Octagome, Hexagome)
- Calculate pricing and budget analysis

"Generate proposal for Qatar client"
"Customize proposal for Juan Pablo (forest glamping project)"
"Create turnkey proposal with installation"

- `business-assets/templates/` - Proposal templates
- `business-knowledge/products/` - Tent specifications
- `clients/` - Client files and research

#### 3. CRM Agent (nomadix-crm)
**Purpose:** Zoho Bigin integration and data management

- Zoho Bigin API operations (contacts, companies, deals)
- Deal pipeline management
- Data integrity and consistency
- Integration with Zoho Books for estimates

"Create contact from new lead"
"Update deal stage to Proposal"
"Link company to contact"
"Get deal statistics for this quarter"

- `src/bigin/` - Bigin API client
- `docs/integrations/MCP-TOOLS-REFERENCE.md` - MCP integration guide
- `docs/integrations/ZOHO-BOOKS-ESTIMATE-WORKFLOW.md`

#### 4. Sales Agent (nomadix-sales)
**Purpose:** Deal pipeline, negotiations, closing

- Track deal progress
- Prepare negotiation talking points
- Generate closing documentation
- Coordinate with CRM Agent for updates

"What's the status of the Qatar deal?"
"Prepare negotiation points for next client call"
"Track deals in Proposal stage for this week"
"Generate closing checklist for won deal"

#### 5. Research Agent (nomadix-research)
**Purpose:** Market research, competitive analysis, client research

- Web search for market data
- Competitor analysis (Crossover Lodge, Eco Structures)
- Client research (website, Instagram, public info)
- Regional market insights

"Research glamping market in Qatar"
"Analyze Crossover Lodge offerings"
"Research client Juan Pablo's company (Originamx)"
"Find competitors in Mexico glamping market"

#### 6. Content Agent (nomadix-content)
**Purpose:** Email drafts, marketing materials, documentation

- Draft lead response emails (honest, no fake conversations)
- Create marketing copy
- Update product documentation
- Ensure brand voice consistency

"Draft follow-up email for trade show lead"
"Improve email template (business-assets/templates/postcards_AegeanRoots_475702)"
"Create product description for new tent model"
"Update CLAUDE.md with new email guidelines"

- `business-assets/templates/` - Email and proposal templates
- `CLAUDE.md` - Email standards, USPs, terminology rules
- `brand-assets/products.md` - Product catalog

## Workflow Examples

### Example 1: New Lead from Trade Show
1. Leads Agent detects new lead from Zoho Bigin
2. Research Agent researches client company
3. Content Agent drafts honest follow-up email
4. Leads Agent sends email for review
5. If qualified → Proposals Agent generates proposal
6. CRM Agent creates deal in pipeline
7. Sales Agent tracks progress

**Trigger (in Nomadixgear Telegram group):**
@nomadix New lead from trade show: Juan Pablo, Originamx

**Orchestrator action:**
```javascript
// nomadix spawns Leads Agent with context
sessions_spawn({
 agentId: "nomadix-leads",
 task: "Process new lead: Juan Pablo, Originamx (jmondragon@originamx.com)",
 label: "juan-pablo-lead"
})

### Example 2: Generate Proposal for Existing Client
1. User: "Generate proposal for Qatar client"
2. CRM Agent fetches client data from Zoho Bigin
3. Research Agent adds regional context
4. Proposals Agent generates custom proposal
5. Content Agent polishes language
6. User reviews and approves

**Trigger:**
@nomadix Generate proposal for Qatar lead

// nomadix spawns sub-agents in parallel
sessions_spawn({ agentId: "nomadix-crm", task: "Fetch Qatar lead data" })
sessions_spawn({ agentId: "nomadix-research", task: "Research Qatar glamping market" })
sessions_spawn({ agentId: "nomadix-proposals", task: "Generate proposal with regional context" })

## Tool Restrictions by Agent
**main**, Can Use=Full access, Cannot Use=—
**nomadix**, Can Use=All project tools, Cannot Use=gateway (safety)
**nomadix-leads**, Can Use=read, write, message, spawn, Cannot Use=exec, gateway
**nomadix-proposals**, Can Use=read, write, edit, spawn, Cannot Use=exec, gateway
**nomadix-crm**, Can Use=read, write, exec (npm), spawn, Cannot Use=gateway
**nomadix-sales**, Can Use=read, write, spawn, Cannot Use=exec, gateway
**nomadix-research**, Can Use=read, write, web_search, web_fetch, spawn, Cannot Use=exec, gateway
**nomadix-content**, Can Use=read, write, edit, spawn, Cannot Use=exec, gateway

## Setting Up Telegram Groups

### Step 1: Create Nomadixgear Telegram Group
1. Create a new Telegram group: "Nomadixgear Operations"
2. Add Clawdbot bot to the group
3. Get the group ID (forward a message to @RawDataBot)

### Step 2: Update Config
Replace `NOMADIXGEAR_TELEGRAM_GROUP_ID` in the config with actual group ID:
```json
{
 "agentId": "nomadix",
 "match": {
 "peer": {
 "kind": "group",
 "id": -1001234567890 // Replace with actual group ID
 }

### Step 3: Apply Config
clawdbot gateway config.apply --config /Users/clawdbot/clawd/multi-agent-config.json

## Adding More Projects Later
To add a new project (e.g., "family" or another business):

1. Create new project orchestrator agent:
 "id": "newproject",
 "name": "newproject",
 "workspace": "/path/to/newproject",
 "tools": { "profile": "full" }

2. Create Telegram group for project
3. Add binding to route group → newproject agent
4. New project can have its own sub-agents (same hierarchy pattern)

## Monitoring Sub-agents
Check all active sub-agent sessions:
clawdbot sessions list --kinds subagent

View sub-agent history:
clawdbot sessions history --sessionKey nomadix:juan-pablo-lead

Send message to sub-agent:
clawdbot sessions send --sessionKey nomadix:juan-pablo-lead --message "Add more context about regional pricing"

## Key Principles
1. **Orchestrator Pattern**: Project agents coordinate, they don't do everything themselves
2. **Specialization**: Each sub-agent has a clear domain and responsibilities
3. **Context Loading**: nomadix has full business context, sub-agents get task-specific context
4. **Honest Communication**: No fake conversations in emails (Content Agent enforces this)
5. **Terminology Consistency**: Always "glamping tents" never "geodesic domes" (enforced across all sub-agents)

*Last updated: 2026-02-01*