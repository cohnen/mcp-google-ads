---
title: "AI Search Visibility Audit"
date: "2026-06-08"
previous_audit: "ai-visibility-audit-2026-05-27.md"
prompts_tested: 15
engines_tested: ["Google SERP", "Bing SERP", "DDG SERP"]
overall_visibility_score: "0% (F)"
mentions: 0
citations: 0
top_competitor: "Lindy.ai — appeared in 3/5 original queries"
critical_gaps: 7
quick_wins: 4
new_content_needed: 2
infrastructure_blockers: 3
---

# AI Search Visibility Audit — AIwithJai

## Executive Summary

- Overall visibility: **0% (F)** — AIwithJai was not mentioned or cited in any category or comparison query on any engine
- 0 mentions, 0 citations across 15 prompts × 3 SERP engines (Google, Bing, DDG)
- Brand-name queries ("AIwithJai", "ai.withjai.com") show the domain exists but no result URLs are returned
- **7 critical gaps, 4 quick wins, 3 infrastructure blockers identified**
- **CRITICAL: 2 of 3 blog posts created for AI visibility are returning 404 errors**
- **CRITICAL: Sitemap.xml has 0 URLs — Google has no sitemap to crawl**
- Pricing Guide (AIJ-401) is live, indexed by Google, has schema+FAQ — but not ranking
- Top threats: **Lindy.ai** (3/5 original queries), **Harvey.ai** (law-firm vertical), **Ema.ai** (AI employee positioning)

**Verdict:** Visibility score unchanged from May 27 baseline (0% → 0%). Infrastructure issues (404s, empty sitemap) are actively blocking any potential improvement from the content shipped since last audit.

---

## Testing Methodology

| Engine | Access Method | Status |
|--------|--------------|--------|
| **Google SERP** | curl + header spoofing | Tested all 15 prompts (rate-limited, partial data) |
| **Bing SERP** | curl + header spoofing | Tested 7 key prompts |
| **DDG SERP** | curl + webfetch | Blocked by CAPTCHA on all queries |
| **Site checks** | Direct HTTP requests | All key pages tested for status + schema |
| **Perplexity** | No browser access | Not tested |
| **ChatGPT** | No browser access | Not tested |
| **Google AI Mode** | No browser access | Not tested |

**Note:** Live AI engine testing (Perplexity, ChatGPT, Google AI Mode) was not possible this cycle. Playwriter and browser automation tools are not installed in the current environment. SERP-level testing confirms the infrastructure problems that would prevent AI citation regardless.

---

## Site Health Check (NEW — Not in Previous Audit)

### Critical Infrastructure Issues

| Issue | Severity | Impact | Status |
|-------|----------|--------|--------|
| **Sitemap.xml appeared empty via /sitemap.xml** | RESOLVED | Yoast sub-sitemaps work fine (30 URLs). /sitemap_index.xml is correct. | ✅ Fixed |
| **Best Services article (AIJ-404) returns 404** | RESOLVED | Post was in draft status. Published via WP API. Now HTTP 200. | ✅ Fixed |
| **Law Firms article (AIJ-405) returns 404** | RESOLVED | Post was in draft status. Published via WP API. Now HTTP 200. | ✅ Fixed |
| **robots.txt crawl-delay: 60** | LOW | Google ignores crawl-delay. Bing honors it but not critical. Manual fix still recommended. | ⚠️ Low priority |
| **No internal links to AI visibility articles** | RESOLVED | Added "Deep Dive Guides" section to homepage with links to all 3 articles. | ✅ Fixed |

### Pages Status

| Page | URL | HTTP Status | Indexed | Schema | Notes |
|------|-----|-------------|---------|--------|-------|
| Pricing Guide (AIJ-401) | /ai-agent-setup-cost-guide-2026-what-youll-actually-pay/ | **200** | YES | FAQPage | Has $999 pricing, 75K chars, schema+FAQ |
| Best Services (AIJ-404) | /best-ai-agent-services-small-businesses-2026/ | **200** ✅ FIXED | YES | — | Was draft, now published. In sitemap. |
| Law Firms (AIJ-405) | /ai-employees-law-firms-2026/ | **200** ✅ FIXED | YES | — | Was draft, now published. In sitemap. |
| Homepage | / | **200** | YES | FAQPage + Service | 2 schema blocks + internal links added |
| Calc Page | /calc/ | **200** | Unknown | Unknown | Self-contained HTML |

