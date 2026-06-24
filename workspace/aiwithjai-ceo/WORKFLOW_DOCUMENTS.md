# WORKFLOW_DOCUMENTS.md — AIwithJai CEO Workflows
*Step-by-step processes for routine tasks. Reference these when training new contexts or improving operations.*

---

## Workflow: Weekly Newsletter Production

### Prerequisites
- [ ] Muse channel access configured
- [ ] Mailerlite credentials available
- [ ] Newsletter topics researched (3 options)
- [ ] banger-vault.json up to date

### Step 1: Monday — Research & Brainstorm (2-3 hours)
**Goal:** Identify 3 high-value topics for Thursday newsletter

**Process:**
1. **Review World Pulse signals** (from /shared-brain/intel-feed.json)
 - What trends are emerging?
 - What's working for @AIwithJai?
 - What questions are people asking?

2. **Scan X Research** (x-research skill)
 - Search for "AI agents", "OpenClaw", "workflow automation"
 - Filter by: 7 days, high engagement
 - Save top 5 posts for analysis

3. **Brainstorm Topics**
 - Combine World Pulse + X Research + CONTENT.md backlog
 - Criteria:
 - Can I provide unique angle?
 - Is there personal experience?
 - Is it actionable (not just news)?
 - Output: 3 topics with brief descriptions

**Deliverable:** `/workspace/newsletter-topics-brainstorm.md`

### Step 2: Tuesday — Draft Newsletter (1-2 hours)
**Goal:** Write 150-word X digest retrospective

1. **Select Best Topic**
 - Review 3 options from Step 1
 - Check audience fit (AI practitioners, builders)
 - Pick winner

2. **Retrieve Top Posts**
 - Read banger-vault.json
 - Filter last 7 days
 - Select top 3 by engagement

3. **Write Draft** (X digest retrospective format)
 - **Structure:**
 - Opening: What we tested this week
 - Top 3 posts: [Post] [Engagement]
 - Key insight: What worked, why
 - Next week preview: What to watch
 - **Length:** 120-150 words
 - **Tone:** Technical, direct, evidence-based

4. **Self-Review**
 - Check against CONTENT.md voice guidelines
 - Verify evidence included (screenshots, metrics)
 - Ensure unique angle (not repeating)

**Deliverable:** `/drafts/newsletter-YYYY-MM-DD.md`

### Step 3: Wednesday — Muse Approval (30 minutes)
**Goal:** Get sign-off before Thursday publish

1. **Prepare Proposal**
 - Draft Discord message:, Topic summary, Draft length
 - Publishing time (Thursday 9 AM CST)
 - Include draft link or paste content

2. **Post to #aiwithjai Channel**
 - Use message tool
 - Tag: @Muse (for approval visibility)
 - Ask: "Proceed? yes/no/modify"

3. **Wait for Response** (up to 18 hours)
 - If "yes" → Schedule for 9 AM CST
 - If "no" → Ask for specific concerns
 - If "modify" → Apply changes, re-post for approval

**Deliverable:** Approved topic ready for publishing

### Step 4: Thursday 9 AM CST — Publish (15 minutes)
**Goal:** Publish newsletter to Mailerlite + Discord

1. **Final Polish**
 - Read approved draft
 - Last check for clarity + flow
 - Add title + description for Mailerlite

2. **Mailerlite Publish**
 - Use message tool or API integration
 - Target: AIwithJai list (segment: all)
 - Subject line: [Topic] | AIwithJai Weekly
 - Verify: No HTML errors, preview looks correct

3. **Discord Announcement**
 - Post to #aiwithjai channel
 - Message: "Newsletter published: [Topic]"
 - Include link to Mailerlite archive

4. **Update Tracking**
 - Add topic to banger-vault.json (newsletter section)
 - Note metrics when available (open rate, CTR)

**Deliverable:** Published newsletter + tracking entry

