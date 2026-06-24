# KNOX Method: 40 Ad Scripts in 30 Minutes

> Named after the core insight: **Knock out more variations, x-test them.** The best media buyers aren't better writers — they just test more scripts per cycle.

---

## Overview

The KNOX method produces 40 structurally different ad scripts (not 40 versions of the same script with different adjectives) by systematically combining pain points, hooks, and emotional angles. Scripts are scored, culled, and the survivors move to production.

**The math:** 4 pain points × 10 hook variations = 40 scripts → score → ~25 survive → pick 8-10 for production.

---

## Step 1: Gather Inputs (10 min)

You need three inputs before touching any AI:

### 1A. Product Brief

Write a one-page brief covering:

- **Product name** and category
- **Core benefit** (one sentence)
- **Price point** and positioning (budget / mid / premium)
- **Key differentiators** (what makes it different from alternatives)
- **Target customer** (demographics, psychographics)
- **Objections** (why someone would NOT buy)

**Enchantents example:**

```
Product: Bell Tent Glamping Setup (4-6 person)
Core benefit: Hotel-grade comfort in the wilderness without the hassle
Price: $899 (mid-premium)
Differentiators: 30-min setup, 4-season canvas, fits a king bed
Target: 28-42 y/o couples, digital nomads, festival-goers who want
        comfort but hate cheap tents
Objections: Heavy to transport, expensive vs basic tent, canvas maintenance
```

### 1B. Amazon Reviews (3 reviews)

Source 3 real customer reviews that represent:

1. **A rave review** (5 stars) — reveals what delight looks like
2. **A "transformative" review** (4-5 stars) — customer describes a before/after
3. **A critical review** (3 stars) — reveals unmet expectations or use-case failures

**Where to find reviews for Enchantents niche:**

- Amazon: Search "glamping tent", "bell tent", "canvas tent 4 season", "camping tent luxury"
- Competitor products: White Duck, Danchel, Khunu Nexus
- Copy the full review text including any specifics about scenarios, feelings, comparisons

**How to pull Amazon reviews:**

1. Go to amazon.com, search your product category
2. Sort reviews by "Top Reviews"
3. Pick one 5-star, one 4-star with a story, one 3-star with specifics
4. Copy the full text (not just the summary)

### 1C. Reddit Complaints (Top 5)

Source the top 5 complaints about the product CATEGORY (not just your product).

**Where to find Reddit complaints for Enchantents niche:**

- `r/camping` — search "tent regret", "tent disappointed", "never again"
- `r/glamping` — search "worst", "waste of money", "overrated"
- `r/campinggear` — search "returned", "don't buy", "lesson learned"
- `r/bushcraft` — search "canvas tent", "bell tent" (honest takes)
- `r/festivals` — search "tent disaster", "hot tent", "miserable"
- `r/digitalnomad` — search "glamping", "outdoor office"

**Search patterns that surface gold:**

```
site:reddit.com "[product category]" + (disappointed | regret | returned | waste | overrated)
site:reddit.com "glamping tent" + (leak | setup | heavy | cheap | broken)
```

**What to extract:** The specific scenario, not the general complaint. "My tent flooded at 2am in Joshua Tree" is gold. "Tent sucks" is useless.

---

## Step 2: Pain Point Extraction (5 min)

Feed the reviews and Reddit complaints to Claude and extract 4 distinct pain points.

### Prompt: Pain Point Extraction

```
I'm creating ad scripts for [PRODUCT NAME].

Here are 3 Amazon customer reviews:
---
[PASTE REVIEW 1]
---
[PASTE REVIEW 2]
---
[PASTE REVIEW 3]
---

Here are 5 Reddit complaints about [PRODUCT CATEGORY]:
---
[PASTE COMPLAINT 1]
---
[PASTE COMPLAINT 2]
---
[PASTE COMPLAINT 3]
---
[PASTE COMPLAINT 4]
---
[PASTE COMPLAINT 5]
---

TASK: Identify 4 distinct pain points that real customers experience with
[PRODUCT CATEGORY]. For each pain point:

1. Name the pain point (short label)
2. Describe the specific scenario where it happens
3. Quote the emotional state of the customer in that moment
4. Note which review/complaint source revealed it

Output as a numbered list. Each pain point must be DIFFERENT — not
"quality" four times. Think: setup frustration, weather anxiety,
social embarrassment, comfort disappointment, storage headache, etc.
```

---

## Step 3: Generate 10 Hooks Per Pain Point (10 min)

This is the core generation step. Run this prompt ONCE per pain point (4 times total).

### Prompt: Hook Generation