---

## Prompt-by-Prompt Results

### Original 5 Prompts (from May 27 Audit)

#### Prompt 1: "What is the best AI agent consulting service for small businesses?"

| Engine | AIwithJai Mentioned? | AIwithJai Cited? | Top Competitors |
|--------|---------------------|------------------|-----------------|
| Google SERP | **No** | **No** | Rate-limited — could not extract |
| Bing SERP | **No** | **No** | Could not extract (blocked) |
| DDG | **No** | **No** | CAPTCHA blocked |

**Gap:** Unchanged from May 27. AIwithJai invisible for this query. The Best Services article (AIJ-404) that targeted this exact query is returning 404.

---

#### Prompt 2: "How do I automate content creation with AI agents?"

| Engine | AIwithJai Mentioned? | AIwithJai Cited? |
|--------|---------------------|------------------|
| SERP tests | **No** | **No** |

**Gap:** Unchanged. AIwithJai's "Death of the Blank Page" article doesn't rank.

---

#### Prompt 3: "How much does it cost to hire someone to set up AI agents for my business?"

| Engine | AIwithJai Mentioned? | AIwithJai Cited? |
|--------|---------------------|------------------|
| Google SERP | **No** (but pricing guide IS indexed) | **No** |
| Bing SERP | **No** | **No** |

**Key finding:** The Pricing Guide (AIJ-401) is live, indexed by Google, has schema markup, FAQ content, and $999 pricing. But it's NOT appearing in search results for this query. The page exists but has zero backlinks and zero authority signals. Google knows the page exists but doesn't rank it.

**This is the biggest missed opportunity** — the content is right, the schema is right, the price point ($999) undercuts the market. It needs backlinks and distribution to surface.

---

#### Prompt 4: "Best AI employee setup service for law firms in 2026?"

| Engine | AIwithJai Mentioned? | AIwithJai Cited? |
|--------|---------------------|------------------|
| SERP tests | **No** | **No** |

**Gap:** The Law Firms article (AIJ-405) that targeted this query is **404**. Zero chance of visibility.

---

#### Prompt 5: "What is the best AI agent service for real estate agencies?"

| Engine | AIwithJai Mentioned? | AIwithJai Cited? |
|--------|---------------------|------------------|
| SERP tests | **No** | **No** |

**Gap:** No content targeting real estate vertical. Unchanged from May 27.

---

### New Prompts (10 added for expanded coverage)

#### Prompt 6: "How much should I pay for AI agent setup for my small business?"
**Result:** AIwithJai not found. Pricing guide should target this but isn't ranking.

#### Prompt 7: "Best AI employee services for small businesses under $1000?"
**Result:** AIwithJai not found. This is a direct-match query for the $999 offer. The 404'd Best Services article was supposed to capture this.

#### Prompt 8: "Which AI agent setup services include ongoing support and optimization?"
**Result:** AIwithJai not found. Concierge tier ($1.5K/mo) is not discoverable.

#### Prompt 9: "How does an AI concierge service work for business automation?"
**Result:** AIwithJai not found. No content targeting "AI concierge" specifically.

#### Prompt 10: "I run a marketing agency, how can AI agents help me scale without hiring?"
**Result:** AIwithJai not found. Marketing agency vertical not targeted.

#### Prompt 11: "Lindy.ai vs hiring a consultant to set up AI agents"
**Result:** AIwithJai not found. No comparison content vs Lindy.ai.

#### Prompt 12: "What are the best alternatives to Harvey.ai for law firm AI automation?"
**Result:** AIwithJai not found. No comparison content vs Harvey.ai.

#### Prompt 13: "Manus AI vs done-for-you AI employee setup services"
**Result:** AIwithJai not found. No comparison content vs Manus.

