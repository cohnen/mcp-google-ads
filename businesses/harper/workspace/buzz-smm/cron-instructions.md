# ICP Pain Signal Scanner — Full Instructions

> **Referenced by:** kimaki task 150 (daily at noon UTC)
> **Last updated:** 2026-05-29
> **Purpose:** Scan multiple sources daily for ICP pain signals. Output scored stories, social drafts, and language mines. Feeds the weekly article pipeline (cron TBD).

## ICP Quick Reference

**Who:** Overwhelmed Operator — small business owner, $100K-$1M revenue, 1-50 employees
**Offer:** AI Employee Setup — $999 → $5K/mo retainer
**Verticals:** Law firms, real estate, marketing agencies, insurance, wholesale

### 5 Pain Points
1. Fragmented tech stack (20 AI tabs, zero live systems)
2. Admin drowning (80% time on soul-sucking manual work)
3. Founder bottleneck (everything stops when they stop)
4. Wrong AI approach (plugging AI into broken workflows)
5. Financial bleed ($48K/yr on manual processes, $7/mo automation)

### ICP Language Mines
"organized chaos" / "soul-sucking stuff" / "juggling apps that don't talk to each other" / "tool treadmill" / "human API" / "20 tabs open, zero systems in production" / "too busy to figure out if I'm doing the right things" / "small businesses don't want AI tools, they want customers"

### Banned Words
NEVER say: audit, agent, tokens, credits, time saved
ALWAYS say: employee, live, working, revenue, unlimited

## Sources to Scan

### Reddit (PRIMARY — highest ICP density)
- r/smallbusiness (ICP watering hole #1)
- r/Entrepreneur (ICP watering hole #2)
- r/lawfirm (vertical: law)
- r/realestate (vertical: real estate)
- r/agency (vertical: marketing agencies)
- r/artificial (AI context only — skip generic debates)
- r/AiForSmallBusiness (ICP watering hole #3 — high signal)
- r/aiToolForBusiness (tool-pain crossover)

### Hacker News
- Top 20 (expanded from 10) — filter for small biz ops, automation, vertical tech, "SMB"

### X/Twitter (Reply-Man Signal Feed)
- Read `/Users/clawdbot/clawd/businesses/aiwithjai/reply-man-tracker.md`
- Extract ICP pain observations from the latest entries
- Check `/Users/clawdbot/clawd/businesses/aiwithjai/reply-man-watchlist.md` for active targets
- If `bird news` is authenticated, also scan watchlist account timelines for fresh pain language

### Quora (TARGETED — use firecrawl search sparingly)
- Search for: "how to automate small business intake", "AI tools for solo law firm", "small business drowning in admin"
- Limit: 2-3 targeted searches per run (credit constraint)
- Extract: verbatim questions and top answers that match ICP pain

### Industry Forums (SCRAPE — use firecrawl scrape for specific pages)
- Law: Lawyerist community (search "automation" + "intake" + "overwhelmed")
- Real Estate: BiggerPockets forums (search "AI" + "automate" + "hiring")
- Agencies: AgencyHackers (search "scaling" + "bottleneck" + "AI tools")
- Limit: 1 forum per run, rotating daily (law Mon/Thu, RE Tue/Fri, agency Wed/Sat)

### Google Trends (VALIDATION — optional)
- Check trending queries for: "AI employee", "automate small business", "AI law firm"
- Use only to validate story selection, not as a primary source

## Scoring (every story gets 1-10 on each)
- **ICP Pain Match:** Triggers one of the 5 pains?
- **Vertical Relevance:** Law, real estate, agencies, insurance, wholesale?
- **Bridge to Offer:** Can you naturally reach "you need an AI employee" in 2 sentences?
- **Shareability:** Would Jai's ICP share/comment?
- **Solution Potential:** Can this pain be solved with a specific, actionable article? (NEW — drives article pipeline)

**Threshold:** Combined score 24+ to make the list. Below = skip.
**Article threshold:** Score 28+ with Solution Potential 7+ to be eligible for the weekly article pipeline.

## Hard Skip Filter
- Generic "AI is transforming" thinkpieces
- Data center/infrastructure news
- Tech industry inside baseball (Meta layoffs, OpenAI drama, corporate politics)
- Developer/tooling content for engineers
- Pure outrage bait with no business lesson
- Stories with no actionable solution angle (pain without fix potential)

## Output (save to workspace/buzz-smm/social-suggestions.md)

### Section 1: Top 5 Stories (ranked by ICP relevance)
Source, title, URL, ICP pain triggered, bridge to AI Employee offer, solution potential rating

### Section 2: Top 3 Post Drafts (under 280 chars each, ready for X)
Each draft has TWO parts:

**Tweet 1 (hook/teaser — standalone, under 280 chars):**
- Lead with ICP pain language
- Bridge to AI Employee naturally
- Use Pain Pill framing (feel the wound first)
- Pass Harper quality gate (no em dashes, no banned patterns)
- End with a hook that makes them want to reply/DM

**Tweet 2 (reply — blog link teaser, under 280 chars):**
- Reference the pain from Tweet 1 ("the fix", "the breakdown", "how to solve this")
- Include `[BLOG_LINK]` placeholder (replaced when article is published)
- Example: "I wrote up exactly how to fix this — the law firm section is specific to solo practitioners: [BLOG_LINK]"
- If no blog article exists for this pain yet, write: "[Blog article queued — link will be added when published]"
- Must work as a standalone value-add even without the link

### Section 3: Article Pipeline Candidate (NEW)
- The single highest-scoring story that also passes the article threshold (28+ score, Solution Potential 7+)
- Include: pain category, verbatim ICP quotes, suggested article title (SEO-friendly), target vertical
- This feeds the weekly article pipeline cron

### Section 4: Vertical Opportunities
Stories specific to law, real estate, agencies, insurance, wholesale

### Section 5: ICP Sightings (Direct Quotes)
Posts where someone describes the pain in their own words. Quote directly — language mines for future content.
Include source attribution (platform + date).

### Section 6: Language Mine Updates
New verbatim phrases worth adding to `/Users/clawdbot/clawd/businesses/aiwithjai/brand/language-mines.md`
Categorize by pain point. Only include phrases not already in language-mines.md.

## Quality Gate (check before posting)
- No em dashes (grep before delivery)
- No "It's not X, it's Y"
- No "Picture this" / "Imagine" / "Most people think"
- First-person practitioner framing ("I build" not "one could")
- Specific products/companies/numbers, no generic claims
- Every draft must pass Solution Potential check (can the reader do something with this?)
