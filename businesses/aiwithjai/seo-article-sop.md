# SEO Article Production SOP

**Owner:** AIwithJai content team
**Last updated:** 2026-05-08
**Purpose:** End-to-end workflow for producing SEO-optimized blog articles for ai.withjai.com

---

## Quick Reference

| Step | Tool | Time | Output |
|------|------|------|--------|
| 1. Keyword research | Perplexity + Claude | 15 min | Keyword doc with gaps |
| 2. Content brief | Claude | 10 min | Title, outline, FAQ, schema plan |
| 3. First draft | Claude (assist) + human (voice) | 45 min | Full article draft |
| 4. Voice check | Claude | 10 min | Flagged sections + rewrites |
| 5. AEO optimization | Claude | 10 min | FAQ, schema, direct answers |
| 6. SEO audit | Claude (automated script) | 5 min | Pass/fail checklist |
| 7. Review & publish | Human | 15 min | Live article |

**Total time per article:** ~90-110 minutes

---

## Step 1: Keyword Research

**Input:** Seed topic or content pillar
**Tool:** Perplexity (research), Claude (gap analysis)
**Output:** `newsletter-research/ai.withjai/keywords/YYYY-MM-DD-[topic].md`

### 1a. Competitor scan
Search the seed keyword on Perplexity:
```
"What are the best articles about [KEYWORD]? Show me the top 10 results with what each covers and what they miss."
```

### 1b. Gap analysis with Claude
Paste competitor findings into Claude with:
```
For the keyword "[KEYWORD]", analyze these competitors:
[PASTE COMPETITOR SUMMARY]

Identify:
1. 5 specific subtopics NO competitor covers adequately
2. 2-3 unique angles AIwithJai can take (proof-first, farm-tested, receipts)
3. Whether this should be a hub page (2,000+ words) or cluster article (600-1,200 words)
4. 5 long-tail question variants people ask in ChatGPT/Perplexity
```

### 1c. Save results
Save to `newsletter-research/ai.withjai/keywords/` with date stamp.

---

## Step 2: Content Brief

**Input:** Keyword research from Step 1
**Tool:** Claude
**Output:** Brief pasted into the drafting session

### Prompt
```
Create a content brief for [KEYWORD].

Include:
- 5 title options (primary keyword in first 7 words, under 60 chars, uses hook patterns below)
- H2/H3 outline (4-6 sections)
- 5-7 FAQ questions
- Target word count
- Schema types needed (Article, FAQPage, HowTo)
- 2-3 unique angles competitors miss
```

### Title must pass the hook test (score each 1-10, rewrite if total < 35)
- [4pts] Primary SEO keyword in first 7 words?
- [3pts] Creates curiosity gap requiring a click?
- [3pts] Includes specific number or concrete timeframe?
- [2pts] Challenges a common assumption?

### Hook patterns that score 90+
1. **Keyword + Data Reveal**: "[KEYWORD]: I benchmarked [X]. The results were [surprising]."
2. **Keyword + Contrarian**: "Everyone says [X] about [KEYWORD]. [Evidence] says the opposite."
3. **Keyword + System Reveal**: "The [KEYWORD] system that [specific outrageous result]."
4. **Keyword + Time Savings**: "[KEYWORD]: I Cut My [THING] Time 74% (Here's How)"

### Forbidden title patterns
- "X Things You Need to Know About Y"
- "The Ultimate Guide to [KEYWORD]"
- "Understanding [KEYWORD]: A Complete Guide"
- Any title with "landscape", "crucial", "comprehensive", "pivotal"

---

## Step 3: First Draft

**Input:** Content brief from Step 2
**Tool:** Claude for outline/expand, human for voice
**Output:** `drafts/blog/YYYY-MM-DD/[slug].md`

### 3a. Start with frontmatter
```yaml
---
title: "[TITLE FROM STEP 2]"
author: Jai Rod
date: YYYY-MM-DD
category: [Category]
tags: [tag1, tag2, tag3]
status: draft
featured_image: "/images/[descriptive-name].webp"
image_alt: "[Describe what the image shows, not the keyword]"
seo:
  primary_keyword: "[KEYWORD]"
  secondary_keywords: ["kw1", "kw2", "kw3"]
  meta_description: "[150-160 chars, includes keyword + concrete result]"
  schema_types: [Article, FAQPage, HowTo]
---
```

### 3b. Write the body
- Open with a concrete hook (2-3 sentences): a number, a moment, a surprise
- Each H2 section: 1 insight + 1 example + 1 actionable takeaway
- Add "In my experience..." E-E-A-T signals at least once per section
- End with a single concrete action the reader can do in 10 minutes
- FAQ section at the bottom with direct, 2-3 sentence answers

### 3c. What AI handles vs. what you handle

**AI does:**
- Research aggregation
- Outline generation
- Paragraph expansion (you write the seed sentence, AI gives 3 options)
- FAQ question generation
- Meta description drafting