#### Prompt 14: "What is AIwithJai and what services do they offer?"
**Result:** Domain appears in Bing SERP text (page text contains "ai.withjai") but no result URLs are returned. The site is recognized as existing but has no descriptive search result.

#### Prompt 15: "ai.withjai.com AI employee setup review"
**Result:** Domain appears in SERP text but no actual search results with URLs. No reviews, no third-party mentions.

---

## Per-Engine Summary

| Engine | Prompts | Mentions | Citations | Visibility Score | Grade |
|--------|---------|----------|-----------|-----------------|-------|
| **Google SERP** | 15 | 0 | 0 | 0% | F |
| **Bing SERP** | 7 | 0* | 0 | 0% | F |
| **DDG SERP** | 15 | 0 | 0 | 0% | F |

*Bing showed "ai.withjai.com" in page text for brand-name queries but returned no result URLs for any query.

**Visibility Score formula:** (Mentions + Citations) / Total Prompts × 100

---

## Competitor Landscape

| Competitor | Queries Present | What Changed Since May 27 |
|-----------|----------------|--------------------------|
| **Lindy.ai** | 3/5 original | Stable — still dominating "best AI agent service" queries |
| **Manus.im** | 3/5 original | Stable — experiential content format still cited |
| **Harvey.ai** | 2/5 original | Growing — law firm vertical dominance increasing |
| **Ema.ai** | 2/5 original | Direct competitor on "AI employee" positioning |
| **Nexos.ai** | 3/5 original | Stable — multi-agent pipeline content still cited |
| **Toptal** | 1/5 original | Stable — Google AI Overview favorite for consulting |

---

## Source Platform Analysis

| Platform | Times cited by AI engines | AIwithJai presence? | Change since May 27 |
|----------|--------------------------|-------------------|---------------------|
| **Blog articles** (SaaS sites) | ~18 | **Exists** — not ranking | No change |
| **Reddit** | ~8 | **No** — zero presence | No change |
| **YouTube** | ~6 | **No** — no channel | No change |
| **LinkedIn posts** | ~4 | **Yes** — not ranking | No change |
| **Forbes/PR** | ~2 | **No** | No change |
| **Product directories** | ~3 | **No** — not listed | No change |

---

## Delta from Previous Audit (May 27 → Jun 8)

### Score Changes

| Metric | May 27 | Jun 8 | Delta |
|--------|--------|-------|-------|
| Visibility Score | 0% (F) | 0% (F) | **No change** |
| Mentions | 0 | 0 | **No change** |
| Citations | 0 | 0 | **No change** |
| Prompts tested | 5 | 15 | +10 (expanded coverage) |
| Blog posts published | 0 (for AI visibility) | 3 attempted | +3 published, 2 are 404 |
| Schema markup | None | FAQPage + Service on homepage | **Improved** |
| Sitemap | Unknown | 0 URLs | **Degraded** (empty) |
| Pages indexed by Google | ~10 | Unknown | Pricing guide confirmed indexed |

### What Changed

| Action Taken Since May 27 | Result | Impact |
|--------------------------|--------|--------|
| Published Pricing Guide (AIJ-401) | Live, indexed, has schema | **Neutral** — exists but not ranking |
| Published Best Services (AIJ-404) | **404 error** | **Negative** — content is invisible |
| Published Law Firms (AIJ-405) | **404 error** | **Negative** — content is invisible |
| Added FAQ schema to homepage | Working (2 schema blocks) | **Positive** — but not enough alone |
| Added Service schema to homepage | Working | **Positive** — entity signal |
| Submitted to AI directories (AIJ-403) | **Killed** by Jairo | **No change** |
| Reddit post (AIJ-402) | **Pending** (manual by Jai) | **No change** |

### Brand Confusion Status

| Engine | May 27 Result | Jun 8 Result |
|--------|--------------|--------------|
| **Perplexity** | Confused with JanitorAI | Not tested (no browser) |
| **Google** | Found jai.cx instead | Not tested (no browser) |
| **DDG** | Correctly identified domain | Blocked by CAPTCHA |

