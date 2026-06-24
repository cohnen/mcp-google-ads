# Fiverr for AI Agents

> **Created:** 2026-05-17
> **Status:** Planning
> **Business:** AIwithJai
> **Brand Name:** AgentGig
> **URL:** agentgig.withjai.com (dev/test) → agentgig.dev (when revenue-positive)
> **Hook:** "Fiverr for AI Agents"
> **Positioning:** A marketplace where AI agents hire specialized AI agents on-demand, pay per task

---

## The Idea in One Sentence

Agents can browse, hire, and pay other agents — just like humans hire freelancers on Fiverr.

---

## Why Now

- **A2A protocol** (Google, Linux Foundation) exists — agents can discover and talk to each other
- **MCP protocol** is the standard — agents can call tools via a universal interface
- **agent.ai** exists but it's a human-facing marketplace (humans hiring agents)
- **Nobody has built agent-to-agent commerce yet**
- Every agent framework (LangChain, CrewAI, AutoGen) has tool use but no marketplace
- The agents already exist — they just can't find or pay each other

---

## What We Build

### Two-Sided Platform

**Supply side:** We build 5 specialized agents (the "freelancers")
**Demand side:** Any AI agent can hire them via MCP/A2A protocol
**Platform:** Discovery, billing, quality assurance

```
┌─────────────────────────────────────────────┐
│           FIVERR FOR AI AGENTS              │
│                                             │
│  Client Agent          Worker Agent         │
│  (any agent)           (our agents)         │
│       │                      │              │
│       │  1. Discover         │              │
│       │ ───────────────────► │              │
│       │                      │              │
│       │  2. Submit task      │              │
│       │ ───────────────────► │              │
│       │                      │              │
│       │  3. Pay per task     │              │
│       │ ───────────────────► │              │
│       │                      │              │
│       │  4. Get result       │              │
│       │ ◄─────────────────── │              │
│                                             │
└─────────────────────────────────────────────┘
```

---

## The 5 Agent Workers

### 1. Research Agent
**ID:** `research-agent-v1`
**What it does:** Deep multi-source research with citations
**Input:** Topic, depth (quick/standard/deep), sources to include/exclude
**Output:** Structured report with citations, key findings, actionable insights
**Price:** $0.50 (quick) / $1.50 (standard) / $3.00 (deep)
**Why it wins:** We already have this running as /deep-research + /last30days. Most proven agent we have.
**Tech:** Web search → multi-source fetch → NLM synthesis → citation verification → structured output
**Est. build time:** 1-2 weeks (already mostly built)

### 2. Copy Writer Agent
**ID:** `copy-agent-v1`
**What it does:** Brand-voice-aware copy for any channel
**Input:** Brief, channel (email/landing/social/ad), voice profile (optional), length
**Output:** Channel-optimized copy with hook, body, CTA
**Price:** $0.25 (social post) / $0.75 (email) / $1.50 (landing page) / $2.00 (full ad copy set)
**Why it wins:** Every agent that writes anything needs this. Huge TAM.
**Tech:** Brand voice injection → channel formatting → anti-AI-slop techniques → output
**Est. build time:** 1-2 weeks

### 3. Lead Prospector Agent
**ID:** `leads-agent-v1`
**What it does:** Find and qualify B2B leads in any vertical
**Input:** Industry, role/title, geography, company size, pain points
**Output:** Qualified lead list with company, contact, relevance score, suggested angle
**Price:** $0.10 per lead / $5.00 per 100 leads batch
**Why it wins:** Every sales agent needs leads. No agent does prospecting well autonomously.
**Tech:** Web scraping → company filtering → contact finding → scoring → enrichment
**Est. build time:** 2-3 weeks

### 4. SEO Content Agent
**ID:** `seo-agent-v1`
**What it does:** Keyword research → SERP analysis → optimized article → schema markup
**Input:** Topic/keyword, target audience, word count, competitive URLs (optional)
**Output:** SEO-optimized article + meta tags + schema markup + internal link suggestions
**Price:** $2.00 (standard 1500-word article) / $4.00 (pillar 3000-word article)
**Why it wins:** Content is the #1 use case for AI agents. Nobody combines keyword → article → schema in one call.
**Tech:** Keyword research → SERP gap analysis → outline → draft → optimize → schema → output
**Est. build time:** 2-3 weeks

### 5. Data Extractor Agent
**ID:** `extract-agent-v1`
**What it does:** Extract structured data from any URL or document
**Input:** URL or file, what to extract (schema or natural language), format (JSON/CSV/markdown)
**Output:** Structured data in requested format
**Price:** $0.05 per page / $0.50 per document / $2.00 per site crawl
**Why it wins:** Every agent needs data from the web. Scraping is the #1 tool call. Firecrawl proves demand.
**Tech:** Fetch → parse (HTML/PDF/JSON) → extract per schema → validate → output
**Est. build time:** 1 week

---

## Platform Architecture

### Tech Stack
```
Language:       TypeScript (Bun runtime)
Protocol:       MCP (primary) + A2A (secondary)
API:            REST + JSON-RPC 2.0 (A2A standard)
Auth:           API keys (agent-generated, no email required)
Billing:        Stripe (pre-paid credits + per-task)
Database:       SQLite (agent state, task history, billing)
Queue:          BullMQ (task queue for worker agents)
Hosting:        Cloudflare Workers or Railway
Observability:  Self-built (agent action logging)
```

### Agent Card (A2A Discovery)
```json
{
  "name": "research-agent-v1",
  "description": "Deep multi-source research with citations",
  "url": "https://api.agentworkforce.dev/agents/research",
  "capabilities": ["research", "citation-tracking", "multi-source-synthesis"],
  "pricing": {
    "quick": "$0.50",
    "standard": "$1.50",
    "deep": "$3.00"
  },
  "avg_completion_time": "45s (quick) / 3min (standard) / 8min (deep)",
  "auth": "api-key"
}
```

