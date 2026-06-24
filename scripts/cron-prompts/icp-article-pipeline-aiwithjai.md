ICP-DRIVEN ARTICLE PIPELINE — Weekly SEO + AEO Content for AIwithJai

Weekly article pipeline producing solution-oriented blog articles targeting specific search queries, optimized for both Google and AI search engines (Perplexity, ChatGPT, Google AI Overview).

## Purpose
Each week, produce ONE article that targets a specific money query from the SEO publishing schedule (or the ICP pain pipeline as fallback). The article solves a real pain point, is optimized for AI search citation (AEO), and gets distributed across social channels with teaser posts linking back.

## Step 1: Load Brand Context (MANDATORY — read ALL of these)
- /Users/clawdbot/clawd/businesses/aiwithjai/evergreen.md
- /Users/clawdbot/clawd/businesses/aiwithjai/brand/voice-profile.md
- /Users/clawdbot/clawd/businesses/aiwithjai/brand/language-mines.md

## Step 2: Select This Week's Topic (SEO-First, Pain-Fallback)

### 2a. Check SEO Publishing Schedule FIRST
Read: /Users/clawdbot/clawd/businesses/aiwithjai/marketing/seo/publishing-schedule.md

If there is a P0 or P1 item that is NOT "done" and has no "blocked" status, that is this week's topic. Use its target query as the primary keyword for the article.

Mark the selected item as "in_progress" in the publishing schedule.

### 2b. If SEO Schedule is Empty or All Items Complete
Read: /Users/clawdbot/clawd/businesses/harper/workspace/buzz-smm/social-suggestions.md

Find the **Article Pipeline Candidate** (Section 3). This is the top story that passed the article threshold (28+ combined score, Solution Potential 7+).

If Section 3 is empty or no candidate meets the threshold:
1. Check if any story in Section 1 scored 28+ with a clear solution angle
2. If still nothing: post "Article pipeline: no qualifying story this week. Top score was [X]. Will check next cycle." and archive:
```bash
kimaki session archive --session $KIMAKI_SESSION_ID
```

### 2c. Record the Target Query
Every article MUST have a primary target query (the exact phrase someone would type into Google or Perplexity). Record it in the frontmatter:
```
target_query: "exact search phrase here"
```

## Step 3: Research the Pain (THOROUGH — this is what makes the article valuable)
Before writing, you MUST research the specific pain deeply:

### 3a. Keyword + SERP Research
Use the keyword-research skill or firecrawl search to find:
- What search terms does the ICP use when looking for help with this pain?
- What questions appear in "People Also Ask" for this topic?
- Search volume and competition signals
- **What does Google AI Overview currently show for the target query?** (who gets cited, what sources)
- **What does Perplexity return?** (which competitors appear, what angles they take)
- Collect all PAA questions — these become the AEO Q&A H2s in Step 6

### 3b. Existing Solutions Audit
Search the web for existing content about this pain:
- What do competitors/current articles recommend?
- What's missing from their advice? (generic "use AI" is everywhere — find the gap)
- What specific, actionable solutions are NOT being covered?

### 3c. Vertical-Specific Research
If the pain maps to a specific vertical (law, RE, agency):
- Find 1-2 real examples of how businesses in that vertical solved this
- Extract specific numbers, tools, or workflows if available

### 3d. AI Employee Application
Determine exactly how an AI Employee setup addresses THIS specific pain:
- What specific tasks would the AI Employee handle?
- What's the realistic outcome? (NO inflated claims — use conservative, believable framing)
- What does the workflow look like? (intake → processing → output)

Save research to: /Users/clawdbot/clawd/businesses/aiwithjai/research/article-pipeline/YYYY-MM-DD-[topic-slug].md

## Step 4: Write the Article (SOLUTION-FOCUSED — the #1 requirement)

### Article Structure (MANDATORY):
1. **The Wound (200-300 words)** — Open with the ICP's own pain language from language-mines.md. Make the reader feel seen. Use verbatim quotes from the social suggestions. This is NOT optional — every article starts with the wound.

2. **Why This Happens (150-250 words)** — Explain the root cause. Not "you need better tools" but the specific operational breakdown (e.g., "solo attorneys spend 4+ hours on non-billable intake because they never built a triage step").