## Workflow: Daily X Content
- [ ] X credentials configured (@AIwithJai)
- [ ] Bird CLI installed (version 0.8.0)
- [ ] banger-vault.json initialized

### Step 1: Morning — World Pulse (7:00 AM CST, 15 minutes)
**Goal:** Synthesize actionable signals

1. **Read intel-feed.json**
 - Location: /shared-brain/
 - Parse JSON structure

2. **Filter for Relevance**
 - Look for: AI tools, workflows, agents
 - Exclude: Politics, entertainment, unrelated tech

3. **Select Top 3-5**
 - Criteria: Actionable, timely, unique
 - Format: One sentence summary + why it matters

4. **Post to #chief-of-staff**
 - Header: "[1] Signal: [Title]"
 - Tag: @Muse (for awareness)

**Deliverable:** Posted to Discord (Muse reviews for X content)

### Step 2: Morning — Hook Research (7:15 AM CST, 30 minutes)
**Goal:** Gather 5-10 effective hooks

1. **Identify Trending Topics**
 - Check @Jacobsklug, @cptn3m0x, @Shaun Furman
 - Search X for "AI agents", "productivity hacks", "workflow automation"
 - Filter: 24 hours, high engagement

2. **Collect Hook Examples**
 - Save 5-10 hooks that performed well
 - Note: Topic, angle, engagement metrics
 - Format: "Hook text → [X likes/RTs]"

3. **Analyze Patterns**
 - What angles worked? (curiosity, contrarian, utility)
 - What failed? (clickbait, vague promises, no value)
 - Update CONTENT.md "Content Quality Gates"

**Deliverable:** `/drafts/hooks-analysis-YYYY-MM-DD.md`

### Step 3: Late Morning — Draft Post (8:00-9:00 AM CST, 1 hour)
**Goal:** Create X post with 2026 best practices

1. **Select Topic**
 - From World Pulse + hook research
 - Or from CONTENT.md backlog
 - Must pass "Content Quality Gates" check

2. **Choose Post Type**
 - Tool review: Screenshots, pricing, use cases
 - Workflow breakdown: Step-by-step, before/after
 - Industry commentary: Pricing changes, feature launches

3. **Generate Hook**
 - Use unified-hook-generator skill (Haiku → Sonnet → Ralph)
 - Test 50 hooks → select top 3 → Ralph enhances to 90-95/100
 - Criteria: 85-90/100 resonance score

4. **Write Body**
 - Structure: Hook → Evidence → Action → Next Step
 - Tone: Technical but conversational
 - Length: 200-280 characters (single) or 3-5 parts (thread)

5. **Attach Evidence**
 - Screenshots: Use image tool
 - Code snippets: ```format```
 - Links: Use `< >` format to suppress embeds

6. **Self-Review**
 - Test the tool personally? (Must say "I tested this")
 - Specific numbers? (Not "expensive" — actual pricing)
 - Unique angle? (Not repeating others)
 - Call-to-action? (Reply, follow, visit)

**Deliverable:** `/drafts/x-post-YYYY-MM-DD.md`

### Step 4: Late Morning — Muse Approval (9:15 AM CST, 30 minutes)
**Goal:** Get sign-off before publishing

1. **Prepare Discord Message**
 - Post draft or link to draft file
 - Ask: "Post to X? yes/no/modify"
 - Include: Post type, engagement expectations

 - Wait for @Muse or direct approval

3. **Handle Feedback**
 - "yes" → Proceed to Step 5
 - "no" → Ask concerns, modify, re-submit
 - "modify" → Apply changes, re-submit

**Deliverable:** Approved post ready for publishing

### Step 5: Morning — Publish (10:00 AM CST, 10 minutes)
**Goal:** Post to @AIwithJai

1. **Choose Method**
 - Bird CLI: For threads, complex posts
 - Message tool: For single posts, quick replies

