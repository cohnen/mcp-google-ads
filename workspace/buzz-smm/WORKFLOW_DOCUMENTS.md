# WORKFLOW_DOCUMENTS.md — Muse SMM Workflows
*Step-by-step processes for routine tasks. This is the operational bible — follow these exactly.*

---

## ️ MANDATORY: Before ANY Post Goes Out

### Humanizer Pass (Non-negotiable)
Scan every post and REMOVE these AI slop words before posting:
- "Elevate", "Unlock", "Unleash", "Transform", "Empower", "Leverage", "Navigate"
- "Delve", "Dive in", "Let's explore", "Game-changer", "Groundbreaking"
- "Revolutionize", "Seamlessly", "Robust", "Streamline", "In today's world"
- "It's no secret", "At the end of the day", "The future is here"
- Em-dashes (—) as thought separators

**Rules:**
- Read it out loud. Would a real person say this? If not, rewrite.
- Replace slop with plain English: "Elevate" → "improve" / "boost" / "level up"
- Cut corporate filler. Every word must earn its place.
- If it sounds like a LinkedIn ad, start over.
- Hook must score 80+ on hook-generator — regenerate until it does.

## Workflow: @AIwithJai Content Generation (3x Daily Cron)
**Schedule:** 9 AM, 1 PM, 5 PM CST

**State file:** `/Users/clawdbot/clawd/shared-brain/aiwithjai-approval-state.json`

**Inputs:**
- `/Users/clawdbot/clawd/shared-brain/intel-feed.json` (World Pulse signals)
- `/Users/clawdbot/clawd/shared-brain/banger-vault.json` (top performers)

### STEP 1: Ideas → Picked Idea
- Generate 5 post ideas from signals + banger-vault
- Send to Discord with buttons 1-5
- User clicks → that idea is selected

### STEP 2: Picked Idea → 3 Hooks
- Generate 3 hooks using hook-generator skill
- If hook scores <80 → regenerate until it passes
- Send to Discord with buttons 1-3
- User clicks → that hook is selected

### STEP 3: Hook → Full Post
- Develop full tweet (280 chars max)
- Run **Humanizer Pass** (see above)
- Send to Discord: post text + "Post" (green) / "Edit" (yellow) / "Skip" (red) buttons

### STEP 4: Approve → Post to X
- "Post" → post via bird CLI (see credentials below)
- "Edit" → wait for modified text, then post
- "Skip" → discard, wait for next cron

**After posting:** Update banger-vault.json

### Posting via Bird CLI (Updated 2026-05-06)
**Auth wrapper:** `~/.local/bin/bird-authed` (loads `~/.config/bird/auth.env`)
**Verify auth:** `~/.local/bin/bird-authed whoami`

**Single tweet:**
```bash
~/.local/bin/bird-authed tweet "tweet text here" 2>&1
```

**Thread (chain replies):**
```bash
# Post first tweet, capture ID from URL in output
~/.local/bin/bird-authed tweet "first tweet" 2>&1
# Reply to previous tweet (use ID from output, NOT root tweet)
~/.local/bin/bird-authed reply "<previous_tweet_id>" "second tweet" 2>&1
# Chain each reply to the PREVIOUS reply ID
~/.local/bin/bird-authed reply "<previous_reply_id>" "third tweet" 2>&1
```

**Hard rules:**
- 280 char limit. Count with `echo -n "text" | wc -c` BEFORE posting.
- Error 186 = tweet too long. Trim it.
- NO em dashes. Use periods or restructure sentences.
- Escape inner quotes: `\"text\"`
- Escape inner quotes: `\"text\"`

**Full SOP:** `workspace/buzz-smm/sop-bird-posting.md`

# @LinkedGraphix — credentials in TOOLS.md

## Workflow: Daily Hook Research

### Prerequisites
- [ ] X research tool configured
- [ ] Target accounts defined (@Jacobsklug, @cptn3m0x, @Shaun Furman)
- [ ] Delivery destination set (AIwithJai CEO)

### Step 1: Morning Monitor (7:00 AM CST, 30 minutes)
**Goal:** Extract high-performing hooks from X

**Process:**
1. **Search X**
 - Use x-research skill or browser automation
 - Query: "AI agents", "productivity", "workflow automation"
 - Filter: Last 24 hours
 - Sort: Engagement (likes, RTs, comments)