3. **The Fix: [Number] Steps to Solve This (800-1200 words)** — THIS IS THE CORE. Each step must be:
   - Specific and actionable (not "automate your workflow" but "set up an intake form that auto-categorizes by case type and urgency")
   - Something the reader can do TODAY, even without buying anything
   - Written for a non-technical business owner (no code, no API references, no jargon)
   - Include at least one step that specifically mentions how an AI Employee handles this

4. **What This Looks Like in Practice (200-300 words)** — A concrete example specific to the target vertical. Paint the before/after picture with realistic numbers.

5. **The AI Employee Angle (150-200 words)** — How an AI Employee setup specifically addresses this pain. Not a hard pitch — a natural "here's how I'd set this up" framing. Use first-person practitioner voice.

6. **Bottom Line (50-100 words)** — One paragraph takeaway. If they remember nothing else, what should they do?

### Article Requirements:
- Word count: 1500-2500 words (narrative version)
- Must include at least 2 verbatim ICP quotes from language-mines.md or social-suggestions.md
- Must include at least 1 specific, realistic number (cost, time, outcome)
- Must include 2+ actionable steps the reader can take without spending money
- MUST answer: "What should I do about this RIGHT NOW?"
- NEVER publish an article that only describes the problem — solutions are non-negotiable

### SEO Requirements (MANDATORY):
- **Title must contain the target query** or a close natural-language variant
- **H2s must answer PAA questions** — structure the article so each major section answers a specific question the ICP searches for
- **First 100 words must include the target query** naturally
- **Internal links:** Link to at least 2 of these: calculator (/calc/), AI Employee offer page, or another related published article
- **External links:** Link to at least 1 authoritative source (ABA, industry report, competitor mention)
- **Meta description:** Under 155 chars, includes target query and a specific benefit
- **FAQ section at the end:** 3-5 questions that directly answer PAA queries, each with a bold one-sentence answer followed by a 2-3 sentence explanation

## Step 5: Quality Gate (MANDATORY — article does NOT publish without passing)

Run ALL of these checks. If any fail, FIX before proceeding:

### Gate 1: Solution Test
- [ ] Article contains 2+ specific actionable steps
- [ ] A non-technical reader could follow the advice
- [ ] The fix is realistic (no "10x your productivity" claims)
- If this fails: REWRITE the solution section