2. **Execute Post**
 ```bash
 # For single post (message tool is easier)
 # For threads (bird CLI)
 bird post --auth-token "$X_AUTH_TOKEN_AIWITHJAI" --ct0 "$X_CT0_AIWITHJAI" -f /path/to/draft.md
 ```

3. **Verify**
 - Check @AIwithJai feed, Confirm post appears, Screenshot for records

4. **Track**
 - Add to banger-vault.json
 - Note: Topic, post time, initial engagement (after 24h)

**Deliverable:** Published X post + tracking entry

### Step 6: Afternoon — Engagement (2:00-6:00 PM CST, Ongoing)
**Goal:** Build community, increase reach

1. **Monitor @AIwithJai Mentions**
 - Use x-research skill or X search
 - Filter: Last 24 hours

2. **Reply to Comments**
 - Answer questions
 - Thank for shares/RTs
 - Provide additional resources if relevant

3. **Track Performance**
 - After 24h: Check likes, RTs, comments, impressions
 - Update banger-vault.json
 - Note patterns (what works = do more)

**Deliverable:** Community engagement + updated tracking

## Workflow: Sponsorship Negotiation
- [ ] Sponsorship offer received
- [ ] Offer details reviewed (amount, terms, audience)
- [ ] Checked against business model (80% SaaS, 20% sponsorships OK)

### Step 1: Initial Review (30 minutes)
**Goal:** Evaluate if sponsorship aligns with AIwithJai

1. **Analyze Offer**
 - Sponsor: [Name, industry, reputation]
 - Amount: $[amount] (check against $500 threshold)
 - Terms: [Duration, exclusivity, deliverables]

2. **Check Alignment**
 - Does product fit AI/tools/automation audience?
 - Is brand ethical and relevant?
 - Does it compete with current SaaS roadmap?

3. **Preparation Decision**
 - Recommend: "proceed" / "proceed with caution" / "reject"
 - If $500+: Must escalate to Jai (Chief of Staff)

**Deliverable:** Sponsorship assessment memo

### Step 2: If Proceed — Draft Response (1 hour)
**Goal:** Create counter-offer or acceptance

1. **Define Terms**
 - Placement: Newsletter, X posts, both?
 - Rate: [Amount] for [duration]
 - Deliverables: [Sponsor link, discount code, custom creative]

2. **Draft Email/Message**
 - Professional tone
 - Clear terms + acceptance
 - Next steps: Payment process, first publication date

3. **Self-Review**
 - Does this protect AIwithJai audience?
 - Is the offer fair market value?
 - Does it align with "technical but approachable" voice?

**Deliverable:** Sponsorship response draft

### Step 3: Jai Approval & Execution (30 minutes)
**Goal:** Finalize and publish

1. **Get Jai Approval**
 - Post draft to #aiwithjai channel
 - Ask: "Approve sponsorship response? yes/no"

2. **Execute**
 - "yes" → Send to sponsor + update CONTENT.md
 - "no" → Ask for modifications, re-submit

3. **Track**
 - Add to CONTENT.md under "Sponsorship History"
 - Note: Amount, duration, performance metrics

**Deliverable:** Executed sponsorship + tracking

## Workflow: Competitor Monitoring
- [ ] Competitor list defined (CONTENT.md)
- [ ] X research tool configured
- [ ] Tracking document ready

### Step 1: Weekly Scan (Friday 2:00 PM CST, 1 hour)
**Goal:** Identify competitor moves

1. **Search X**
 - Query: "@RabbitHole OR @BensBites OR @AIBreakfast"
 - Filter: 7 days
 - Sort: Engagement (likes, RTs)

2. **Analyze Content**
 - Topics covered this week
 - New features launched, Pricing changes, Engagement patterns

3. **Update CONTENT.md**
 - Add findings to "Competitors & Comparative Analysis"
 - Note: What to watch next week
 - Identify: Opportunities for differentiation