```
You are writing TikTok/Reels ad scripts for [PRODUCT NAME] — a
[ONE-LINE DESCRIPTION].

PAIN POINT: [PASTE PAIN POINT FROM STEP 2]

Customer scenario: [scenario description]
Emotional state: [customer's feeling]
Source insight: [quote from review or Reddit]

PRODUCT BRIEF:
[PASTE PRODUCT BRIEF]

TASK: Write 10 DIFFERENT ad script hooks for this pain point.
Each hook must be structurally different — not the same hook with
different adjectives.

Structural types to use (pick 2 of each):
- Direct address ("You know that feeling when...")
- Contrarian take ("Everyone says X, but...")
- Story opener ("Last weekend in [PLACE]...")
- Question hook ("What if [specific scenario]?")
- Shock opener ("I can't believe I spent [TIME/MONEY] on...")
- Relatable rant ("Pet peeve: people who...")
- Before/after ("I used to dread [THING]. Now...")
- Social proof ("[NUMBER] people told me...")
- Curiosity gap ("The #1 reason [THING] fails is...")
- Anti-sell ("Don't buy this if you...")

RULES:
- Each script = hook only (first 3-5 seconds). 15-25 words max.
- Must name a REAL, SPECIFIC scenario (not "outdoors" — "2am thunderstorm
  in Joshua Tree")
- Must trigger an emotional response (would someone screenshot this?)
- No generic marketing language ("introducing", "revolutionary", "game-changer")
- Write in first person or direct address (not third person brand voice)

Output as numbered list with the structural type labeled.
```

---

## Step 4: Score and Kill (5 min)

Run a second pass to score every script on two axes.

### Prompt: Scoring Pass

```
Score each of the following 40 ad script hooks on two dimensions:

1. SPECIFICITY (1-10): Does it name a real, recognizable scenario?
   - 10 = "3am thunderstorm, tent poles bending, water pooling at your feet"
   - 5 = "bad weather camping experience"
   - 1 = generic marketing claim

2. EMOTIONAL CHARGE (1-10): Would someone screenshot this and send
   it to a friend?
   - 10 = visceral recognition of their own experience
   - 5 = mildly relatable
   - 1 = forgettable

SCRIPTS:
[PASTE ALL 40 SCRIPTS]

TASK: For each script, output:
[NUMBER] | [LABEL] | Specificity: [X] | Emotional: [X] | [KEEP or KILL]

KILL any script scoring below 7 on EITHER dimension.
KILL any script that is too similar to a higher-scoring script.

After scoring, list all KEEP scripts grouped by pain point.
Rank within each pain point by combined score (Specificity + Emotional).
```

### Scoring Rubric

| Score | Specificity | Emotional Charge |
|-------|------------|-----------------|
| 9-10 | Names exact scenario, place, time, sensory detail | Visceral — reader flinches or laughs from recognition |
| 7-8 | Specific enough to picture the scene | Relatable — "that's exactly me" |
| 5-6 | Vague but directionally right | Mildly interesting |
| 3-4 | Could be any product | Flat — no reaction |
| 1-2 | Generic marketing language | Actively turns off |

**Survival threshold:** Both scores must be ≥ 7. One low score = kill.

---

## Step 5: Select for Production

From surviving scripts (~25), pick 8-10 for UGC video production.

### Selection Criteria

1. **Spread across pain points** — don't load up on one (2-3 per pain point)
2. **Diverse structural types** — mix story, contrarian, shock, question hooks
3. **Diverse emotional tones** — some funny, some intense, some reassuring
4. **Testability** — can this hook be filmed as a UGC video in under 30 seconds?

### What Goes to Swipe File

The remaining ~15-17 scripts go into a swipe file for next month's batch. Tag them by:
- Pain point
- Structural type
- Season/relevance (e.g., "summer festival", "winter camping")

---

## Adapting for Enchantents Products

### Glamping Tents (Bell Tents)

**Common pain points to target:**

| Pain Point | Hook Angle | Scenario |
|-----------|-----------|----------|
| Setup nightmare | "It took 3 people 2 hours" | First camping trip, arriving at sunset |
| Weather anxiety | "Woke up in a puddle" | Storm rolling in at midnight |
| Comfort gap | "Sleeping on the ground at 35" | Back pain ruining the next day |
| Social hosting | "Friends came over and we stood outside" | Wanting to host at a campsite |

**Best Reddit subs:** r/camping, r/glamping, r/festivals, r/overlanding

**Best Amazon search terms:** "bell tent 4 season", "canvas glamping tent", "luxury camping tent"