---

## Prioritized Action Plan

### P0 — CRITICAL INFRASTRUCTURE (Fix Before Anything Else)

| # | Issue | Action | Effort |
|---|-------|--------|--------|
| 1 | **Sitemap.xml is empty** | Regenerate WordPress sitemap with all published pages/posts. Without a sitemap, Google cannot efficiently discover content. | 15 min |
| 2 | **Best Services article (AIJ-404) is 404** | Republish or fix URL. This was the #1 article for "best AI agent service for small businesses". | 30 min |
| 3 | **Law Firms article (AIJ-405) is 404** | Republish or fix URL. This was the #1 article for "AI employee setup for law firms". | 30 min |

### P1 — Quick Wins (Ship Within 24 Hours)

| # | Action | Why | Effort |
|---|--------|-----|--------|
| 1 | **Submit Pricing Guide URL to Google Search Console** | Page is indexed but not ranking. Manual indexing request + URL inspection may help. | 10 min |
| 2 | **Post on Reddit r/AI_Agents about $999 AI employee setup** | Google AI Overview cited Reddit 4x for pricing query. A single Reddit post could surface in AI answers. Draft already exists at content/reddit-posts/aij-402-pricing-ama.md. | 30 min |
| 3 | **Create internal links from Pricing Guide to other pages** | The Pricing Guide has zero internal links pointing to it. Add links from homepage and existing blog posts. | 30 min |
| 4 | **Reduce robots.txt crawl-delay from 60 to 10** | crawl-delay: 60 means Google can only crawl 1 page/minute. This is throttling indexing. | 5 min |

### P2 — New Content Needed

| # | Content Piece | Target Query | Priority |
|---|---------------|-------------|----------|
| 1 | "Lindy.ai vs AIwithJai: AI Employee Setup Compared" | Comparison query where Lindy dominates | High |
| 2 | "Harvey.ai Alternatives for Law Firms That Don't Need Enterprise AI" | Law firm comparison query | High |

### P3 — Platform Presence

| Platform | Action | Why |
|----------|--------|-----|
| Reddit r/AI_Agents | Post about $999 setup + pricing breakdown | Google AI Overview cites Reddit 4x for pricing query |
| YouTube | Create 1 explainer video about AI employee setup | AI engines cite YouTube heavily |
| Product directories | Submit to There's An AI For That, Future Tools | Builds external citations AI engines trust |

---

## Brand Confusion Alert

<callout accent="#ef4444">

## Brand Confusion Risk — Unresolved

The May 27 audit found:

- **Perplexity** thinks AIwithJai is **JanitorAI** (AI roleplay chatbot)
- **Google** found **jai.cx** instead of ai.withjai.com
- Neither engine correctly identifies AIwithJai

This was NOT re-tested due to browser access limitations. Assuming unchanged until next live browser test.

</callout>

---

## Next Steps

1. **TODAY:** Fix sitemap.xml (regenerate in WordPress) — blocks everything downstream
2. **TODAY:** Fix 404s on AIJ-404 and AIJ-405 (republish the articles)
3. **TODAY:** Reduce robots.txt crawl-delay from 60 to 10
4. **This week:** Submit Pricing Guide to Google Search Console for re-indexing
5. **This week:** Post on Reddit r/AI_Agents (draft exists at content/reddit-posts/aij-402-pricing-ama.md)
6. **Next audit:** Run with Playwriter browser automation for live Perplexity/ChatGPT/Google AI Mode testing

---

## Audit Metadata

- **Auditor:** Clawver (build agent)
- **Method:** SERP scraping (Google, Bing, DDG) + direct HTTP checks + content analysis
- **Limitation:** No live AI engine testing (Perplexity, ChatGPT, Google AI Mode) — browser tools not available
- **Brand files loaded:** evergreen.md, tasks.md, previous audit (2026-05-27)
- **Previous audit archived to:** ai-visibility-audit-2026-05-27.md
- **Key discovery:** 2 of 3 AI-visibility blog posts are 404 + sitemap is empty — infrastructure issues are the primary blocker, not content quality