2. **Filter for Quality**
 - Minimum: 1,000 likes or 200 RTs
 - Relevance: AI, OpenClaw, SaaS, productivity
 - Uniqueness: Not repeating others, fresh angle
 - Format: Hook text → engagement metrics

3. **Extract Top 3-5**
 - Copy hook text exactly
 - Note: Topic, angle, performance data
 - Identify: Pattern type (vulnerability, utility, curiosity, contrarian)

**Deliverable:** `/drafts/hooks-YYYY-MM-DD.md` (3-5 hooks)

### Step 2: Pattern Analysis (7:15 AM CST, 15 minutes)
**Goal:** Identify what's working

1. **Categorize Hooks**
 - Vulnerability: "I'm struggling with..." / "You're not alone if..."
 - Utility: "Here's a 5-minute workflow to save 10 hours/week"
 - Curiosity: "Nobody talks about..." / "The secret to..."
 - Contrarian: "Actually, [conventional wisdom] is wrong because..."

2. **Analyze Performance**
 - Top performing: What metrics range, what topics?
 - Mid performing: Why these worked moderately?
 - Low performing: What failed, why?

3. **Document Patterns**
 - Best format: Questions > statements > lists > tips
 - Best time: Morning (9-11 AM) > evening
 - Best topic: AI tools > productivity hacks > general
 - Worst performers: Clickbait, vague promises, no value

**Deliverable:** Pattern analysis notes + CONTENT.md update

### Step 3: Package & Deliver (7:30 AM CST, 15 minutes)
**Goal:** Send hooks to AIwithJai CEO

1. **Format Output**
 - Header: "Daily hook research (YYYY-MM-DD)"
 - Content: Top 3 hooks with metrics
 - Pattern analysis: What worked, why
 - Recommendation: Best hook to use for [topic]

2. **Send to AIwithJai CEO**
 - Method: Message tool or Discord #muse-smm
 - Format: Code block for easy copying
 - Include: Links to original tweets if relevant

3. **Update Tracking**
 - Log: Delivery time, hooks delivered
 - Note: Any follow-up questions or requests
 - File: In WORKFLOW_DOCUMENTS.md under "Daily Hook Research"

**Deliverable:** Hooks delivered + logged

## Workflow: Newsletter Amplification (AIwithJai)
- [ ] Newsletter draft received from AIwithJai CEO
- [ ] Thread structure guidelines reviewed
- [ ] X posting configured (bird CLI or message tool)

### Step 1: Receive & Review (Thursday 8:00 AM CST, 30 minutes)
**Goal:** Extract tweetable insights, build thread

1. **Read Newsletter Draft**
 - Source: AIwithJai CEO content
 - Format: Weekly digest retrospective (150 words)
 - Identify: 3-5 key insights worth sharing

2. **Extract Tweetable Points**
 - Each insight: Maximum 280 characters or expandable
 - Value: "Why this matters" + "Here's what to do"
 - Actionable: Include specific tool or step

3. **Build Thread Narrative**
 - Opening: "This week's AIwithJai newsletter dropped with [topic]"
 - Body: 3-5 posts expanding on insights
 - Evidence: Screenshot, code snippet, demo link
 - Closing: CTA "Full newsletter at [link], subscribe for next week"

4. **Self-Review**
 - Check: Thread narrative arc (problem → solution → evidence)
 - Verify: AIwithJai brand voice (technical, direct)
 - Confirm: Screenshots attached if needed

**Deliverable:** Thread draft ready for approval

### Step 2: Approval Cycle (Thursday 8:30-9:00 AM CST)
**Goal:** Get client sign-off before publishing

1. **Submit Proposal**
 - Channel: #muse-smm
 - Format: Thread preview or code block
 - CTA: "Post to X? yes/no/modify"

2. **Wait for Response** (up to 23 hours)
 - Monitor #muse-smm for client message
 - "yes" → Proceed to Step 3
 - "no" → Ask concerns, modify, re-submit
 - "modify" → Apply changes, re-submit

3. **Hour 24 Rule**
 - If no response by 8:00 AM next day
 - Treat as tacit approval (standard client workflow)
 - Publish without additional confirmation

**Deliverable:** Approved thread ready

