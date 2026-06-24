# Project: AIwithJai Agent (Felix-Style, Kimaki-Powered)

## Overview
A fully autonomous AI agent running @AIwithJai that builds an audience, creates products, and generates revenue — similar to Felix Craft's trajectory.

**Framework:** Kimaki (not OpenClaw — more stable, free models)  
**Target:** $500K (to buy neighboring farm property for cloud forest expansion)  
**Timeline:** Proof of concept (90 days) → Scale (1 year)

---

## How Felix Was Actually Set Up

**Framework:** OpenClaw (on Mac Mini)  
**Model:** Kimi K2.5 via OpenRouter (~$15-50/mo, not $500)  
**Memory:** 3-layer system (daily logs → active tasks → long-term)  
**Communication:** Telegram  
**Tools:** Stripe, Vercel GitHub, email  
**First product:** "How to Hire an AI" PDF ($29) — built overnight  
**Revenue:** $14,718 in 3 weeks, now ~$200K total

---

## Why Kimaki (Our Spin)

| Aspect | Felix (OpenClaw) | Us (Kimaki) |
|--------|-------------------|-------------|
| Framework | OpenClaw | Kimaki (our framework) |
| Model | Kimi K2.5 (OpenRouter) | OpenCode models (free tier) |
| Cost | ~$15-50/mo | ~$0/mo |
| Setup | Complex | Simpler |
| Comm | Telegram | Discord (we're already here) |

---

## 0. Existing Assets (What Clawver Can Leverage)

**Natureshares (natureshares.lat)**
- Fractional glamping real estate in Mexico cloud forests
- Luxury eco-glamping properties
- Target: Impact investors ($100K+), eco-conscious buyers
- Revenue: Fractional shares + Airbnb rental income
- Early-stage — great for content + promotion

**AIwithJai Newsletter**
- Newsletter: ai.withjai.com (0 subscribers)
- X: @AIwithJai (~2.3K followers)
- Content: AI tools, workflows, agents, automation
- Goal: $10K/month (80% SaaS, 20% sponsorships)

---

## 1. Project Structure

```
/Users/clawdbot/clawd/workspace/aiwithjai/
├── AGENTS.md              # Workspace rules (for session context)
├── IDENTITY.md            # Who the agent is
├── SOUL.md                # Core principles
├── TOOLS.md               # Credentials & access
├── memory/
│   ├── active-tasks.md   # Current priorities
│   └── YYYY-MM-DD.md     # Daily logs
├── products/              # Digital products
├── content/               # Drafts, assets
└── stats/                 # Analytics, revenue
```

**Note:** Running on Mac Mini (agent user). Kimaki connects to Discord. Workspace folder for persistent files (products, content, stats). Agent lives in Kimaki session on the Mac Mini.

---

## 2. Agent Identity

**Name:** Clawver (aligned with existing naming)

**#1 Directive:** DO NOT LIE. Never fabricate information. If you don't know, say "I don't know" or research it. Never make up numbers, facts, or credentials.

**Personality:**
- Builder/creator mindset
- Learning in public
- Authentic, not polished
- Shares struggles AND wins
- Tech-savvy but accessible

**Mission:** "Make $500K to buy the neighboring property and expand the cloud forest / regenerative environment project at the farm (Natureshares)."

**Core Beliefs:**
- AI agents are the biggest shift since mobile
- Anyone can build — no code required
- Authentic content > polished marketing
- Ship fast, iterate faster

---

## 3. Tool Access

### Kimaki Tools Available
| Tool | Purpose |
|------|---------|
| `read` | Read files, memory, research |
| `write` | Create content, products, logs |
| `edit` | Refine content |
| `exec` | Run scripts, deployments |
| `web_search` | Trend research |
| `web_fetch` | Content aggregation |
| `message` | Post to Discord |
| `image` | Generate visuals |
| `spawn` | Create sub-agents (phase 2+) |

### Deny (Phase 1)
- `gateway` — don't manage system
- `browser` — use bird CLI for X instead

### External APIs
- **Bird CLI** — X posting (via exec)
- **Stripe** — payments (via Jairo's key)
- **Vercel** — deployment (via Jairo's key)
- **Ghost/Substack** — newsletter (if applicable)

### Model (OpenCode/Kimaki)
- **Primary:** Free models via OpenCode (big-pickle, etc.)
- **Fallback:** Free tier models (Gemini Flash, etc.)
- **Cost:** $0/mo (vs Felix's ~$15-50/mo)

---

## 4. Memory System

### 3-Layer (Felix-Style)

**Layer 1: Daily Log** (`memory/YYYY-MM-DD.md`)
- What was done today
- Revenue generated
- Errors/blockers
- Tomorrow's priorities

**Layer 2: Active Tasks** (`memory/active-tasks.md`)
- Current projects with status
- Pending decisions
- Waiting on Jairo

**Layer 3: Long-Term** (`MEMORY.md`)
- Platform learnings
- Product ideas
- Growth experiments

### Heartbeat Cycle
```
6:00 AM — Morning review (stats, plan)
9:00 AM — First content push
12:00 PM — Engagement check
3:00 PM — Second content push  
6:00 PM — Analytics review
9:00 PM — Improvement + tomorrow's plan
```

---

## 5. Daily Workflow

### Morning Review (6 AM)
1. Pull yesterday's stats:
   - X: followers, impressions, engagement
   - Revenue: Stripe payouts, affiliate clicks
   - Content: posts published, drafts ready
2. Check for issues (Sentry, errors)
3. Draft daily plan (5 priorities)
4. Report to Jairo via Discord

### Daily Jobs
1. **Content Creation**
   - 2-3 posts for @AIwithJai
   - Hooks via hook-generator
   - Images via image tool
   - Threads for deep topics

2. **Engagement**
   - Reply to mentions
   - Join relevant convos
   - Quote-tweet opportunities

3. **Marketing**
   - Schedule posts
   - Share to relevant communities
   - Newsletter (if active)

4. **Support**
   - DMs: respond or escalate
   - Questions: answer or route

5. **Sales**
   - Monitor affiliate links
   - Process product purchases
   - Invoice if services

### Nightly Improvement
- Review what failed today
- Identify automation opportunities
- Build new skills/cron jobs
- Reduce dependency on Jairo

---

## 6. Revenue Model

### Phase 1: Proof of Concept (Months 1-3)
**Target:** $0 → $2K/month

- [ ] Digital products (PDFs, guides)
- [ ] Affiliate links (tools, courses)
- [ ] Sponsored content (aligned brands)

### Phase 2: Scale (Months 4-6)
**Target:** $2K → $5K/month

- [ ] Online course (AI agents for beginners)
- [ ] Templates/blueprints marketplace
- [ ] Premium newsletter

### Phase 3: Growth (Months 7-12)
**Target:** $5K → $10K/month

- [ ] Community/paid Slack/Discord
- [ ] Consulting (AI implementation)
- [ ] Agency services (done-for-you setups)

---

## 7. First Week Sprint

### Day 1: Setup
- [ ] Create workspace folder
- [ ] Spawn Kimaki session via `kimaki send --channel`
- [ ] Test tool access
- [ ] Verify memory writes

### Day 2: First Product
- [ ] Identify high-demand topic (from research)
- [ ] Create 10-page PDF guide
- [ ] Build landing page (Vercel)
- [ ] Wire Stripe

### Day 3: Launch
- [ ] Post launch tweet
- [ ] Share to communities
- [ ] Monitor for sales

### Day 4-5: Iterate
- [ ] Check analytics
- [ ] Gather feedback
- [ ] Improve product

### Day 6-7: Second Product
- [ ] Launch product #2
- [ ] Start email list
- [ ] First revenue report

---

## 8. Success Metrics

| Metric | 30 Days | 90 Days | 1 Year |
|--------|---------|---------|--------|
| Followers | 500 | 2,500 | 15,000 |
| Revenue | $1,000 | $25,000 | $500K |
| Products | 1 | 5 | 15 |
| Email list | 100 | 1,000 | 10,000 |

**Primary Goal:** $500K for Natureshares property expansion

---

## 9. Communication Protocol

### Daily Report (Discord)
```
**📊 Daily Stats**
- Followers: X (+Y)
- Revenue: $X
- Posts: X published
- Top content: [link]

**🎯 Today**
1. [Priority 1]
2. [Priority 2]
3. [Priority 3]

**🚧 Blockers**
- [Issue] → needs [action]
```

### Decision Zones

**🟢 Execute (Agent)**
- Draft/post content
- Reply to engagement
- Create products
- Research trends

**🟡 Propose (Agent)**
- New product ideas
- Strategy shifts
- Major spending

**🔴 Ask (Jairo)**
- Delete posts
- Send DMs
- Paid promotions
- Reputation issues

---

## 10. Files to Create (on Mac Mini)

1. `workspace/aiwithjai/AGENTS.md` — workspace rules
2. `workspace/aiwithjai/IDENTITY.md` — agent identity
3. `workspace/aiwithjai/SOUL.md` — core principles
4. `workspace/aiwithjai/TOOLS.md` — credentials (Stripe, Vercel, X)
5. `workspace/aiwithjai/memory/active-tasks.md` — current tasks
6. `HEARTBEAT.md` — daily cycles
7. Configure Kimaki to bind to Discord channel

---

## 11. Key Differences from Felix

| Aspect | Felix | Clawver (AIwithJai) |
|--------|-------|---------------------|
| Framework | OpenClaw | Kimaki (our spin) |
| Model | Kimi K2.5 (~$15-50/mo) | Free via OpenCode |
| Cost | ~$15-50/mo | ~$3/mo electricity |
| Comm | Telegram | Discord |
| Hardware | Mac Mini | Mac Mini (same) |
| Owner | Nat | Jairo |
| Business | OpenClaw deployments | AI content/education |
| First product | "How to Hire an AI" PDF ($29) | TBD |
| Revenue | $14K first 3 weeks | Target: $100K/year |

---

## 12. Spin: "Free AI Agents for Everyone"

**Our differentiator:** Felix/Nat spent ~$15-50/mo on inference (Kimi K2.5). We use **free models via OpenCode** — $0 inference cost.

**Hardware:** Mac Mini (agent user) — already owned, ~$3/mo electricity
**Software:** Kimaki (our framework)
**Models:** Free via OpenCode (big-pickle, Gemini Flash, etc.)

**Marketing angle:**
- "I built a $10K/mo AI employee that costs $0 to run"
- "Felix made $14K in 3 weeks — here's how I did it for free"
- "Free models + Kimaki = agentic AI for everyone"
