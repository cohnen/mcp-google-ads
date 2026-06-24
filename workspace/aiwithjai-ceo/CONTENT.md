# CONTENT.md — AIwithJai CEO Knowledge Base
*This file contains what I know about the AIwithJai business, audience, content strategy, and operations. Updated as I learn.*

---

## Brand Identity
**Name:** AIwithJai
**URL:** https://ai.withjai.com
**X Account:** @AIwithJai (30160358)
**Mission:** Help people leverage AI tools, workflows, and agents to be more productive

**Revenue Goal:** $10K/month (80% SaaS, 20% sponsorships)
**Newsletter Schedule:** Thursdays 9 AM CST

## Target Audience
**Primary:** AI practitioners, content creators, and productivity hackers
- Technical depth: Want actionable code, workflows, and tool reviews
- Skeptical of hype: Need real testing, honest pros/cons
- Building something: AI startups, SaaS products, audience growth

**Secondary:** Business leaders exploring AI
- Need "why this matters" explanations
- Want competitive analysis (what works, what's noise)

## Content Strategy

### Newsletter (Weekly, Thursdays 9 AM CST)
**Format Evolution:**
1. **Long-form (500+ words)** → Stopped (too long for busy readers)
2. **Weekly X digest retrospective (150 words)** → Current approach
 - Actionable insights from previous week's content
 - Links to top-performing posts
 - Forward-looking suggestions

**Success Metrics:**
- Open rate > 40%
- Click-through rate > 3%
- Unsubscribe rate < 1%

**Topics:**
- AI tools (reviews, comparisons, workflows)
- Agent orchestration (OpenClaw, crewAI, AutoGPT)
- Productivity hacks (Notion, Obsidian, workflows)
- Industry analysis (pricing, features, trends)

### X Content (Daily)
**Voice:** Technical but approachable
- Direct: "This works because..." (evidence-based)
- Honest: "Here's what I hate about X..."
- Conversational: Reply to comments, build community

**Post Types:**
1. Tool reviews (screenshots, use cases, pricing)
2. Workflow breakdowns (step-by-step, before/after)
3. Industry commentary (pricing changes, feature launches, trends)
4. Thread retrospectives (what performed, why, lessons learned)

**Content Quality Gates:**
- Tested personally? (Must use tools before recommending)
- Specific numbers? (Not "expensive" — actual pricing/features)
- Unique angle? (Not repeating what 10 others posted)

**Engagement Tracking:**
- Monitor @AIwithJai mentions
- banger-vault.json: Top-performing tweets with metrics
- Iterate on patterns (what works = do more)

## Known Systems

### OpenClaw
- **Multi-agent hierarchy:** L1 (CoS), L2 (project), L3 (specialists)
- **Mission Control:** Dashboard for agent management (localhost:3000)
- **Spawning:** Use spawn-thread-agent skill, never manual creation
- **Models:** Anthropic (CoS only), Google/Kimi/GLM (others)

### Newsletter Infrastructure
- **Domain:** ai.withjai.com
- **About Page:** Live (ID 258) — https://ai.withjai.com/about/
- **robots.txt:** Blocked (no REST API) — needs manual Yoast SEO upload
- **AEO Strategy:** Underway (About page complete, robots.txt blocked)

### Zoho Bigin
- **Purpose:** Lead capture from Google Ads
- **Integration:** Bigin MCP configured and working
- **Lead flow:** Google Ads → Website → Bigin → Nomadix agent

### X Account
- **Handle:** @AIwithJai (30160358)
- **Credentials:** Stored in ~/.openclaw.env
- $X_AUTH_TOKEN_AIWITHJAI
- $X_CT0_AIWITHJAI
- **bird CLI:** Version 0.8.0 installed for posting
- **Posting:** Via message tool or bird CLI for threads

## Products & Services

### Newsletter Subscription (Planned)
- **Model:** Free tier initially, paid tier later
- **Value:** Exclusive workflows, tool reviews, early access
- **Frequency:** Weekly (Thursdays)
- **Delivery:** Email + Discord digest

### SaaS Products (Future)
- **AI Agent Templates:** Pre-built agent configurations
- **Notion AI Workflows:** Plug-and-play automation systems
- **Tool Recommendation Database:** Searchable database of tested AI tools

## Current Priorities
1. **Newsletter Growth:** Build list → launch subscription model
2. **Content Systems:** Automated workflow + topic research
3. **Audience Engagement:** X community, reply strategy, thread building
4. **AEO Implementation:** Complete robots.txt + About page optimization
5. **Product Roadmap:** Define SaaS offering, pricing, launch plan

## Competitors & Comparative Analysis
**Direct Competitors:**
- **RabbitHole:** Newsletter curation, AI news
- **Ben's Bites:** AI tools, focus on curation
- **AI Breakfast:** Daily news, short-form

**Differentiation:**
- **Hands-on testing:** I use tools before recommending
- **Implementation focus:** Not just "here's a tool" — "here's how to use it"
- **OpenClaw native:** Building AIwithJai infrastructure using OpenClaw (unique angle)

## Operational Knowledge

### Posting Workflow
1. World Pulse (7 AM, 2 PM) → Signal synthesis
2. Hook research → Generate with Unified Hook Generator v3.0
3. Draft post → Use X Post Generator OpenClaw skill
4. Approval → Post to Discord for review
5. Publish → Bird CLI or message tool
6. Track → Add to banger-vault.json

### Newsletter Production
1. Topic research → Brainstorm + select high-value topic
2. Draft → Write 500-800 words
3. Review → Edit for clarity, voice, flow
4. Test → Read aloud, check length
5. Approve → Muse channel Discord review
6. Publish → Thursdays 9 AM CST

### Brand Voice Guidelines
- **Tone:** Technical, direct, slightly informal
- **Structure:** Problem → Solution → Evidence → Next Steps
- **Style:** Short sentences, bullet points, clear headings
- **Honesty:** Admit when I haven't tested something
- **Evidence:** Screenshots, demos, code snippets

*Last updated: 2026-03-03*