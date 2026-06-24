# X/Twitter Hook Writing Research Report
**Date**: 2026-02-15
**Scope**: Existing OpenClaw skills, 2026 X best practices, ICP-aware frameworks

---

## PART 1: EXISTING OPENCLAW/X SKILLS (8 Found)

### 1. hook-generator-openclaw (PRODUCTION-READY ⭐)
**Location**: `/Users/clawdbot/clawd/skills/hook-generator-openclaw/`
**Status**: v3.0, production-ready, upgraded 2026-01-23

**Capabilities**:
- **3-Step Pipeline**: Claude Haiku → Sonnet Selection → Ralph Enhancement
- **Quality**: 90-95/100 (vs 85-88 in v2.0)
- **Cost**: $0.50-0.70 per batch (50 hooks → 3 final)
- **Platforms**: Twitter/X, LinkedIn, Instagram, YouTube, TikTok, Medium
- **Token Efficiency**: 95%+ savings via Gemini CLI

**Architecture**:
```
Input → Step 1: Haiku generates 50 hooks (85-90/100) →
Step 2: Sonnet selects top 3 (10-dimension scoring) →
Step 3: Ralph enhances to 90-95/100 →
Output: 3 hooks with scores + patterns

**Platform Databases**:
- `twitter-hooks.json` (7,418 bytes) - 10+ validated hooks (7K+ likes)
- `linkedin-hooks.json` (14,923 bytes) - 20+ hooks (81/100 validated)
- `instagram-hooks.json` (9,097 bytes) - 10+ Reels hooks
- `youtube-hooks.json` (2,132 bytes), `tiktok-hooks.json` (1,283 bytes), `medium-hooks.json` (1,096 bytes)

**Anti-Patterns Documented**:
- "Most people think..." (AI cliché)
- "Imagine" / "Picture this" (generic openings)
- Third-person reporter style (vs first-person witness)
- Information overload

### 2. x-research
**Location**: `/Users/clawdbot/clawd/skills/x-research/`
**Purpose**: Live X/Twitter research via bird CLI

**Usage**:
```bash
x-research --query "OpenClaw skills" --time 24h
x-research --query "from:@elonmusk AI" --time 7d --analyze

**Time Filters**: 1h, 24h, today, 7d, 30d
**Output**: Raw tweets + engagement metrics + AI synthesis
**Credentials**: Uses AIwithJai account from TOOLS.md

### 3. hook-newsletter
**Location**: `/Users/clawdbot/clawd/skills/hook-newsletter.md`
**Purpose**: Newsletter → Twitter automation with hook templates

**Hook Templates Built-in**:
1. **Proof + Threat** (data-backed claims)
 - *Example*: "HubSpot juiced email engagement 400% with AI. They also built a loop so that brand never sounds like a prompt library. Miss loop, and GPT-5 will flatten you."

2. **Taste Debt Warning** (authenticity)
 - *Example*: "AI made it easy to ship more marketing. It also made everything sound the same. If you don't build taste into your loop, your brand disappears by Q1."

3. **Teaching Loop Story** (authority)
 - *Example*: "HubSpot's CMO says teaching twice a week forces their team to keep taste sharp. Pair that with AI dashboards and they stay 4 steps ahead."

4. **Prompt Engineer Angle** (differentiation)
 - *Example*: "Everyone bought AI tools. HubSpot built a custom GPT to police taste, a loop to feed customer insights, and boosted email engagement 400%."

**Features**:
- Thread structure (Post 1: Hook, Posts 2-4: Escalating value)
- Auto-classification of content type → template selection
- Character limit: 250 per hook
- Hashtags: #AI #Moltbot #OpenClaw #Automation

### 4. youtube-summarize
**Location**: `/Users/clawdbot/clawd/skills/youtube-summarize/`
**Purpose**: Extract content from YouTube videos for hook generation

**Use Case**: User provides YouTube URL → get key points → generate hooks
**Modes**: summary, ideas, transcript, key_points, custom
**Note**: Could integrate with hook-generator for "video → hooks" workflow

### 5. nomadix-outreach-automation
**Location**: `/Users/clawdbot/clawd/skills/nomadix-outreach-automation/`
**Purpose**: Template-based outreach with classification