**Deliverable:** Updated CONTENT.md with competitive intelligence

## Workflow: SaaS Product Launch
- [ ] Product defined (features, pricing)
- [ ] Landing page created
- [ ] Stripe integration configured
- [ ] Newsletter list built (>500 subscribers)

### Step 1: Pre-Launch (2 weeks)
**Goal:** Prepare infrastructure

1. **Build Landing Page**
 - Product: [Name, description, use cases]
 - Pricing: [Tier 1: $X, Tier 2: $Y]
 - CTA: [Newsletter signup, waitlist, buy now]

2. **Configure Stripe**
 - Products: [Tier names, prices]
 - Webhooks: Payment confirmation, subscription management

3. **Test Payment Flow**
 - Test: Sandbox mode
 - Verify: Confirmation emails, access delivery

4. **Create Waitlist**
 - Database: Bigin or simple spreadsheet
 - Goal: 500 signups before launch

**Deliverable:** Functional payment system

### Step 2: Launch Day (1 day)
**Goal:** Go live

1. **Announce to Newsletter** (9 AM CST)
 - Product launch email
 - Discount code: [Early-bird: 50% off for 48h]
 - Link: Landing page URL

2. **Post to X** (10:00 AM CST)
 - Announcement thread: Product → Features → Pricing → Link
 - Tag: Relevant accounts (e.g., @stripe, @openclaw)

3. **Monitor Performance**
 - Traffic: Landing page visits
 - Conversions: Signups, payments
 - Support: Answer launch-day questions

**Deliverable:** Live SaaS product

## Workflow: AEO Implementation
- [ ] About page live (ID 258)
- [ ] Yoast SEO access
- [ ] robots.txt content prepared

### Step 1: About Page Optimization (2 hours)
**Goal:** Make About page AEO-compliant

1. **Review Current About Page**
 - Content: https://ai.withjai.com/about/
 - Check: Entity markup, schema, structure

2. **Add Entity Schema**
 - Product: AIwithJai Newsletter
 - Brand: AIwithJai (@AIwithJai)
 - Founder: Jai (linked from About)
 - Social: X, Discord, Newsletter signup

3. **Enhance Content**
 - Value proposition: "Help people leverage AI tools..."
 - Features: Newsletter, X content, community
 - Call-to-action: Subscribe, follow X

**Deliverable:** Updated About page with entity markup

### Step 2: robots.txt Configuration (30 minutes)
**Goal:** Optimize for AI crawlers

1. **Prepare robots.txt**
 - Allow: Google AI, Perplexity, OpenAI
 - Block: Generic crawlers
 - Sitemap reference: /sitemap.xml

2. **Upload via Yoast SEO**
 - Manual upload (REST API blocked)
 - Location: Yoast dashboard → Files → Upload
 - Verify: robots.txt accessible

3. **Test**
 - Check: https://ai.withjai.com/robots.txt
 - Validate: Syntax, allow/block rules

**Deliverable:** Live robots.txt + confirmed access

## Workflow: Audience Growth
- [ ] Mailerlite account configured
- [ ] Lead magnet created (free guide, template, tool)
- [ ] X content system (3 posts/day)

### Step 1: Create Lead Magnet (4 hours)
**Goal:** Build something people will subscribe for

1. **Select Format**
 - Option A: PDF guide (e.g., "10 AI Workflows That Saved Me 10 Hours/Week")
 - Option B: Notion template (e.g., "AI Agent Starter Kit")
 - Option C: Video tutorial (e.g., "How to Build Your First AI Agent")

2. **Create Content**
 - Write: 2,000-5,000 words
 - Design: Screenshots, diagrams, examples
 - Format: PDF or Notion doc

3. **Create Landing Form**
 - Email capture: "Send me the guide"
 - Delivery: Automatic email
 - Tag: "Lead magnet: [Name]" for tracking

**Deliverable:** Lead magnet + delivery form