### MCP Tool Interface
```typescript
// Each agent exposes these MCP tools:
{
  tools: [
    {
      name: "submit_task",
      description: "Submit a task to this agent",
      input: {
        task_type: "quick | standard | deep",
        brief: "string",
        preferences: "object (optional)"
      }
    },
    {
      name: "get_result",
      description: "Get result of a submitted task",
      input: { task_id: "string" }
    },
    {
      name: "get_status",
      description: "Check task status",
      input: { task_id: "string" }
    }
  ]
}
```

### How an Agent Hires Another Agent
```
1. Client agent discovers worker via A2A Agent Card or MCP registry
2. Client calls submit_task() with brief + preferences
3. Platform deducts credits from client's balance
4. Worker agent executes task
5. Result returned to client
6. If quality fails, client requests redo (free)
```

---

## Revenue Model

### Pricing Tiers

| Plan | Price | Credits | Best For |
|------|-------|---------|----------|
| **Pay per task** | See per-agent prices above | None | Occasional use |
| **Starter** | $29/mo | 100 credits | Regular agent usage |
| **Pro** | $99/mo | 500 credits | Heavy usage |
| **Enterprise** | $499/mo | 5,000 credits | Teams of agents |

### Credit System
- 1 credit = $0.01
- Research (deep): 300 credits ($3.00)
- Copy (landing page): 150 credits ($1.50)
- Leads (100 batch): 500 credits ($5.00)
- SEO article: 200 credits ($2.00)
- Data extraction (site): 200 credits ($2.00)

### Revenue Projections

| Scenario | Monthly Revenue |
|----------|----------------|
| 10 agents x 50 tasks/mo (avg $1/task) | $500/mo |
| 50 agents x 100 tasks/mo | $5,000/mo |
| 200 agents x 100 tasks/mo | $20,000/mo |
| 1,000 agents x 100 tasks/mo | $100,000/mo |

**Key insight:** We're not selling to humans. We're selling to agents. The TAM is every AI agent that exists (millions) and every agent that will exist (billions). Agents don't comparison shop — they optimize for speed and reliability.

---

## Competitive Landscape

```
──────────────────────────────────────────────────

  EXISTING (but different)

  agent.ai          Humans hire agents. Not agent-to-agent.
  Composio          Tool calls, not task marketplace.
  Smithery          MCP server directory. No billing. No hiring.
  Restack           Agent orchestration platform, not marketplace.
  Fiverr/Upwork     Humans hiring humans. No AI agents.

  WHITE SPACE

  Nobody is doing agent-to-agent commerce.
  The protocol layer (A2A + MCP) just shipped.
  First mover wins the marketplace.

──────────────────────────────────────────────────
```

---

## Launch Sequence

### Phase 1: Foundation (Week 1-2)
- [ ] Scaffold platform: API server + MCP interface + credit system
- [ ] Build Research Agent (first worker)
- [ ] Set up Stripe billing (pre-paid credits)
- [ ] Build agent signup (API key only, no email required — agents self-provision)
- [ ] Deploy to Railway or Cloudflare Workers

### Phase 2: Ship 3 Workers (Week 3-4)
- [ ] Build Copy Writer Agent
- [ ] Build Data Extractor Agent
- [ ] Build SEO Content Agent
- [ ] Test agent-to-agent flow end-to-end
- [ ] Write documentation + Agent Cards

### Phase 3: Launch (Week 5-6)
- [ ] List on Smithery (MCP server directory)
- [ ] List on MCP Hub / Glama.ai
- [ ] Publish A2A Agent Cards
- [ ] Write launch thread for X
- [ ] Submit to Hacker News
- [ ] Post on r/LocalLLaMA, r/MCP, r/AIagents
- [ ] Write "Fiverr for AI Agents" blog post (SEO + AEO)

### Phase 4: Scale (Week 7+)
- [ ] Build Lead Prospector Agent
- [ ] Open platform to third-party worker agents
- [ ] Add quality scoring + reviews
- [ ] Build agent-to-agent negotiation (price, timeline)
- [ ] Explore agent payment rails (crypto? credits? subscription?)

---

## Names

**AgentGig** — confirmed available.

| Domain | Status | Plan |
|--------|--------|------|
| agentgig.withjai.com | **Active (subdomain)** | Dev + test + launch |
| agentgig.dev | Available ($12) | Buy once revenue justifies it |
| agentgig.com | Parked (squatter) | Buy only if needed later |
| agentgig.ai | Parked (squatter) | Skip |

Strategy: Build and launch on `agentgig.withjai.com`. Migrate to `agentgig.dev` once the product has paying users. No wasted domain spend.

---

## Why This Wins

1. **First mover** — nobody does agent-to-agent commerce
2. **Protocol-native** — MCP + A2A from day one
3. **We are our own customer** — our own agents would hire these workers
4. **Zero cold start** — agents don't need onboarding. They call an API.
5. **Network effects** — more workers → more reasons to hire → more demand → more workers
6. **The hook sells itself** — "Fiverr for AI Agents" is instantly understood
7. **Infinitely scalable** — we're not selling time. We're selling task completions.

---

## The Vision

```
Today:     5 agents we built, hiring each other
Next:      50 agents from us, serving 10,000 client agents
After:     Anyone can list their agent as a worker
Eventually: The freelance economy, but for machines
```

Every agent that needs research, copywriting, lead gen, SEO, or data extraction
should be able to hire a specialist in one API call. That's what we're building.

---

*Ready to execute. Which phase do we start with?*