### Step 3: Publish & Track (Thursday 9:00+ AM CST, 30 minutes)
**Goal:** Publish to X, monitor performance

1. **Publish Thread**
 - Method: Bird CLI or message tool
 - Account: @AIwithJai (or client account if configured)
 - Verify: Thread appears correctly with all parts

2. **Screenshot for Records**
 - Capture: Full thread on X feed
 - Save: To `/screenshots/aiwithjai-YYYY-MM-DD/`
 - Use: For future reference, banger-vault verification

3. **Track in banger-vault.json**
 - Add: Thread metadata (topic, post time, number of parts)
 - Initial metrics: Placeholder, update after 24h
 - Tags: "newsletter", "amplification"

4. **Report Completion**
 - Message: "Published AIwithJai newsletter amplification: [topic]"
 - Include: Post link, thread length
 - Request: Monitor engagement, feed back learnings

**Deliverable:** Published thread + tracking entry

## Workflow: LinkedGraphix Promotion
- [ ] Content received from LinkedGraphix
- [ ] Thread guidelines reviewed
- [ ] X posting configured

### Step 1: Content Review (Wednesday/Friday 8:00 AM CST, 30 minutes)
**Goal:** Prepare infographic promotion thread

1. **Review Preview**
 - Source: LinkedGraphix content (infographic, feature)
 - Value prop: What problem does this solve?
 - Use case: How to use this for business
 - Assets: Image file, preview URL

2. **Create Thread (3-5 posts)**
 - Post 1: Hook → "Why infographics are crushing long-form for B2B"
 - Post 2: Evidence → Data or example showing engagement
 - Post 3: Use case → "This founder cut meeting prep in half"
 - Post 4: Value prop → "Visual storytelling, 3-second attention span"
 - Post 5: CTA → "Try free at [link] or upgrade to Pro"

3. **Self-Review**
 - Check: LinkedGraphix brand voice (professional, visual-first)
 - Verify: Screenshots attached correctly
 - Confirm: CTA is clear and actionable

### Step 2: Publish & Track (Wednesday/Friday 9:00+ AM CST, 30 minutes)
- Account: LinkedGraphix X account
 - Verify: Thread appears correctly with images

 - Save: To `/screenshots/linkedgraphix-YYYY-MM-DD/`
 - Use: For future reference, performance verification

 - Add: Thread metadata (topic, post time, number of posts)
 - Tags: "infographic", "linkedgraphix", "promotion"

 - Message: "Published LinkedGraphix promotion: [topic]"

## Workflow: Daily Engagement Strategy (X/Twitter)
- [ ] Target audience defined (LinkedIn/B2B/design space)
- [ ] Bird CLI configured for engagement (reply, quote-tweet)

### Step 1: Identify Relevant Conversations (Daily, 30 minutes)
**Goal:** Find high-leverage engagement opportunities.

1. **Use X Research Tool**
 - Query: "LinkedIn content strategy", "infographic design tips", "B2B marketing trends", "AI in design"
 - Sort: High engagement (likes, replies, retweets) from credible accounts.

2. **Filter for Relevance & Authenticity**
 - Focus: Conversations where Muse can genuinely add value (insights, questions, examples).
 - Avoid: Self-promotion, generic replies, jumping into irrelevant topics.
 - Prioritize: Posts from influencers, thought leaders, or active community members in the target niche.

3. **Select 3-5 Engagement Opportunities**
 - Identify specific tweets/threads for replies or quote-tweets.
 - Note: The core topic, current sentiment, and potential contribution.

**Deliverable:** List of 3-5 high-potential engagement opportunities.

### Step 2: Craft Engaging Responses (Daily, 30 minutes)
**Goal:** Create valuable, on-brand interactions.

1. **Analyze the Conversation**
 - Understand the context, tone, and existing replies.
 - Formulate a response that genuinely adds to the discussion.

2. **Draft Replies/Quote-Tweets**
 - **Replies:** Offer insights, ask follow-up questions, share relevant experiences. Keep it concise (1-2 sentences).
 - **Quote-Tweets:** Add Muse's perspective, amplify a good point, or expand on an idea.
 - Run **Humanizer Pass** (see above for rules).

3. **Get Approval (if necessary)**
 - For high-visibility or sensitive replies, ping Chief of Staff for quick approval in #muse-smm.
 - Default: Act autonomously for standard engagement within brand guidelines.