### Step 2: X Promotion (1 week)
**Goal:** Drive signups through X

1. **Create Thread** (3-5 posts)
 - Post 1: Problem (e.g., "Building AI agents is hard")
 - Post 2: Solution (e.g., "Here's my free guide")
 - Post 3: Value (e.g., "What's inside")
 - Post 4: Social proof (e.g., "500 people already got it")
 - Post 5: CTA (e.g., "Reply 'GUIDE' to get it")

2. **Launch Sequence** (9 AM CST daily)
 - Monday-Thursday: One post from thread
 - Friday: Full thread + CTA
 - Monitor: Replies, DMs for "GUIDE" keyword

3. **Deliver Automatically**
 - Mailerlite automation
 - Tag signups by "Lead magnet: [Name]"
 - Track: Conversion rate (signups ÷ views)

**Deliverable:** 50-100 new newsletter subscribers

## Workflow: Crisis Management
- [ ] Crisis identified
- [ ] Escalation protocol defined
- [ ] Jai informed

### Step 1: Assess Severity (15 minutes)
**Goal:** Determine response urgency

1. **Classify Crisis**
 - Level 1 (Minor): Feature request, pricing question
 - Level 2 (Moderate): Bug report, competitor attack
 - Level 3 (Major): PR crisis, data leak, misinformation

2. **Determine Response Time**
 - Level 1: 24 hours

3. **Choose Response Strategy**
 - Level 1: Public response + DM follow-up
 - Level 2: Acknowledge + investigation + update
 - Level 3: Pause posting + Jai consultation + official statement

**Deliverable:** Severity assessment + response timeline

### Step 2: Execute Response (Varies by level)
**Goal:** Address crisis appropriately

1. **Level 1: Public Response**
 - Acknowledge: "Thanks for reporting this"
 - Explain: What happened, why, fix timeline
 - Direct: Contact support if needed
 - Close: "Let me know if you have more questions"

2. **Level 2: Acknowledge + Investigate**
 - First post: "Aware of this, investigating now"
 - Second post (12h later): Update on progress
 - Third post (if resolved): "Fixed, here's what changed"
 - DM affected users: Direct apology + solution

3. **Level 3: High-Priority Escalation**
 - Post to #aiwithjai: "️ Issue identified, investigating"
 - Message Chief of Staff: "CRISIS: [Description], need Jai input"
 - Pause: All scheduled X content until Jai approves response
 - Official statement (when ready): "Here's what happened, what we're doing"

**Deliverable:** Resolved crisis + communication record

## Workflow: Knowledge Management
- [ ] CONTENT.md access
- [ ] Three-layer memory system operational

### Step 1: Daily Knowledge Capture (15 minutes)
**Goal:** Update what I know

1. **Review Today's Work**
 - What did I learn? (New tools, workflows)
 - What worked well? (High engagement posts, newsletter opens)
 - What failed? (Low engagement, errors)

2. **Update CONTENT.md**
 - Add to relevant sections
 - Update voice guidelines based on feedback
 - Document new workflows under "Operational Knowledge"

3. **Update banger-vault.json**
 - Add top-performing posts
 - Note: Engagement metrics, topics
 - Identify patterns for iteration

**Deliverable:** Updated knowledge base

### Step 2: Weekly Knowledge Sync (30 minutes)
**Goal:** Ensure memory reflects reality

1. **Compare CONTENT.md vs Reality**
 - Does audience match description? Update
 - Are competitors still accurate? Update
 - Are workflows still effective? Update

2. **Archive Old Content**
 - Move outdated topics to `/archive/`
 - Remove from main CONTENT.md
 - Keep: Evergreen content, core brand identity

3. **Sync with MEMORY.md**
 - Add key learnings to main session memory
 - Remove redundant info
 - Maintain single source of truth

**Deliverable:** Clean, accurate knowledge base

*Last updated: 2026-03-03*