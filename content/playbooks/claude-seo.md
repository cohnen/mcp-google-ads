# Claude + SEO Playbook for ai.withjai.com

**Created:** May 2026
**Purpose:** Complete workflow for using Claude (and Claude Code) as an SEO engine — keyword research, content briefs, article generation, on-page optimization, and pipeline integration.
**Source inspiration:** @bloggersarvesh "Claude + SEO is going to make more businesses millionaires in 2026 than crypto ever did." / @shannholmberg "Claude superpowers is the most underrated plugin for marketers right now."

---

## Why This Works

Claude is not a search engine. It's a reasoning engine with web access. That distinction is the entire playbook. Traditional SEO tools (Ahrefs, Semrush) tell you what keywords exist. Claude tells you what content to write, how to structure it, and whether it's actually good — all in one session.

The compound effect: every article you publish with Claude improves the next one, because you can feed it your existing content, analytics, and voice guidelines as context. No other tool does this at this price point.

**Three things Claude does better than any SEO tool:**
1. **Keyword intent analysis** — not just volume, but what the searcher actually wants to accomplish
2. **Content structure optimization** — generates heading hierarchies, FAQ sections, and schema-ready formatting automatically
3. **Voice-consistent drafting** — when you give it your style guide, it produces drafts that don't sound like AI wrote them

---

## Phase 1: Keyword Research with Claude

### Prompt 1.1 — Seed Keyword Expansion

```
I run a newsletter and blog called AIwithJai (ai.withjai.com) about AI workflows for content creators, solopreneurs, and founders. My brand positioning is "farm-tested AI and business systems for builders who want income and a life."

Given this seed keyword: [SEED KEYWORD]

Generate:
1. 20 related keywords grouped by search intent (informational, commercial, navigational)
2. For each keyword, estimate competition level (low/medium/high) and content gap opportunity
3. Identify 5 "question keywords" — exact phrasings people type into ChatGPT or Perplexity
4. Flag any keywords where AIwithJai has a unique angle no competitor can replicate

Prioritize keywords where:
- Competition is medium or lower
- The intent matches "practical how-to" (not just news)
- AIwithJai can add original data or personal experience
```

### Prompt 1.2 — Competitor Content Gap Analysis

```
Analyze the top 10 Google results for this keyword: [KEYWORD]

For each result, identify:
1. What they cover well (keep)
2. What they miss or gloss over (gap to fill)
3. Their word count and content format (listicle, guide, case study)
4. Whether they appear in AI engine citations (check Perplexity/ChatGPT if possible)

Then give me:
- A list of 5-8 specific subtopics that NO competitor covers adequately
- 3 unique angles AIwithJai can take that aren't covered anywhere
- The ideal content format and length to win this keyword
```

### Prompt 1.3 — Topic Cluster Mapping

```
Based on these primary keywords for AIwithJai:
- AI workflows for content creators
- AI automation for solopreneurs
- AI newsletter strategy
- AI tools for founders 2026
- X growth with AI
- AI content workflow
- Glamping business automation

Build a topic cluster map:
1. Assign each keyword to a "hub page" (comprehensive guide, 2,000-2,500 words)
2. For each hub page, list 5-6 supporting articles (600-1,200 words each)
3. Map internal linking: which supporting articles link to which hub pages
4. Prioritize the clusters by: traffic potential × AIwithJai's unique advantage × competition level

Output as a publishing calendar with recommended publish order.
```

### What to Do with the Output

Save keyword research results in `newsletter-research/ai.withjai/keywords/` with date-stamped filenames. Re-run quarterly. Feed the outputs into Phase 2 content briefs.

---

## Phase 2: Content Briefs with Claude

### Prompt 2.1 — Full Content Brief Generator