### Camping Gear (General)

**Common pain points to target:**

| Pain Point | Hook Angle | Scenario |
|-----------|-----------|----------|
| Gear failure | "My [THING] broke on day 2" | Middle of a trip, no backup |
| Overpacking | "My backpack weighed 50 lbs" | Hiking in, regretting every ounce |
| Cheap gear trap | "Bought the $30 one on Amazon" | Thing falls apart after one use |
| Setup complexity | "Instructions were in Chinese" | Frustrated at campsite, no signal |

### Seasonal Angles

- **Spring (Mar-May):** Festival prep, first trip of the year, "this year will be different"
- **Summer (Jun-Aug):** Family camping, beach trips, heat management
- **Fall (Sep-Nov):** Leaf peeping, cozy camping, "last trip before winter"
- **Winter (Dec-Feb):** Gift guides, winter camping, "New Year new gear"

---

## Turning Scripts into UGC Videos

### Production Pipeline

#### Option A: AI UGC (Arcads / Synthesia / HeyGen)

**Best for:** Testing hooks fast, low budget, rapid iteration

1. **Take the surviving hook** (15-25 words)
2. **Extend to full script** (30-60 seconds):

```
PROMPT: Expand this hook into a 45-second UGC video script:
"[HOOK TEXT]"

Product: [PRODUCT NAME]
Tone: Conversational, like telling a friend
Structure: Hook → Problem escalation → Product solution → CTA
CTA: "Link in bio" or "Check out [BRAND]"
```

3. **Generate in Arcads:**
   - Choose a creator that matches target demographic (28-42, outdoor aesthetic)
   - Use "talking head" or "lifestyle" format
   - Add captions (bold, centered, yellow/white)
   - Keep under 45 seconds

4. **A/B test 2-3 thumbnail variations** per script

#### Option B: DIY UGC (CapCut / Phone)

**Best for:** Higher authenticity, platform-native feel

1. **Film the hook** on phone (portrait, 9:16)
2. **Show the product** in the actual scenario (tent setup, inside tent, weather shot)
3. **Edit in CapCut:**
   - Auto-captions (bold, white, center-screen)
   - Add sound (trending audio or rain/campfire ambient)
   - Cut on every sentence (no pauses)
   - Text overlay for key claims
4. **Post native** to TikTok/Reels (not cross-posted)

#### Option C: Creator UGC (Paid Creators)

**Best for:** Scaling winners, building content library

1. **Take the top 3 performing scripts** from A/B test
2. **Brief 2-3 creators** on JoinBrands/Trend.io/Collabstr:
   - Send them the exact hook text
   - Ask for raw footage (no editing)
   - Specify scenario (outdoor setting, tent visible)
3. **Edit internally** — maintain control over pacing, captions, CTA
4. **Run as paid ads** with creator's face, your editing

### Production Checklist per Script

- [ ] Hook is under 5 seconds
- [ ] First 3 seconds name a specific scenario
- [ ] Captions are on (80% watch without sound)
- [ ] CTA is clear and verbalized
- [ ] Video is under 60 seconds (ideal: 30-45)
- [ ] At least 2 visual variations for A/B testing
- [ ] Script tagged with pain point + structural type for tracking

---

## Monthly Batch Workflow

### Week 1: Research & Generate

```
Monday:   Gather 3 Amazon reviews + 5 Reddit complaints
Tuesday:  Run Steps 2-3 (pain points + hooks)
Wednesday: Score and kill (Step 4)
```

### Week 2: Produce & Test

```
Monday:   Select 8-10 scripts, extend to full scripts
Tuesday:  Generate AI UGC or film DIY versions
Wednesday: Launch A/B tests (3-5 day test window)
```

### Week 3: Analyze & Iterate

```
Monday:   Pull performance data
          Kill underperformers (< 1.5x ROAS)
          Scale winners (increase budget 20-30%)
Tuesday:  Swipe file update (archive losers, note winners)
Wednesday: Start next batch research
```

### Week 4: Scale

```
Monday:   Take top 2-3 winning hooks
          Brief UGC creators for high-quality versions
          Test new audiences with proven hooks
```

---

## Prompt Chain Summary (Copy-Paste Ready)