**Relevance**: Has template selection logic (A/B/C) that could inform ICP-aware hook selection:
- Template A: Real conversation details
- Template B: Product-focused
- Template C: Warm nurture

### 6. perplexity-research
**Location**: `/Users/clawdbot/clawd/skills/perplexity-research/`
**Purpose**: Deep research via Perplexity API
**Models**: perplexity/sonar-pro-search, perplexity/sonar-deep-research

### 7. public/skydropx
**Location**: `/Users/clawdbot/clawd/skills/public/`
**Purpose**: Shipping/logistics (not relevant to hooks)

### 8. qmd-skill
**Location**: `/Users/clawdbot/clawd/skills/qmd-skill/`
**Purpose**: Unknown (metadata only)

## PART 2: 2026 X/TWITTER HOOK BEST PRACTICES

### 2026 Algorithm Changes (Graham Mann Research)
**Critical Update**: January 2026 - Grok now handles ranking

**Key Factors**:
1. **Engagement velocity in first 30 minutes** (biggest factor)
 - If tweet gets likes/replies/RTs in first 30 min → pushed to more people
 - If quiet → dies

2. **Sentiment analysis** (new)
 - Positive, constructive content = wider distribution
 - Negative, combative = throttled even with engagement
 - Rage-bait is dying

3. **Replies weighted heavily**
 - 20 replies > 100 likes with no conversation
 - X wants discussions, not just hearts

4. **Video preferential treatment**
 - Native video gets ~10x engagement of text-only
 - 4/5 user sessions include video watching

5. **X Premium matters**
 - Verified accounts get priority in For You feed
 - Long-form posts (4000 chars) available to Premium

### Hook Patterns Working in 2026
**Timely Event List**, Why It Works=Lists specific sources, bold prediction, Example="10 days into 2026: Tao announces GPT solves Erdős, Torvalds concedes vibe coding is better, DHH walks back 'AI can't code'. An acceleration is coming...", Engagement=7,005 likes, 666 RTs
**Contrarian Prediction**, Why It Works=Challenges assumptions, personal relevance, Example="In an AI world, your ability to clearly describe what you want is about to become the most valuable skill on the planet", Engagement=2,910 likes
**Hidden Opportunity**, Why It Works=Specific numbers, actionable CTA, Example="Every failed VC-backed consumer app from 2015-2022 is now a perfect $1-10M solo business", Engagement=2,989 likes
**Building in Public**, Why It Works=Journey narrative, demystifies complexity, Example="I rebuilt Claude Code from scratch. Started: bash script. Ended: mini clone in 150 lines. Here's what I learned:", Engagement=1,267 likes
**Data-Driven Insight**, Why It Works=Massive sample, specific finding, Example="I analyzed 10,000 viral tweets. 73% had these 3 elements.", Engagement=1.8M impressions
**Before/After**, Why It Works=Clear transformation, promise of reveal, Example="6 months ago: 60-hour weeks. Today: 25-hour weeks, same revenue. The shift:", Engagement=High engagement
**Shocking Action**, Why It Works=Pattern interrupt, unexpected result, Example="I deleted 90% of my automations. Productivity doubled.", Engagement=High engagement
**Elite Behavior Study**, Why It Works=Research-backed, elite segment, Example="Studied 200 founders using AI. The top 10% do this one thing differently:", Engagement=High engagement
**Contrarian Opinion**, Why It Works=Invites debate, clear stance, Example="Working 9-5 is more productive than being 'always on.'", Engagement=18K RTs

### 2026 Format Best Practices
**Thread Length**: 3-6 tweets optimal (not 20-tweet mega-threads)
**Multi-image posts**: First image = bold headline/hook, middle = content, last = CTA
**Process screenshots**: Dashboards, workflows perform well
**Content Mix**:
- 40% entertainment (stories, personality)
- 30% educational (tips, how-tos)
- 20% inspirational (wins, milestones)
- 10% selling (CTAs)

### Voice Requirements (2026)
**DO**:
- Conversational, punchy, quotable
- Short lines with white space
- Use → arrows and bullets
- First-person witness style ("I watched..." not "X did...")

 **DON'T**:
- "Most people think..."
- "Imagine" / "Picture this"
- "In today's landscape", "In recent years", Third-person reporter style

## PART 3: ICP-AWARE HOOK FRAMEWORKS

### 1. Buffer's 6 Psychological Techniques
**Source**: Buffer.com social media hooks research

**Open Loop**, Psychology=Curiosity gap, discomfort of not knowing, Best For=Promising tips/lessons, Example="I asked one question that changed everything. The answer?"
**Bandwagon Effect**, Psychology=Social proof, FOMO, Best For=Trends, tools, popular opinions, Example="The feta cheese pasta that broke the internet"
**Likability**, Psychology=Personal connection, vulnerability, Best For=Behind-the-scenes, struggles, Example="I failed at this for 2 years before I figured it out"
**Pain Points**, Psychology=Agitate problem before solving, Best For=Solutions, tutorials, Example="No one talks about this mistake that wastes 10 hours/week"
**Curiosity Gap**, Psychology=Information gap, desire to close loop, Best For=Educational content, Example="The 3-word phrase that changed how I think about SEO"
**Social Proof**, Psychology=Authority, credibility markers, Best For=Case studies, results, Example="I analyzed 500 LinkedIn posts from the top 1%"

### 2. Neal O'Grady's 10 Hook Patterns
**Source**: Neal's Newsletter (102K subscribers)

**Credibility**, Core Psychology="Why listen to me?", Technical Implementation=Experience markers, effort display, borrowed authority
**Fear**, Core Psychology=Loss aversion, negativity bias, Technical Implementation=FOMO, FOBO, "I hope this doesn't happen to me"
**Curiosity**, Core Psychology=Information gap, Technical Implementation=Open loops, delayed reveal, cliffhangers
**Counter-narrative**, Core Psychology=Challenge assumptions, Technical Implementation="Unpopular opinion: [defensible take]"
**Eloquence**, Core Psychology=Beautiful language, Technical Implementation=Rhythm, wordplay, memorable phrasing
**Faces**, Core Psychology=Human connection, Technical Implementation=Personal stories, specific people, vulnerability
**Value**, Core Psychology=Clear promise, Technical Implementation="Here's exactly what you'll get"
**Surprise**, Core Psychology=Pattern interrupt, Technical Implementation=Unexpected juxtaposition, shocking claims
**Celebration**, Core Psychology=Positive emotion, Technical Implementation=Wins, milestones, gratitude
**Identity**, Core Psychology=Self-concept, Technical Implementation="This is for people who...", tribal belonging

### 3. a16z ICP Framework for Hook Targeting
**Source**: a16z.com framework-define-refine-icp

**8 ICP Elements That Should Inform Hooks**:

Company size, Hook Application=Speak to scale/frustration, Example (Dev Tools)="Your startup's 5-person eng team" vs "Your enterprise dev org"
Business type, Hook Application=Industry-specific language, Example (Dev Tools)="B2B SaaS" vs "e-commerce" vs "fintech"
Geography, Hook Application=Timezone, cultural references, Example (Dev Tools)="US-based PMs" vs "global teams"
Industries, Hook Application=Vertical pain points, Example (Dev Tools)="Healthcare compliance headaches" vs "retail inventory"
Job titles, Hook Application=Role-specific frustrations, Example (Dev Tools)="CTO vs Engineer" vs "PM vs Designer"
Problem definition, Hook Application=Specific pain language, Example (Dev Tools)="Works in the cloud and needs cross-cloud"
Company specifics, Hook Application=Strategic priorities, Example (Dev Tools)="Sales over Zoom" vs "design-focused"
Technologies used, Hook Application=Stack-specific hooks, Example (Dev Tools)="If you're using Next.js..." vs "React shops"
Buyer behaviors, Hook Application=Channel preferences, Example (Dev Tools)="Only use specific messaging platforms"

**The Five Question Framework for ICP**:
1. Which customers get the most out of your products?
2. What traits do your best customers share?
3. What recurring objections do you receive?
4. Which customers are easiest to upsell?
5. What do competitors' customers have in common?

### 4. Lenny Rachitsky's ICP Insights
**Source**: lennysnewsletter.com (100K+ subscribers)