```
Create a content brief for an article targeting this keyword: [KEYWORD]

Include all of the following:

## Target Info
- Primary keyword:
- Secondary keywords (2-3):
- Search intent:
- Target word count:
- Content format (guide/listicle/case study/comparison):

## Title Options
Generate 5 title options. Each must:
- Include the primary keyword or a close variant
- Be under 60 characters
- Create a curiosity gap or promise a specific outcome
- Score 85+/100 on this test: "Would I click this if someone else wrote it?"

## Outline (H2/H3 structure)
- Every heading should be a question or a benefit statement
- Include an FAQ section at the bottom with 5 questions
- Each section should map to a specific keyword variant

## Key Points to Cover
- List 8-12 specific points, each with a 1-sentence summary
- Mark 3 as "essential" (must appear above the fold)
- Include at least 2 points backed by original data or personal experience

## AEO Optimization Notes
- 3 questions to answer in direct, extractable format (2-3 sentences each)
- Recommended schema types (Article, FAQPage, HowTo)
- Named frameworks or methodologies to reference

## Internal Links
- Suggest 3-5 internal links to existing AIwithJai content (or placeholder links if content doesn't exist yet)
- Specify anchor text for each

## Differentiation
- What makes this article different from the top 3 Google results?
- What original angle or data can AIwithJai bring?
```

### Prompt 2.2 — Quick Brief (When You Need It Fast)

```
Give me a content brief for [KEYWORD]. Include: 3 title options, H2 outline, 5 FAQ questions, target word count, and 2 unique angles that competitors miss. Keep it tight.
```

---

## Phase 3: Article Generation with Claude

### Prompt 3.1 — Full Article from Brief

```
Write a blog article based on this content brief:

[PASTE BRIEF FROM PHASE 2]

Brand voice rules:
- Conversational and direct, like talking to a fellow entrepreneur over coffee
- Use concrete details: numbers, tool names, specific timeframes
- NO filler phrases ("In this article, we will explore...")
- NO em dashes — use commas, parentheses, or periods instead
- Write in first person when sharing experience ("I tested this on...")
- Use "you" not "we" when giving instructions
- Bold key terms, not entire sentences
- Code blocks for any technical content
- Every paragraph should have one idea, not three

Structure rules:
- Open with a concrete hook (a number, a moment, a surprise) — 2-3 sentences max
- Each H2 section: 1 insight + 1 example + 1 actionable takeaway
- Include at least one "In my experience..." E-E-A-T signal per section
- End with a single concrete action the reader can take in 10 minutes
- FAQ section at the bottom with direct, 2-3 sentence answers

Quality gate: Would you stop scrolling to read this? If not, the hook isn't strong enough. Rewrite it.
```

### Prompt 3.2 — Voice-Check an Existing Draft

```
Review this article draft for voice consistency with the AIwithJai brand:

[PASTE DRAFT]

Brand voice: Farm-tested, practical, no-nonsense. Like a smart friend who actually does the thing, not someone who read about it. First-person experience over theory. Specific over generic.

Check for:
1. Does it sound like AI wrote it? Flag any generic/corporate phrasing
2. Are there concrete details (numbers, tools, timeframes)? Mark any section that's pure theory
3. Would this stop a scroll? Rate the hook 1-10
4. Does each paragraph have one clear idea?
5. Is the action item at the end actually doable in 10 minutes?

Return the flagged sections with specific rewrites.
```

### Prompt 3.3 — AEO Optimization Pass

```
Optimize this article for AI engine citation (ChatGPT, Perplexity, Google AI Overviews):

[PASTE ARTICLE]

Apply these optimizations:
1. Rewrite the intro to answer the primary query in 2-3 sentences before giving context
2. Convert any paragraph-heavy sections into scannable lists or comparison tables
3. Add FAQPage-ready Q&A pairs at the bottom (5 questions minimum)
4. Ensure H1 → H2 → H3 heading hierarchy is sequential (no skipping levels)
5. Bold key terms in the first sentence of each section
6. Add at least 2 "vs" comparisons where relevant
7. Include specific numbers, tool names, and timeframes in every section

Return the optimized version with a note on which changes were made and why.
```

---

## Phase 4: On-Page SEO Checklist

Run this prompt after every draft is complete:

### Prompt 4.1 — SEO Audit