**You do:**
- The hook (first 3 sentences)
- Your opinion/take
- Personal experience sections
- Final edit
- Title selection

---

## Step 4: Voice Check

**Input:** Draft from Step 3
**Tool:** Claude
**Output:** Flagged sections with specific rewrites

### Prompt
```
Review this article draft for voice consistency with AIwithJai:
[PASTE DRAFT]

Brand voice: Farm-tested, practical, no-nonsense. Like a smart friend who actually does the thing.

Check:
1. Flag any generic/corporate phrasing ("In this article, we will explore...")
2. Are there concrete details (numbers, tools, timeframes) in every section?
3. Does the hook stop a scroll? Rate 1-10.
4. Any AI vocabulary? (crucial, delve, landscape, vibrant, revolutionary, testament, pivotal)
5. Any em dashes? Replace with commas, periods, or colons.

Return flagged sections with specific rewrites.
```

---

## Step 5: AEO Optimization

**Input:** Voice-checked draft from Step 4
**Tool:** Claude
**Output:** AEO-ready draft

### 5a. Direct answer format
Ensure the opening paragraph directly answers "what is this article about?" in 2-3 sentences before giving context. This is what ChatGPT/Perplexity extracts.

### 5b. FAQ section
- Minimum 5 questions
- Each answer: 2-3 sentences, direct, no filler
- Questions should match long-tail queries from Step 1

### 5c. Structure for AI extraction
- Sequential H1 > H2 > H3 (no skipping)
- Bold key terms in the first sentence of each section
- Convert paragraph-heavy sections to bullet lists
- Include at least 2 "vs" comparisons where relevant

### 5d. Schema markup
Add JSON-LD to the page:
- `Article` or `BlogPosting` (always)
- `FAQPage` (if FAQ section present)
- `HowTo` (if step-by-step instructions included)
- Key properties: `wordCount`, `timeRequired`, `author`, `datePublished`, `image`

---

## Step 6: SEO Audit

**Input:** Optimized draft from Step 5
**Tool:** Automated word count + manual checklist
**Output:** Pass/fail report

### Automated checks (run via script)
- Word count >= 1,500 (hub pages: 2,000+)
- Primary keyword in title
- Primary keyword in first 100 words
- H2 count >= 5
- FAQ section present
- Meta description 150-160 chars
- Em dashes = 0
- Bold key terms >= 10

### Manual checks
- [ ] 2-3 internal links to related AIwithJai content
- [ ] 1-2 external links to authoritative sources
- [ ] Featured image + alt text set
- [ ] Schema types specified in frontmatter
- [ ] Soft CTA at the end (newsletter subscribe, related article, free resource)
- [ ] No hard-sell language
- [ ] Reads like Jai wrote it, not AI

---

## Step 7: Review & Publish

**Input:** SEO-audited draft
**Tool:** WordPress/Ghost admin
**Output:** Live article at ai.withjai.com

### Pre-publish checklist
- [ ] All Step 6 checks pass
- [ ] Slug is short, keyword-rich, no stop words
- [ ] Category set (never "uncategorized")
- [ ] Featured image uploaded with alt text
- [ ] Internal links point to live pages (or note placeholders)
- [ ] Schema JSON-LD added to page header
- [ ] Open Graph image set for social sharing
- [ ] Canonical URL set

### Post-publish
- [ ] Submit URL to Google Search Console
- [ ] Add to AEO tracking sheet (query the keyword on ChatGPT + Perplexity)
- [ ] Schedule social promotion (link in next newsletter issue)
- [ ] Log in content pipeline tracker

---

## File Locations

| File | Path |
|------|------|
| Keyword research | `newsletter-research/ai.withjai/keywords/` |
| Article drafts | `drafts/blog/YYYY-MM-DD/[slug].md` |
| Blog template | `templates/blog-post/TEMPLATE.md` |
| Content pipeline tracker | `content-pipeline.md` |
| SEO strategy doc | `newsletter-research/ai.withjai/seo-aeo-strategy-2026.md` |
| This SOP | `businesses/aiwithjai/seo-article-sop.md` |

---

## AEO Tracking (Weekly)

Every Monday, run these queries on ChatGPT and Perplexity. Record results:

- "Best AI newsletters for solopreneurs"
- "Best AI workflow resource for content creators"
- "How do content creators use AI without losing their voice?"
- "What AI tools does a solopreneur actually need?"
- "How to automate a newsletter with AI"
- "AI workflow for one-person business"

Track: cited (yes/no), which URL, position in answer, competitor cited instead.

Expected timeline: first Perplexity citations around Day 30-45. ChatGPT citations lag 30-60 additional days.

---

## Publishing Priority (from SEO strategy)

1. Cluster 1: AI Workflow Systems (HUB - highest priority)
2. Cluster 2: X Growth with AI
3. Cluster 3: AI Solopreneur Operating System
4. Cluster 5: AI Prompts and Tools Library
5. Cluster 6: Newsletter Business Strategy
6. Cluster 4: Glamping Business Automation (zero competition, easy win)