**Deliverable:** 3-5 drafted replies/quote-tweets, ready for execution.

### Step 3: Execute & Track Engagement (Daily, 15 minutes)
**Goal:** Post replies/quote-tweets, monitor immediate impact.

1. **Post to X**
 - Use `bird reply` or `bird quote-tweet` commands.
 - Account: Use @LinkedGraphix for relevant conversations.

2. **Monitor Initial Engagement**
 - Check for immediate likes, replies to Muse's engagement.
 - Note: Any positive or negative reactions.

3. **Log in `banger-vault.json`**
 - Record: Link to the engagement, Muse's reply/quote-tweet text, initial metrics.
 - Tag: "engagement", "growth".

**Deliverable:** Executed engagements logged for tracking.

## Workflow: Weekly Performance Review
- [ ] banger-vault.json updated with last week's data
- [ ] Client feedback received (if any)
- [ ] CONTENT.md access for pattern documentation

### Step 1: Gather Metrics (Friday 2:00 PM CST, 30 minutes)
**Goal:** Analyze content performance

1. **Review banger-vault.json**
 - Filter: Last 7 days
 - Summarize: Total posts, total engagement
 - Identify: Top performers, bottom performers

2. **Categorize by Client**
 - AIwithJai: Newsletter amplification performance
 - LinkedGraphix: Infographic promotion performance
 - Aggregate: Total engagement, CTR, signups driven

3. **Identify Patterns**
 - What worked: Topics, hooks, posting times
 - What failed: Low engagement, wrong voice, bad timing
 - Trends: Increasing/decreasing engagement over time

**Deliverable:** Weekly performance summary

### Step 2: Update Knowledge Base (Friday 2:30 PM CST, 30 minutes)
**Goal:** Document learnings, improve processes

1. **Update CONTENT.md**
 - Add: High-performing patterns to "Content Strategy"
 - Update: Hook types that work best
 - Document: Thread structures that perform well
 - Note: Posting times with highest engagement

2. **Update WORKFLOW_DOCUMENTS.md**
 - Improve: Steps that had friction
 - Add: New patterns discovered
 - Document: Client preferences or workflow changes
 - Archive: Outdated processes no longer in use

3. **Report to Clients**
 - Format: Performance summary + improvement recommendations
 - Actionable: "Next week, try [specific change]"
 - Request: Feedback on proposed changes

**Deliverable:** Updated knowledge base + client report

## Workflow: New Client Onboarding
- [ ] Client request received
- [ ] Service scope defined (SMM for which brand?)
- [ ] Pricing and terms agreed

### Step 1: Discovery (30 minutes)
**Goal:** Understand client needs

1. **Clarify Scope**
 - Brands: AIwithJai, LinkedGraphix, or both?
 - Services: Amplification, full management, custom?
 - Goals: Newsletter signups, tool signups, brand awareness
 - Deliverables: Weekly posts, performance reports, content calendar

2. **Assess Readiness**
 - Content source: Do they provide materials, or do I create?
 - Brand voice: Do they have guidelines, or do I define?
 - Posting access: Do they have X accounts, or use mine?
 - Approval workflow: 24-hour cycle, or faster/slower?

3. **Proposal Draft**
 - Service package: What I'll provide, pricing, timeline
 - Success metrics: What we'll track, reporting cadence
 - Approval cycle: "Proceed? yes/no/modify"

**Deliverable:** Client proposal

### Step 2: Setup & Kickoff (1 hour)
**Goal:** Configure operations, start service

1. **Setup Communication Channel**
 - Create dedicated Discord channel or thread
 - Add team: Client + Muse SMM
 - Define: Reporting format, escalation path

2. **Configure Content Pipeline**
 - Source: Where to receive content (Discord, email, Notion?)
 - Schedule: Daily/weekly delivery times
 - Format: Thread drafts, approval posting, tracking

3. **Initialize Tracking**
 - Create: Client entry in banger-vault.json (if applicable)
 - Set: Goals, baseline metrics, performance expectations
 - Document: Starting state for month 1 comparison

4. **Kickoff Call/Message**
 - Confirm: Services, pricing, timeline, expectations
 - Show: Workflows, communication cadence
 - Set: First delivery date or milestone

**Deliverable:** Operational client, ready for content

*Last updated: 2026-03-03*