```
Audit this article for SEO best practices:

[PASTE ARTICLE]

Target keyword: [KEYWORD]
Secondary keywords: [KEYWORDS]

Check and score each (pass/fail + fix if needed):

**On-Page:**
- [ ] Title tag under 60 chars, includes primary keyword
- [ ] Meta description 150-160 chars, includes primary keyword, has a hook
- [ ] URL slug is short, keyword-rich, no stop words
- [ ] Primary keyword in first 100 words
- [ ] H1 contains primary keyword (exact or close variant)
- [ ] H2/H3s contain secondary keywords naturally
- [ ] Image alt text on all images (describe what's in the image, not the keyword)
- [ ] Internal links to 2-3 related articles
- [ ] External links to 1-2 authoritative sources
- [ ] Keyword density 1-2% (not stuffed, not absent)

**Structure:**
- [ ] Sequential heading hierarchy (H1 → H2 → H3, no skipping)
- [ ] Paragraphs under 4 sentences
- [ ] Lists/tables used for scannable content
- [ ] FAQ section present
- [ ] Word count meets target (1,500+ for AEO, 2,000+ for hub pages)

**Technical:**
- [ ] Schema markup ready (Article + FAQPage at minimum)
- [ ] Open Graph / social sharing meta present
- [ ] Canonical URL set
- [ ] No broken internal links

Return a pass/fail for each item with specific fixes.
```

### Prompt 4.2 — Meta Description Generator

```
Generate 5 meta description options for this article:

[PASTE ARTICLE TITLE + FIRST 200 WORDS]

Rules:
- 150-160 characters exactly
- Include the primary keyword: [KEYWORD]
- Create a curiosity gap or promise a result
- No filler phrases
- Each option should use a different psychological trigger (curiosity, urgency, social proof, specificity, contradiction)
```

---

## Phase 5: How This Applies to ai.withjai.com

### Current Site Architecture

AIwithJai runs on a standalone domain (ai.withjai.com) with a blog, newsletter archive, and product pages. This is an advantage over competitors on Substack (shared domain, limited schema, no technical SEO control).

### Priority Keyword Targets (from existing SEO strategy)

**Tier 1 — Hub Pages (own these):**
| Keyword | Competition | AIwithJai Angle |
|---------|-------------|-----------------|
| AI workflows for content creators | Medium | Real receipts, not theory |
| AI automation for solopreneurs | Medium-Low | Zero-overhead, real constraints |
| AI newsletter strategy | Low-Medium | Newsletter-first practitioner |
| AI tools for founders 2026 | Medium | Validated tools, proof over hype |
| X growth with AI | Low | X-native, underserved angle |
| AI content workflow | Medium | Documented systems, not tips |
| Glamping business automation | Very Low | Near-zero competition, unique |

**Tier 2 — Cluster Content (build these out):**
- "best AI workflow for writing newsletter"
- "how to use AI for X thread growth"
- "AI prompts for content creators"
- "automate newsletter production with AI"
- "ChatGPT workflow for solopreneurs"
- "AI tools to replace VA tasks"
- "solopreneur AI stack 2026"

**Tier 3 — AEO Long-Tail (answer engine questions):**
- "What's the best AI workflow for a one-person newsletter business?"
- "How can a solopreneur use AI without losing their authentic voice?"
- "What AI tools does a content creator actually need in 2026?"
- "Can AI help me grow my X audience without sounding fake?"
- "What's the farm-to-founder approach to AI systems?"

### Content Clusters to Build

Six clusters, in priority order:

1. **AI Workflow Systems for Content Creators** — HIGHEST PRIORITY
2. **X Growth with AI** — X-native strategy, no competitor owns this
3. **AI Solopreneur Operating System** — proof-first documentation
4. **AI Prompts and Tools Library** — highly citable by AI engines
5. **Newsletter Business Strategy (AI-Powered)** — meta-authority play
6. **Glamping Business Automation** — zero competition, first-mover

Each cluster: 1 hub page (2,000-2,500 words) + 5-6 supporting articles (600-1,200 words).

### Technical SEO Checklist for ai.withjai.com

