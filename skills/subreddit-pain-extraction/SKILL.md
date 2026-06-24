---
name: subreddit-pain-extraction
description: Extract verbatim pain phrases from subreddits where your buyer hangs out, then generate KNOX-method hooks. Inspired by @knoxtwts — "the language IS the targeting." Chains into hook-generator for platform-specific output.
version: 1.0.0
---

# Subreddit Pain Extraction

Extract the exact language your buyer uses to describe their problems. Then use it verbatim as hook copy — no rewording.

> "Find the 3 subreddits where your buyer actually hangs out. Pull the top 200 posts of the last 6 months. Extract the 12 pain phrases that appear 40+ times across threads. Use them as hook copy, literally verbatim, no rewording. The algorithm will find your buyer faster than any lookalike because the language IS the targeting." — @knoxtwts

## When to Use

- Before writing blog posts, social content, or ad copy for any brand
- When article hooks feel generic or AI-sounding
- As input to the `hook-generator` skill (chain: pain extraction → hook generation)
- Before launching any paid ad campaign (Meta, Google, LinkedIn)
- Monthly refresh to catch language shifts

## Process

### Step 1: Identify Target Subreddits (5 min)

Find 3 subreddits where your **ICP actually hangs out**, not just where the topic is discussed.

**How to find them:**
1. Read the brand's `icp-profiles.md` — who is the buyer, what do they care about?
2. Search: `site:reddit.com "[ICP role]" OR "[ICP problem]"`
3. Check subscriber count and post frequency — dead subs = bad data
4. Verify the sub has **complaints, questions, and recommendations** — not just photos

**Subreddit tiers:**
| Tier | Criteria | Action |
|------|----------|--------|
| **Primary** | ICP posts regularly, supplier threads, ROI discussions | Deep extraction (all posts) |
| **Secondary** | Adjacent audience, some crossover | Surface scan (top posts) |
| **Monitor** | Relevant but low ICP density | Weekly check only |

**Search patterns that surface gold:**
```
site:reddit.com "[niche]" + (disappointed | regret | returned | waste | overrated)
site:reddit.com "[product]" + (leak | broke | failed | setup | expensive)
site:reddit.com "[niche]" "I wish" OR "worried about" OR "anyone else"
```

### Step 2: Pull Top Posts (10 min)

For each primary subreddit, pull:
- Top 50 posts of the last 6 months (sort by top/hot)
- All comments on supplier recommendation threads
- Any post with "help", "advice", "regret", "review", "comparison" in the title

**What to extract from each post:**
- The **exact phrase** the person uses to describe their problem
- The **scenario** (where, when, what happened)
- The **emotional state** (frustrated, anxious, regretful, overwhelmed)
- Whether they mention **specific dollar amounts** or **timeframes**

**NOT useful:** "This sucks", "Don't buy this", generic complaints without scenario detail.

### Step 3: Extract Pain Phrases (10 min)

From all gathered posts, identify **12 recurring pain phrases** that appear across multiple threads.

**Criteria for a valid pain phrase:**
1. **Verbatim** — exact words from the post, not paraphrased
2. **Scenario-specific** — names a real situation, not a category ("woke up in a puddle" not "waterproofing issues")
3. **Emotionally charged** — would someone nod reading this?
4. **Recurring** — appears in 3+ threads across the subreddits

**Group into 4-5 pain clusters:**
- Cluster by **theme** (weather, cost, setup, trust, experience)
- Each cluster should have 2-4 verbatim phrases
- The cluster name = the pain point category

**Output format:**
```markdown
### Pain Cluster [N]: [Theme]

| # | Pain Phrase (Verbatim) | Source Subreddit | Frequency |
|---|------------------------|------------------|-----------|
| 1 | "exact quote from reddit" | r/[sub] | High/Medium |
| 2 | "another exact quote" | r/[sub] | High |
```

### Step 4: B2B Adaptation (5 min)

If the brand is B2B, apply the KNOX B2B formula shift:

**B2C formula:** Scenario + emotional reaction = hook
**B2B formula:** Dollar amount + revenue event = hook