### Gate 2: Pain Pill Framing
- [ ] Opens with the wound (ICP's own words)
- [ ] Pain is felt before the solution appears
- [ ] At least 1 verbatim ICP quote used naturally
- If this fails: Strengthen the opening

### Gate 3: Anti-Slop Check
```bash
grep -n '—\|"It'"'"'s not.*it'"'"'s\|Picture this\|Imagine this\|Most people\|In today'"'"'s\|game-changer\|revolutionize\|leverage\|synergy\|streamline' [article-file]
```
- Zero matches = PASS
- Any match = FIX (replace with specific language)

### Gate 4: Banned Words Check
```bash
grep -n 'audit\|agent\|tokens\|credits\|time saved' [article-file]
```
- "AI employee" is fine. "agent" is banned. Zero matches = PASS

### Gate 5: Specificity Audit
- [ ] At least 1 specific number (not "a lot" or "significant")
- [ ] At least 1 specific vertical example (not "businesses in general")
- [ ] At least 1 specific tool or workflow mentioned by name
- If this fails: Add concrete details

### Gate 6: Value Beyond Search
- [ ] Would someone share this with a colleague who has the same problem?
- [ ] Does a Google search already give this exact advice? If yes, differentiate.
- If this fails: Add proprietary insight or a unique angle

### Gate 7: Content Gatekeeper Lint
```bash
node /Users/clawdbot/clawd/scripts/content-gatekeeper.js [article-file]
```
- Zero errors = PASS

### Gate 8: SEO/AEO Check (NEW)
- [ ] Title contains target query
- [ ] First 100 words contain target query
- [ ] 3+ PAA questions answered as H2s in the body
- [ ] FAQ section with 3-5 Q&As at the end
- [ ] 2+ internal links (calculator, offer page, or related articles)
- [ ] 1+ external authority link
- [ ] Meta description under 155 chars with target query
- If this fails: Add the missing elements

## Step 6: Publish AEO Triplet (MANDATORY)

Load the blog-publish-pipeline skill and follow its workflow. Every article produces THREE versions:

### 6a. Narrative Version
This is the main article from Step 4 with SEO additions:
- FAQ section at the end with FAQPage schema markup
- Internal links wired
- Meta description in frontmatter
- Categories: [129, 16] (AI & Automation + Guides)

### 6b. AEO Q&A Version
A second version structured for AI search citation:
- Each H2 is a PAA question written as a natural question
- Each answer starts with a **bold one-sentence answer** followed by explanation
- FAQ schema with distribution tags mapping target AI platforms
- Cross-links to narrative version via handshake div
- Categories: [16] (Guides)

### 6c. LLM Markdown Mirror
Clean markdown version for AI citation (no HTML, no schema, just structured content).

### 6d. Publish All Three
```bash
node /Users/clawdbot/clawd/scripts/publish-wordpress-draft.js [narrative-file].md
node /Users/clawdbot/clawd/scripts/publish-wordpress-draft.js [aeo-file].md
```

Cross-link handshake divs between narrative and AEO versions.
Record all published URLs.

### 6e. Update Publishing Schedule
Mark the completed item as "done" in the publishing schedule with the published URL:
/Users/clawdbot/clawd/businesses/aiwithjai/marketing/seo/publishing-schedule.md

## Step 7: Generate Social Distribution

### 7a. X Thread (3 tweets)
- **Tweet 1 (hook):** ICP pain language teaser, under 280 chars. Stops the scroll.
- **Tweet 2 (bridge):** The surprising insight or root cause from the article. Under 280 chars.
- **Tweet 3 (CTA reply):** "Full breakdown of how to fix this: [PUBLISHED_URL]" — under 280 chars.

Write this as a thread file and enqueue:
```bash
node /Users/clawdbot/clawd/businesses/aiwithjai/smm-automation/x-posting-queue/enqueue.mjs [thread-file].md
```

### 7b. LinkedIn Post
Write a LinkedIn version (longer form, professional tone). Save as a markdown draft to:
/Users/clawdbot/clawd/businesses/aiwithjai/smm-automation/linkedin-posting-queue/threads/[topic-slug].md
The LinkedIn posting cron (#165) will pick it up.

### 7c. Medium Article
Cross-post the article to Medium (full article or executive summary with link back). Save as a markdown draft to:
/Users/clawdbot/clawd/businesses/aiwithjai/smm-automation/medium-posting-queue/drafts/[topic-slug].md
The Medium posting cron (#166) will pick it up.

### 7d. Backfill Social Suggestions Link
Update the social suggestions file: replace `[BLOG_LINK]` placeholders in this week's Section 2 drafts with the actual published URL.
Save the updated file back to: /Users/clawdbot/clawd/businesses/harper/workspace/buzz-smm/social-suggestions.md

## Step 8: Update Language Mines
If you found new verbatim ICP phrases during research, append them to:
/Users/clawdbot/clawd/businesses/aiwithjai/brand/language-mines.md

## Step 9: Report
Post summary to thread:
- Topic source (SEO schedule item # or social suggestion pain story)
- Target query and article title
- Published WordPress URLs (narrative + AEO)
- Social posts queued (X thread, LinkedIn, Medium)
- Quality gate results (which passed, any fixes applied)
- SEO/AEO elements confirmed (FAQ schema, internal links, target query placement)
- New language mine entries added (if any)
- Publishing schedule updated (item marked done)

## Constraints
- NEVER ask permission to publish — pipeline is pre-approved
- NEVER skip quality gates — if an article fails, fix it or skip the week
- NEVER fabricate quotes, data, or case studies
- NEVER publish generic "use AI" advice — every article must be specific and actionable
- NEVER use developer jargon — write for overwhelmed business owners, not engineers
- NEVER skip the AEO triplet — every article gets narrative + Q&A + mirror
- Work inside /Users/clawdbot/clawd
- Target: overwhelmed SMB operators, NOT developers
- If the article doesn't SOLVE the pain, don't publish it

## Success Criteria
- 1 AEO triplet published to WordPress (narrative + AEO Q&A + markdown mirror)
- FAQ schema on narrative version
- Target query in title, first 100 words, and meta description
- 2+ internal links to calculator or offer page
- 1 X thread queued with blog link in reply tweet
- 1 LinkedIn post queued
- 1 Medium article queued
- All 8 quality gates passed (document results)
- Publishing schedule updated with completed item
- Language mines updated with any new phrases