```
robots.txt — allow these crawlers:
- GPTBot (ChatGPT)
- ClaudeBot (Claude)
- PerplexityBot
- Googlebot
- Bingbot

Schema to implement on every page:
- Article / BlogPosting
- FAQPage (on every post with FAQ section)
- HowTo (on workflow guides)
- Person (Jai's author page)
- Organization (brand entity)
- BreadcrumbList (site navigation)
- WebSite (homepage, enables sitelinks)
```

---

## Phase 6: Newsletter/Blog Pipeline Integration

### How This Fits Our Existing Pipeline

```
Current pipeline:
  Kaizen Research → Blog Drafts → Review → Publish

With Claude SEO added:
  Keyword Research (Phase 1)
       ↓
  Content Brief (Phase 2)
       ↓
  Kaizen Research → Feed research into brief
       ↓
  Article Draft (Phase 3) ← Uses brief + research
       ↓
  Voice Check (Prompt 3.2)
       ↓
  AEO Optimization (Prompt 3.3)
       ↓
  SEO Audit (Phase 4)
       ↓
  Review → Publish
       ↓
  AEO Tracking (weekly)
```

### Batch Production Workflow

For a single session producing multiple articles:

**Step 1:** Run Prompt 1.1 for 3-5 seed keywords. Collect outputs.
**Step 2:** Run Prompt 2.2 (quick brief) for each keyword. Collect briefs.
**Step 3:** Run Prompt 3.1 for each brief. Generate drafts.
**Step 4:** Run Prompt 3.2 on each draft. Apply voice fixes.
**Step 5:** Run Prompt 3.3 on each draft. Apply AEO optimizations.
**Step 6:** Run Prompt 4.1 on each final draft. Fix any failures.
**Step 7:** Save to `drafts/blog/` with frontmatter from the blog post template.

### File Naming Convention

```
drafts/blog/YYYY-MM-DD/[slug]-aeo.md      — AEO-optimized version
drafts/blog/YYYY-MM-DD/[slug]-narrative.md — narrative version
```

### Weekly AEO Tracking

Every Monday, run these queries on ChatGPT and Perplexity. Record whether AIwithJai is cited:

- "Best AI newsletters for solopreneurs"
- "Best AI workflow resource for content creators"
- "How do content creators use AI without losing their voice?"
- "What AI tools does a solopreneur actually need?"
- "How to automate a newsletter with AI"
- "AI workflow for one-person business"

Track: cited (yes/no), which URL cited, position in answer, competitor cited instead.

---

## Phase 7: Reusable Prompt Library

### Quick Reference — Copy-Paste Prompts

**Keyword Discovery:**
```
Generate 20 keywords for [TOPIC] grouped by intent. Flag gaps where my angle [UNIQUE ANGLE] is not covered by competitors.
```

**Content Brief:**
```
Create a content brief for [KEYWORD]. Include: 5 titles, H2 outline with FAQ, target word count, 3 unique angles, schema recommendations.
```

**First Draft:**
```
Write a [WORD COUNT]-word article from this brief: [BRIEF]. Voice: direct, specific, first-person experience. No filler. No em dashes. Open with a concrete detail.
```

**Voice Polish:**
```
Review this draft for AI-sounding language. Flag and rewrite any generic phrases. Ensure concrete details in every paragraph. [PASTE DRAFT]
```

**AEO Pass:**
```
Optimize for AI citation: direct answers first, sequential headings, FAQ section, bold key terms, specific numbers throughout. [PASTE DRAFT]
```

**SEO Audit:**
```
Full SEO audit: title tag, meta description, keyword placement, heading hierarchy, internal links, schema readiness. Pass/fail each. [PASTE DRAFT]
```

**Competitor Analysis:**
```
Analyze the top 5 results for [KEYWORD]. What do they cover? What do they miss? What angle can I take that's not covered anywhere?
```

**Content Repurpose (Newsletter → Blog):**
```
Convert this newsletter issue into a 1,500+ word blog post optimized for [KEYWORD]. Add FAQ section, proper heading hierarchy, and E-E-A-T signals. Keep the voice identical. [PASTE NEWSLETTER]
```

**Internal Linking Map:**
```
Given these published articles: [LIST OF URLs AND TITLES]. And this new article: [TITLE]. Suggest 3-5 internal links with anchor text.
```

