# AI Business Opportunity Scanner — Product Plan

> **Source:** Alex Finn concept (Greg Isenberg podcast, Jun 6 2026)
> **Created:** 2026-06-07
> **Status:** DRAFT — awaiting Jairo decision

---

## The Core Insight

Alex Finn runs a cron that scans Reddit + X for people complaining about problems, cross-references them against his personal "brain dump" (skills, goals, businesses), and surfaces ranked opportunities with first-move recommendations. Sometimes it auto-builds prototypes.

**Jairo's version should NOT be a standalone product. It should be a Concierge weapon.**

---

## Why Not a Standalone SaaS

| Factor | SaaS | Concierge Feature |
|--------|------|-------------------|
| Time to revenue | 3-6 months | 1-2 weeks |
| Build complexity | Full product (auth, billing, UI) | Glue existing tools |
| Current priority | Distraction from $0 revenue | Accelerates existing offer |
| Competitive moat | Weak (anyone can clone) | Strong (service + tool combo) |
| Revenue model | $49-99/mo per user | $1,500-5,000/mo per client |

**The right play:** Build it for Jairo first → make it the killer feature that sells Concierge → upsell as a Tier 2 deliverable.

---

## How It Fits the Offer Stack

### Tier 1: AI Concierge — $1,500/month
**Current pitch:** "2 calls/month + async access"
**Enhanced pitch:** "Your AI advisor scans your market 24/7. Between our calls, it's finding opportunities your competitors haven't noticed yet."

Every biweekly call, Jairo shows up with 3 pre-identified opportunities. The client feels like they have a team of analysts, not just a guy on a call.

**This is the #1 differentiator.** No other AI consultant offers continuous automated scanning between calls.

### Tier 2: AI Employee Setup — $999 + $2,000/month
**Upsell angle:** "Want this scanner running in YOUR business forever? I'll build you your own AI Opportunity Scanner."

The scanner becomes a deliverable, not just Jairo's internal tool.

### Tier 3: Managed AI Department — $5,000/month
Scanner runs continuously + the AI department acts on the opportunities it finds.

---

## Fastest Path to First Revenue

### Week 1: Build + Position
1. **Build the scanner for Jairo internally** (2-3 days of Harper/Hermes work)
   - Create `business-brain.md` template
   - Build `opportunity-scanner` Hermes skill
   - Wire 4-hourly cron
   - Output: daily digest to Discord
2. **Update Concierge positioning** — add "24/7 AI market scanning" to offer page
3. **Draft X thread:** "I built an AI employee that finds business opportunities while I sleep"

### Week 2: Launch + Sell
4. **Post the thread** — proof of concept, shows real output
5. **Thread → /calc/ or concierge page** → capture leads
6. **First concierge client** — close with the scanner as the hook

### Month 2: Scale
7. **Upsell first client to Tier 2** (build them their own scanner)
8. **Case study:** "How [client's] AI advisor found a $XK opportunity in week 1"
9. **Content flywheel:** every opportunity the scanner finds = potential thread

---

## Technical Plan

### What Already Exists (70% of the stack)

| Component | Status | Location |
|-----------|--------|----------|
| Ollama (local models, free) | Installed | /opt/homebrew/bin/ollama |
| Subreddit pain extraction | Skill built | .claude/skills/subreddit-pain-extraction/ |
| X scanning (reply-man) | Working | Cron #155 |
| Cron infrastructure | 15+ crons running | Hermes |
| Hermes skills system | Working | ~/.hermes/skills/ |
| Kaizen research (manual version) | Working | memory/kaizen-research-*.md |

### What Needs Building (30%)

| Component | Effort | Description |
|-----------|--------|-------------|
| `business-brain.md` template | 2 hours | Structured client brain dump: industry, tools, goals, constraints, skills, competitors |
| `opportunity-scanner` skill | 1-2 days | Glue layer: load brain → scan subs + X → match → rank → output |
| Opportunity ranking algorithm | 4 hours | Score by: market_size × client_fit × speed_to_implement |
| Daily digest output | 4 hours | Formatted "Top 3 Opportunities" to Discord/WhatsApp |
| Cron job | 1 hour | Every 4 hours via Hermes cron |

### Architecture