**Pain phrase translation:**
| B2C Pain | B2B Translation |
|----------|----------------|
| "My tent leaked on my trip" | "I refunded $4,200 in bookings after a storm" |
| "It was too hot to sleep" | "A guest left a 1-star review and I lost 12 future bookings" |
| "Setup took 2 hours" | "Setup took 2 hours × 6 units × seasonal staff turnover" |
| "I can't afford this" | "My ROI window is 14 months and I'm behind" |

**B2B scoring bonus:**
- **+2** if hook contains a dollar amount, occupancy rate, or ROI timeline
- **-2** if hook uses "your business" or "[role] owners" without a concrete scenario

### Step 5: Generate Hooks (KNOX Method) (10 min)

For each pain cluster, generate 10 hooks using varied structural types:

**Structural types** (pick 2 of each per cluster):
- **Direct address**: "You know that feeling when..."
- **Contrarian**: "Everyone says X, but..."
- **Story opener**: "Last [timeframe] at [place]..."
- **Question**: "What if [specific scenario]?"
- **Shock**: "I can't believe I [action]..."
- **Relatable rant**: "Pet peeve: [specific frustration]..."
- **Before/after**: "I used to [pain]. Now..."
- **Social proof**: "[Number] [people] told me..."
- **Curiosity gap**: "The #1 reason [thing] fails is..."
- **Anti-sell**: "Don't buy this if you..."

**Rules:**
- Each hook = 15-25 words max
- Must name a REAL, SPECIFIC scenario
- Must trigger emotional response (would someone screenshot this?)
- No generic marketing language ("introducing", "revolutionary", "game-changer")
- Write in first person or direct address

### Step 6: Score and Kill (5 min)

Score each hook on two axes (1-10):

| Score | Specificity | Emotional Charge |
|-------|------------|-----------------|
| 9-10 | Exact scenario, place, time, sensory detail | Visceral — reader flinches from recognition |
| 7-8 | Specific enough to picture the scene | Relatable — "that's exactly me" |
| 5-6 | Vague but directionally right | Mildly interesting |
| 1-4 | Could be any product | Flat or generic |

**Survival threshold**: Both scores must be ≥ 7.

**Kill any hook that:**
- Scores below 7 on either dimension
- Is too similar to a higher-scoring hook
- Uses generic language instead of the verbatim pain phrase

**Expected yield**: 40 hooks → ~25 survive → pick top 8-10 for production.

### Step 7: Save to Brand Intelligence

Write results to the brand's evergreen system:

**File**: `brand-assets/subreddit-intelligence.md`

**Contents:**
1. Target subreddits (tiered)
2. 12 verbatim pain phrases (clustered)
3. Top 10 scored hooks (production-ready)
4. Monitoring queries (run weekly)
5. Competitor Reddit presence (gaps)

**Update evergreen.md** to reference this file in the Marketing & Content section.

## Chain: Next Steps After Extraction

1. **→ hook-generator**: Take surviving hooks → generate platform-specific versions (X, LinkedIn, Instagram, TikTok, newsletter)
2. **→ seo-content**: Use pain phrases as article subheadings and section hooks
3. **→ content-atomizer**: Use top hooks as social post openers
4. **→ direct-response-copy**: Use highest-scoring hooks in cold emails and landing pages
5. **→ KNOX UGC pipeline**: Take top 3-5 hooks → extend to 45-second scripts → produce UGC videos

## Anti-Patterns

- **Never reword the pain phrases** — "the language IS the targeting"
- **Never use Reddit for direct selling** — especially r/GlampingBusiness (explicitly forbidden)
- **Never invent pain phrases from reasoning** — extract from real posts only
- **Never use fake accounts** — Reddit detects and bans astroturfing
- **Never skip the B2B adaptation** — consumer language fails in B2B hooks

## Source

Inspired by @knoxtwts (https://x.com/knoxtwts/status/2046513782588125212). KNOX method playbook at `content/playbooks/knox-ad-scripts.md`.