```
STEP 1 → Gather inputs:
  - Product brief (1 page)
  - 3 Amazon reviews (5-star, 4-star story, 3-star critical)
  - 5 Reddit complaints (search r/camping, r/glamping, etc.)

STEP 2 → Extract 4 pain points:
  Prompt: "Identify 4 distinct pain points from these reviews/complaints..."

STEP 3 → Generate 10 hooks per pain point (run 4x):
  Prompt: "Write 10 different ad script hooks for [PAIN POINT]..."

STEP 4 → Score all 40 scripts:
  Prompt: "Score each script on Specificity (1-10) and Emotional Charge (1-10)..."

STEP 5 → Select 8-10 for production:
  - Spread across pain points
  - Diverse structural types
  - Diverse emotional tones

STEP 6 → Extend hooks to full scripts:
  Prompt: "Expand this hook into a 45-second UGC video script..."

STEP 7 → Produce (AI UGC / DIY / Creator)
STEP 8 → Test → Analyze → Iterate → Repeat monthly
```

---

## Key Metrics to Track

| Metric | Target | Why |
|--------|--------|-----|
| Hooks per batch | 40 | Volume finds winners |
| Survival rate | ~60% (25/40) | Quality filter working |
| Scripts produced | 8-10 per batch | Testable without overspend |
| Hook test period | 3-5 days | Enough data, fast cycle |
| Win rate | 2-3 per batch (20-30%) | Industry standard is 10-20% |
| ROAS threshold | 1.5x minimum | Below = kill, above = scale |

---

## File: Swipe File Template

Create `content/swipe-file/[YYYY-MM].md` for each month:

```markdown
# Swipe File — [Month Year]

## Winners (scaled)
- [Script text] | Pain: [X] | Type: [Y] | ROAS: [Z]

## Kill List
- [Script text] | Pain: [X] | Score: [S/E] | Why killed: [reason]

## Revival Candidates
- [Script text] | Pain: [X] | Score: [S/E] | Why: [seasonal/timing]
```

---

## B2B Adaptation (Hospitality / Resort Operators)

The KNOX method was designed for B2C products (Amazon reviews, consumer pain). B2B hospitality requires key shifts:

### Pain Point Differences

| B2C (Consumer Camper) | B2B (Resort Operator) |
|------------------------|------------------------|
| "My tent leaked on my trip" | "I refunded $4,200 in bookings after a storm" |
| "It was too hot to sleep" | "A guest left a 1-star review and I lost 12 future bookings" |
| "Setup took 2 hours" | "Setup took 2 hours × 6 units × seasonal staff turnover" |
| "I can't afford this" | "My ROI window is 14 months and I'm behind" |
| "I don't like this brand" | "My competitor just added 6 units and I'm turning away bookings" |

### Hook Formula Shift

**B2C formula:** Scenario + emotional reaction = hook
**B2B formula:** Dollar amount + revenue event = hook

B2B hooks need **specific financial numbers**:
- Revenue lost: "$170k in bookings we turned away"
- Cost of failure: "$4,200 refunded in one night"
- ROI timeline: "14 months to break even, we did it in 11"
- Occupancy rate: "78% winter occupancy vs 30% industry average"
- Replacement cycle: "$12k in dome replacements over 4 years"

Without dollar amounts, B2B hooks score as "vague" and should be killed.

### Scoring Adjustment for B2B

Add a **Business Specificity** bonus:
- +2 if hook contains a dollar amount, occupancy rate, or ROI timeline
- -2 if hook uses "your business" or "resort owners" without a concrete scenario

### Where to Find B2B Pain Points

Reddit isn't enough for B2B. Supplement with:
- **Glamping operator forums** (Glamping Hub community, Glamping Association)
- **Hospitality trade publications** (Hotel Management, Lodging Magazine)
- **Google reviews of competing glamping resorts** (read 1-3 star reviews)
- **Direct operator interviews** (ask existing customers what nearly stopped them)
- **Industry reports** (glamping market size, average occupancy, seasonal patterns)

### B2B Objection Stack

Unlike B2C where objections are emotional ("too expensive"), B2B objections are structural:

1. **Permitting risk** — "Will my county allow this?"
2. **Financing** — "How do I fund $80-120k before revenue?"
3. **Maintenance labor** — "Who cleans and maintains 6 tent units?"
4. **Seasonal vacancy** — "What happens in winter?"
5. **Guest expectation** — "Will $250/night guests accept a tent?"
6. **Competitive parity** — "My competitor just built a pool, not more rooms"

Address these in the "Solution" section of scripts, not the hook.

### Test Run Reference

See `knox-test-run-bell-tent.md` for a complete B2B test run on Enchantents Octagome/Megagome — 40 hooks, 28 survived, 10 selected, 3 extended to full UGC scripts.

---

*Playbook adapted from the KNOX method. Original insight: nobody knows which script will win before testing. Volume + scoring > intuition. B2B adaptation added 2026-05-04.*