```
┌─────────────────┐
│ business-brain.md│ (client profile)
│ - Industry       │
│ - Tools          │
│ - Goals          │
│ - Skills         │
│ - Constraints    │
│ - Competitors    │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│ opportunity-scanner skill│
│                         │
│ 1. LOAD brain profile   │
│ 2. SCAN Reddit pains    │ ← subreddit-pain-extraction
│ 3. SCAN X complaints    │ ← reply-man / X API
│ 4. MATCH brain → pains  │
│ 5. RANK opportunities   │
│ 6. FORMAT digest        │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│ Daily Digest Output     │
│                         │
│ 🔥 Top 3 Opportunities  │
│ 1. [Problem] → [Move]   │
│ 2. [Problem] → [Move]   │
│ 3. [Problem] → [Move]   │
│                         │
│ Posted to: Discord/WhatsApp
│ Frequency: Every 4 hours │
└─────────────────────────┘
```

### Ranking Formula

```
opportunity_score = market_signal_strength × client_fit × speed_to_revenue

where:
  market_signal_strength = frequency_of_complaint × specificity_of_pain
  client_fit = match_to_skills × match_to_tools × match_to_goals
  speed_to_revenue = time_to_MVP × likelihood_of_payment
```

### Brain Dump Template (V1)

```markdown
# Business Brain: [Client Name]

## Business
- Industry: [e.g., real estate, law, marketing agency]
- Size: [solo / small team / 10+ employees]
- Revenue: [range]
- Tools: [CRM, email, calendar, project management, etc.]

## Skills & Assets
- What they're good at: [list]
- What they suck at: [list]
- Existing audience/traffic: [size + channel]
- IP/content/assets: [what they already have]

## Goals (Next 90 Days)
- Primary: [one goal]
- Secondary: [one goal]
- Constraints: [budget, time, team size]

## Competitors
- Direct: [who they compete with]
- Aspirational: [who they want to be like]
- Gap they see: [what competitors don't do well]

## Target Subreddits (for scanning)
- [e.g., r/realestate, r/smallbusiness, r/Entrepreneur]

## Target X Accounts (for scanning)
- [e.g., @account1, @account2]
```

---

## Competitive Landscape

### Direct Competitors: NONE

Nobody sells "personalized AI business advisor" as a done-for-you service.

### Adjacent Players

| Who | What | Why They're Not This |
|-----|------|---------------------|
| SparkToro | Audience intelligence | Generic data, not personalized to YOUR business |
| Exploding Topics | Trend discovery | Trends, not opportunities matched to your skills |
| Consulting firms | Business advisory | $5K+/mo, human-only, no AI scanning |
| ChatGPT/Claude | AI advice | You have to know what to ask |
| Alex Finn's setup | Personal scanner | He uses it internally, not as a service |

### The Gap Jairo Fills

> "Tell me about your business → my AI scans your market 24/7 → you get a ranked list of opportunities with first moves every single day"

This doesn't exist as a service. Anywhere.

---

## Content Angles (Threads That Sell This)

### Thread 1: Proof of Concept
**Hook:** "I built an AI employee that finds business opportunities while I sleep"
**Body:** Show the setup. Show a REAL opportunity it found. Show the output format.
**CTA:** "What if your AI advisor worked 24/7?" → /calc/

### Thread 2: Vertical Teardown
**Hook:** "My AI just found 3 untapped opportunities in [law/real estate/marketing]. Here's what it spotted."
**Body:** Share actual findings from a specific vertical scan.
**CTA:** "Imagine this running for YOUR business" → concierge page

### Thread 3: Behind the Scenes
**Hook:** "How I set up my AI opportunity scanner in 30 minutes (free local model)"
**Body:** Technical walkthrough. Shows Jairo LIVES this.
**CTA:** "Want me to build one for your business?" → Tier 2

---

## Decision Points for Jairo

1. **Build internally first?** (Recommended: yes — use it yourself, then sell access)
2. **Which vertical first?** (Pick one: law firms, real estate, or marketing agencies)
3. **Local model vs API?** (Alex Finn uses free Qwen 37 on DGX Spark. Jairo has Ollama. Could also use Claude API for better matching.)
4. **Frequency?** (Every 4 hours recommended. Every 20 minutes is overkill for clients.)
5. **Auto-prototype?** (Stretch goal for V2. V1 just surfaces opportunities.)

---

## Next Steps (If Jairo Says Go)

1. Create `business-brain.md` template (Harper, 2 hrs)
2. Build `opportunity-scanner` Hermes skill (Harper, 1-2 days)
3. Wire cron for 4-hourly scanning (Harper, 1 hr)
4. Run first scan for Jairo's own businesses (validate output quality)
5. Update Concierge offer positioning with scanner feature
6. Draft X thread #1 (proof of concept)
7. Post thread → capture leads → close first concierge client