**Title Optimizer:**
```
Score these titles 1-10 for click-through rate. Rewrite any under 7. Rules: under 60 chars, includes keyword, creates curiosity gap. [PASTE TITLES]
```

---

## Phase 8: Advanced Claude SEO Techniques

### 8.1 — Building a Custom Knowledge Base

Feed Claude your existing content to improve future outputs:

```
Here are 5 of my best-performing articles. Study the voice, structure, and patterns:

[ARTICLE 1]
[ARTICLE 2]
[ARTICLE 3]
[ARTICLE 4]
[ARTICLE 5]

Now write a new article on [TOPIC] matching this exact voice and quality level.
```

Save your top 5 articles in `content/reference-articles/` so you can quickly paste them into any session.

### 8.2 — Content Refresh for Existing Posts

```
Audit this published article: [URL or paste content]

Check:
1. Is the information still current? Flag anything outdated.
2. Are there new tools, techniques, or data to add?
3. Is the keyword strategy still optimal?
4. Are internal links pointing to the best current resources?
5. Does the FAQ section cover 2026-relevant questions?

Produce an updated version with changes marked.
```

### 8.3 — Cluster Content at Scale

For building out a full topic cluster in one session:

```
I'm building a topic cluster around [HUB KEYWORD]. The hub page is here: [PASTE OR DESCRIBE HUB PAGE].

Generate content briefs for 6 supporting articles that:
1. Each target a different long-tail keyword
2. Each links back to the hub page with relevant anchor text
3. Cover subtopics the hub page mentions but doesn't deep-dive into
4. Are 600-1,200 words each
5. Include FAQ sections with questions the hub page doesn't answer

Output all 6 briefs in sequence.
```

### 8.4 — Schema Markup Generation

```
Generate JSON-LD schema markup for this article: [PASTE ARTICLE]

Include:
- Article or BlogPosting schema
- FAQPage schema (from the FAQ section)
- HowTo schema (if it has step-by-step instructions)
- Author (Person) schema linking to Jai Rod
- BreadcrumbList

Output valid JSON-LD ready to paste into the page head.
```

### 8.5 — AEO Citation Testing

```
I want to test if my content will be cited by AI engines. Here's my article:

[PASTE ARTICLE]

Simulate being ChatGPT. A user asks: "[TARGET QUESTION]". Based on this article, would you cite it? Why or why not? What would make it more citable?

Then simulate Perplexity. Same question. Would you cite it? What's missing?
```

---

## Quick Start: First Article in 30 Minutes

If you've never done this before, start here:

1. **Pick a keyword** from Tier 1 above (start with "AI workflows for content creators")
2. **Run Prompt 2.2** (quick brief) — 2 minutes
3. **Run Prompt 3.1** (full article from brief) — 5 minutes
4. **Run Prompt 3.2** (voice check) — 3 minutes, apply fixes
5. **Run Prompt 3.3** (AEO optimization) — 3 minutes, apply fixes
6. **Run Prompt 4.1** (SEO audit) — 5 minutes, fix failures
7. **Save to** `drafts/blog/YYYY-MM-DD/[slug].md` with frontmatter from the blog template
8. **Submit for review** or publish

Total time: ~30 minutes for a 1,500-2,000 word article that's SEO-optimized, AEO-ready, and voice-consistent.

---

## Measuring Success

**Week 1-4 (Baseline):**
- Publish 2 articles/week using this playbook
- Run AEO tracking queries on ChatGPT + Perplexity (weekly)
- Set up Google Search Console if not already active

**Week 5-8 (Early Signals):**
- First AI engine citations expected (Perplexity first, then ChatGPT)
- Google indexing of new articles
- Internal link structure compounding

**Week 9-12 (Compound):**
- Target: 1 hub page in top 30 Google results
- Target: AIwithJai cited in at least 1 AI engine for 1 target query
- Target: 12+ articles published with proper structure and schema
- Referral traffic from Perplexity visible in GA4

**Ongoing:**
- Refresh top articles quarterly with new data
- Re-run competitor gap analysis monthly
- Expand topic clusters based on what's getting cited