**Key Findings from 20+ Startup Founders**:
- Most founders initially got their ICP wrong
- Everyone landed on **at least 3 attributes** to describe ICP
- **4 signs you're getting closer**:
 1. Significant increase in conversion rate
 2. Significant increase in enthusiasm
 3. Much stronger desire to take action NOW
 4. "The Nod" - immediate understanding without explanation

**ICP Examples from Successful Startups**:
- **Notion**: Teams that need to share knowledge efficiently
- **Linear**: Engineering teams that value speed and quality
- **Retool**: Operations teams building internal tools
- **Figma**: Design teams collaborating remotely

**Hook Application**: Persona-specific language + values vocabulary

Example: "If your eng team ships code daily but your PM review process takes 3 days..."

### 5. ICP-Aware Hook Pattern Matrix
**Developers/Technical**:
- Specific frameworks/tools: "Next.js 14 App Router just changed..."
- Performance metrics: "60% faster build times"
- Real code examples: "Here's the 5-line fix"
- Technical constraints: "Without touching your existing auth"

**Founders/C-Suite**:
- Revenue-focused: "$50K MRR to $500K MRR"
- Strategic outcomes: "The one metric that matters"
- Time/resource tradeoffs: "Stop hiring, start..."
- Competitive moats: "Your competitors are already doing this"

**AI Builders**:
- Model-specific: "Claude 3.5 Sonnet vs GPT-4o for..."
- Workflow integration: "I automated 90% of my..."
- Capability expansion: "What used to take 10 hours..."
- ️ Avoid: Generic "AI will change everything"

**Marketing/Sales**:
- Metrics that matter: "CAC down 40%, LTV up..."
- Channel-specific: "LinkedIn organic vs paid"
- Psychological triggers: "The 1% tweak that..."
- Proven patterns: "I spent $X learning..."

## PART 4: GAP ANALYSIS & RECOMMENDATION

### What's Already Excellent
**hook-generator-openclaw** is production-ready with:
- 90-95/100 quality (v3.0, Haiku→Sonnet→Ralph)
- 6 platform databases (Twitter, LinkedIn, Instagram, etc.)
- Examples-first training (not abstract formulas)
- Anti-patterns documented
- Cost-efficient ($0.50-0.70/batch)
- Token-efficient (95%+ savings via Gemini CLI)

**hook-newsletter** provides:
- Template system (4 hook archetypes)
- Content classification (data-backed, brand story, how-to, general)
- Thread structure automation
- Newsletter-specific workflow

**x-research** provides:
- Live X/Twitter research via bird CLI
- Engagement metrics extraction
- Time-based filtering

### Critical Gaps Identified

#### Gap 1: ICP-Aware Hook Generation
**Current State**: Content → Hook (what's in the content)
**Missing**: ICP → Hook (who's reading and what they care about)

**Example**:
- Same content: "New Claude Code feature simplifies debugging"
- Without ICP: "Claude Code got better"
- With ICP (Developer): "5-line bug fix that used to take 2 hours"
- With ICP (Founder): "Your eng team's time back: how we cut debugging overhead 90%"
- With ICP (AI Builder): "I automated my debugging workflow with Claude Code. 10min setup, 60hrs saved/month"

#### Gap 2: Live Database Updates
**Current State**: Static JSON files (last updated 2026-01-13)
**Missing**: Real-time viral hook ingestion

**Impact**: Hook patterns from early 2026 already outdated

**Solution Integration**:
- Use `x-research` to pull fresh viral hooks weekly
- Auto-update database files
- Track pattern evolution over time

#### Gap 3: Hook Performance Feedback Loop
**Current State**: Generate → Output → Manual posting
**Missing**: Posted hook → Engagement tracking → Auto-improvement

**What We Need**:
- Track generated hooks that were posted
- Pull engagement metrics (likes, RTs, replies)
- Score actual performance vs predicted
- Retrain/reweight patterns based on results

#### Gap 4: ICP Database
**Current State**: Platform-specific but persona-agnostic
**Missing**: Pre-built ICP profiles with hook vocabulary

**What Should Exist**:
```json
{
 "developer_icp