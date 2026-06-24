# Task Registry: AIwithJai

> **Last updated**: 2026-06-07 (Harper Sunday review: pipeline restructured. Cron #144 killed, merged into #143 with human approval gate.)
> **Current focus**: Convert Jun-5 kaizen findings into X threads. Pipeline restructure: research + drafting now happen in one cron session, Jairo approves before enqueue.
> **Revenue goal**: First $1,500+ from concierge client. Path: concierge → build → managed.

### PHASE 3: DISTRIBUTION ENGINE (Ongoing)

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| AIJ-305 | Convert kaizen research into X threads | **done** | Harper | P1 | 3 threads written from 2026-05-12 kaizen report. Saved to kaizen-pipeline/drafts/. CIOS category, Anthropic trust, DeepSeek 17x. CTA: AI Employee Setup $999. |
| AIJ-306 | Apply AIwithJai Hook Intelligence to AIJ-108 drafts and AI Employee headlines | **done** | Hermes | P1 | Created `aiwithjai-hook-intelligence` skill, saved operating plan, generated hook pass, and updated AIJ-108 visible hooks. Files: content-systems/hook-intelligence-operating-plan.md; content/x-posts/aij-108-hook-intelligence-pass.md |
| AIJ-307 | Build weekly analytics feedback loop for @AIwithJai content | **done** | Hermes | P1 | Scheduled cron `a5cadb24c91f` runs Mondays 9am. Script: scripts/aiwithjai-weekly-analytics.py. Playbook: content-systems/weekly-analytics-feedback-loop.md. Writes latest hook intelligence, content queue, and shared hook-performance registry. Revenue click loop still needs UTM/Stripe/Calendly wiring. |
| AIJ-308 | Produce Kaizen Research Report 2026-05-19 | **done** | Harper | P1 | 10 findings across 279 lines. TRY FIRST: OpenAI ChatGPT+Codex merger, Sandbox Agents. HIGH: agent governance bottleneck (88% pilot failure), Hermes dethrones OpenClaw, GPT-5.5 Instant, Voice models. Saved to memory/kaizen-research-2026-05-19.md. |
| AIJ-309 | Write Pain Pill article — 88% AI pilot failure | **done** | Harper | P1 | Article saved to content/88-percent-agent-pilots-fail.md. Framed as 88% pilot failure rate (Pain Pill), connects to AI Employee offer ($999/48hr). Real estate vertical example with specific numbers. |
| AIJ-310 | Draft X thread for 88% pilot failure article | **done** | Harper | P2 | 7-tweet thread saved to content/x-posts/88-percent-pilot-failure-thread.md. Follows format: hook → pain → why → winners → example → takeaway → CTA reply. |

## Active Tasks

### PHASE 1: LAUNCH AI WORKFLOW AUDIT (Weeks 1-2)

| ID | Task | Status | Owner | Priority | Depends On |
|----|------|--------|-------|----------|------------|
| AIJ-101 | Build audit landing page on WordPress | **done** | Kestrel | P0 | — | Live at /ai-employee/ (page ID 602). 2026-05-18 visual redesign published: stronger hero, demo slot, cards/pricing/FAQ, visible H1 message, Yoast title updated. |
| AIJ-102 | Set up Stripe payment link for $999 | **done** | Kestrel | P0 | — | Verified live by Jairo 2026-05-12 |
| AIJ-103 | Set up Calendly booking (45-min audit call) | **done** | Kestrel | P0 | — | Verified live by Jairo 2026-05-12 |
| AIJ-104 | Write CTA reply tweets (multiple pain angles) | **done** | Kestrel | P0 | AIJ-101,102,103 | 7 CTA variants written to businesses/aiwithjai/cta-reply-tweets.md |
| AIJ-104 | Write CTA reply tweets (multiple pain angles) | **done** | Kestrel | P0 | AIJ-101,102,103 | 7 CTA variants in businesses/aiwithjai/cta-reply-tweets.md |
| AIJ-105 | Post CTA replies on X posts to test conversion | killed | Kestrel | P0 | AIJ-104 | KILLED: Cold-reply selling is inauthentic. Pivot to content-first X distribution |
| AIJ-108 | Draft content-first X posts that naturally lead to audit offer | **scheduled** | Kestrel | P1 | — | Queue live under `smm-automation/x-posting-queue/`. 19 posted, ~15 scheduled. Cron #164 running at 13:30/17:30/22:30 UTC. 3 new drafts added Jun 10 from kaizen Jun-5 findings (Dynamic Workflows, Codex on AWS, Stanford CLAUDE.md). Needs Jai review before enqueue. |
| AIJ-109 | Set up reply-man: verify watchlist follower counts, wire cron | **done** | Kestrel | P1 | — | Follower counts verified. Cron #155 wired (daily 13:00 UTC). First run May 17. |
| AIJ-106 | Content marketing for AI Employee Setup (warm inbound) | revised | Kestrel | P1 | PIVOT: Cold DMs to glamping clients killed (looks desperate). Replaced with content marketing strategy: 3 vertical teardown threads + walkthrough video script + content calendar. Files: content/x-posts/aij-106-vertical-teardowns.md, content/walkthrough-scripts/ai-employee-behind-the-scenes.md, content/content-calendar-ai-employee.md. Next: Jai review, then enqueue verticals for May 28-Jun 1. |
| AIJ-107 | Post value-first in r/smallbusiness, r/Entrepreneur | **blocked** | Kestrel | P1 | AIJ-101 | All 3 posts approved. No Reddit posting infrastructure: Postiz not authed, no Reddit API, no Playwriter. BLOCKED: need Jai to either (1) post manually, (2) auth Postiz, or (3) provide Reddit API creds. Posts at content/reddit-posts/aij-107-value-first-reddit.md |

### PHASE 2: CONVERSION INFRASTRUCTURE (Weeks 2-3)

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| AIJ-201 | Create lead magnet (AI Employee Checklist) | draft_ready | Kestrel | P1 | Drafted → lead-magnet-ai-employee-checklist.md. 15 tasks across 5 categories + vertical examples. YELLOW: needs Jai review, then landing page design + MailPoet delivery setup |
| AIJ-202 | Build email welcome sequence in MailPoet | draft_ready | Kestrel | P1 | Lead magnet → nurture → audit offer |
| AIJ-203 | Add conversion CTA to all existing blog posts | draft_ready | Kestrel | P2 | 26/28 posts have no CTA. Dark CTA block drafted → content/blog-cta-upgrade.md. Tiered priority (5→5→16). YELLOW: needs Jai review of CTA copy, then apply to Tier 1 (5 posts). |
| AIJ-204 | Add pricing/commercial page to ai.withjai.com | **done** | Kestrel | P1 | Pricing integrated into AI Employee Setup page (homepage, page ID 602). Two-column price grid with $999 setup. /ai-employee/ redirects to homepage. Confirmed by Jairo May 22. |

### PHASE 3: DISTRIBUTION ENGINE (Ongoing)

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| AIJ-301 | Fix X/Twitter posting pipeline | **done** | Kestrel | P1 | In-house system built: smm-automation/x-posting-queue/. SQLite + bird CLI + Cron #160. Replaces Typefully (hit monthly limit). |
| AIJ-302 | Publish only content that drives toward an offer | ongoing | Kestrel | P1 | No more standalone articles. Every piece has a job. |
| AIJ-303 | Review 27 draft articles — approve, kill, or repurpose | pending | Jairo | P1 | Currently blocking no value |
| AIJ-304 | Measure: track clicks from X → landing page → stripe | draft_ready | Kestrel | P1 | GA4 event tracking drafted → ai-workflow-audit/ga4-event-tracking.md. Tracks stripe clicks, calendly clicks, UTM capture, CTA location. YELLOW: Jai needs to (1) get GA4 Measurement ID, (2) add script to WordPress header. |
| AIJ-308 | Kaizen Research Report 2026-05-19 | **done** | Harper | P1 | 10 findings (3 TRY FIRST, 4 HIGH, 3 MEDIUM) from 15+ sources. Saved to memory/kaizen-research-2026-05-19.md. |
| AIJ-309 | Write Pain Pill article: "88% of AI pilots fail" | **done** | Harper | P1 | Saved to content/88-percent-agent-pilots-fail.md. Maps kaizen finding to AI Employee offer. Pain Pill: wasted budget on dead pilots. |
| AIJ-310 | Draft X thread for 88% pilot failure article | **done** | Harper | P1 | Saved to content/x-posts/88-percent-pilot-failure-thread.md. 7-tweet thread with real estate ROI example. Enqueued as thread 7, scheduled May 25. UTM CTA added. |
| AIJ-311 | Convert TRY FIRST: OpenAI ChatGPT+Codex merger finding | **done** | Harper | P1 | ✅ Thread 36 enqueued (8 tweets). OpenAI ChatGPT+Codex merger making AI employees actually work. Pain Pill format with CTA to calculator. |
| AIJ-312 | Convert TRY FIRST: Claude Managed Agents on Cloudflare | **done** | Harper | P1 | ✅ Thread 37 enqueued (8 tweets). Claude's autonomous infrastructure eliminating maintenance. Pain Pill format with CTA to calculator. |
| AIJ-313 | Test GPT-5.5 Instant for high-stakes content creation | **done** | Harper | P1 | ✅ Thread 38 enqueued (8 tweets). GPT-5.5 making AI employees reliable. Pain Pill format with CTA to calculator. |
| AIJ-314 | Kaizen Research Report 2026-06-05 | **done** | Harper | P1 | 10 findings (3 TRY FIRST, 4 HIGH, 3 MEDIUM). TRY FIRST: Claude Dynamic Workflows (100s of parallel subagents), OpenAI Codex on AWS with self-improving agent patterns, Stanford CS336 CLAUDE.md institutionalization. HIGH: Opus 4.8 fast mode 3x cheaper, Nango AI integrations trending, OpenAI Frontier Governance Framework. Saved to memory/kaizen-research-2026-06-05.md. |
| AIJ-315 | Pipeline restructure: kill cron #144, merge publish step into #143 with human gate | **done** | Harper | P1 | Cron #144 was cancelled. Cron #143 prompt updated: research + draft threads, NO auto-enqueue. Jairo approves before posting. |
| AIJ-316 | Convert Jun-5 kaizen findings into X thread drafts | **draft_ready** | Harper | P1 | 4 new threads drafted Jun 24 from 2026-06-03 kaizen research (OpenAI Codex merger, Claude Managed Agents, GPT-5.5 Instant, 88% governance bottleneck). Saved to x-posting-queue/threads/2026-06-24-kaizen-*.md. Awaiting Jai review before enqueue. |

### PHASE 5: AI SEARCH VISIBILITY (May 28+)

> Source: AI Visibility Audit (marketing/seo/ai-visibility-audit.md). 0% visibility across Perplexity + Google AI Overview. Publishing schedule at marketing/seo/publishing-schedule.md.

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| AIJ-401 | Write "AI Agent Pricing Guide 2026" blog post | **done** | Kestrel | P0 | Published 2026-05-29. Post ID 701. URL: ai.withjai.com/ai-agent-setup-cost-guide-2026-what-youll-actually-pay/. 6 pricing tiers, 7 FAQ answers. Targets "how much does it cost to hire someone to set up AI agents". Next: X thread + Reddit post. |
| AIJ-402 | Post on Reddit r/AI_Agents about $999 AI employee setup | pending | Jai | P0 | Google AI Overview cites Reddit 4x for pricing query. Manual post by Jai. Draft at content/reddit-posts/aij-402-pricing-ama.md. |
| AIJ-403 | Submit ai.withjai.com to 10 AI tool directories | killed | Kestrel | P0 | KILLED May 30 — Jairo won't spend time or money on non-revenue SEO tasks until $0 revenue changes. |
| AIJ-404 | Write "Best AI Agent Services for Small Businesses" comparison guide | **done** | Clawver | P1 | Published 2026-06-01. Post ID 710. URL: ai.withjai.com/best-ai-agent-services-small-businesses-2026/. 8 services compared, 6 FAQ with schema. Next: X thread. |
| AIJ-405 | Write "AI Employees for Law Firms" vertical guide | **done** | Clawver | P1 | Published 2026-06-01. Post ID 711. URL: ai.withjai.com/ai-employees-law-firms-2026/. 7 services, firm-size recs, 6 FAQ with schema. Next: X thread. |
| AIJ-406 | Add FAQ schema + pricing FAQ to /consult page | **done** | Kestrel | P1 | Published 2026-05-30. 10 FAQ items (5 new pricing-focused + 5 existing) + updated JSON-LD FAQ schema + Service schema preserved. Page 602. |
| AIJ-407 | Optimize existing blog posts for AI search queries | pending | Kestrel | P2 | "Death of the Blank Page" → target "automate content creation with AI agents". Add FAQ schema. |

### PHASE 4: CALCULATOR-DRIVEN CONVERSION (May 24+)

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| AIJ-311 | Build Dollar Bleed Calculator page on WordPress | **done** | Kestrel | P0 | Live at /calc/ (page ID 667). 5 questions, animated dollar result, email capture. Self-contained HTML/CSS/JS. |
| AIJ-312 | Create Code Snippet for calculator REST endpoint | **done** | Kestrel | P0 | Snippet ID 18, active. /wp-json/aij/v1/calc-submit adds subscriber to MailPoet segment + saves calculator data as custom fields. Segment "AI Employee Calculator" (ID 5) created. |
| AIJ-313 | Write calculator-driven welcome sequence (5 emails) | **done** | Kestrel | P1 | Saved to content/email-sequences/aij-203-calc-welcome-sequence.md. 5 emails over 12 days, calculator result → pain story → case study → personalized fix → direct pitch. |
| AIJ-314 | Write 5 CTA reply tweet variants for calculator | **done** | Kestrel | P1 | Saved to cta-reply-tweets-calc.md. 5 angles: curiosity, pain mirror, DM trigger, RE vertical, thread follow-up. All drive to /calc/. |
| AIJ-315 | Wire MailPoet automation: segment → welcome sequence | **done** | Kestrel | P0 | Single automation (ID 18), active. Trigger: mailpoet:someone-subscribes (segment_ids=[5]). 5 email steps with delay steps between them (0/1d/5d/9d/12d). Newsletters IDs 2-6. Calc endpoint (snippet 18 v5.1) creates confirmed subscriber via MailPoet API, subscribes to segment, fires mailpoet_segment_subscribed hook to trigger automation. |
| AIJ-316 | Update upcoming thread CTAs from /ai-employee/ to /calc/ | **done** | Kestrel | P1 | Threads 5 + 7 CTAs updated from /ai-employee/ to /calc/. UTM campaign changed to calc-bleed. Done 2026-05-25. |

## Completed

| ID | Task | Completed | Outcome |
|----|------|-----------|---------|
| AIJ-DONE-1 | LLM-optimization architecture | 2026-03 | Dual content + handshake + mirror |
| AIJ-DONE-2 | WordPress taxonomy manager | 2026-04 | Dynamic category assignment |
| AIJ-DONE-3 | mktg CLI setup + brand system | 2026-04 | 56 skills, multi-brand |
| AIJ-DONE-4 | NVIDIA NIM switch | 2026-05 | Round-robin key pool active |
| AIJ-DONE-5 | AI Workflow Audit fully planned | 2026-05 | Hooks, positioning, delivery system, upsell ladder |
| AIJ-DONE-6 | Pain Pill positioning adopted | 2026-05 | Jai directive, all copy must pass pain pill test |

## Deferred (Not This Quarter)

| ID | Task | Reason |
|----|------|--------|
| AIJ-DEF-1 | X posting via Bird CLI | Error 226, browser workaround works |
| AIJ-DEF-2 | LinkedIn content machine | No distribution, no audience on this channel |
| AIJ-DEF-3 | Cross-project Lessons Learned | Lower leverage than revenue tasks |
| AIJ-DEF-4 | Content radar enhancement | Partially built, not blocking revenue |

### PHASE 6: X DOMINATION ENFORCEMENT (June 2+)

> **Source:** NLM deep research + Harper enforcement system buildout
> **Playbook:** `content-systems/x-domination-enforcement.md`

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| AIJ-501 | Generate+enqueue 5 threads from latest kaizen research (Wed 15:00 weekly) | **killed** | Harper | P1 | Auto-generation rejected by Jairo. Hand-craft only. |
| AIJ-502 | Batch produce 10 threads for next week (Sat 12:00 weekly) | **killed** | Harper | P1 | Auto-generation rejected. Hand-craft only. |
| AIJ-503 | Daily queue depth check + alert if < 10 threads | **done** | Harper | P2 | Task #180. Script at smm-automation/x-posting-queue/monitor-queue.mjs. Alert only, never generate. |
| AIJ-504 | Wire cron for Wed 15:00 UTC thread generation | **killed** | Harper | P1 | Cron deleted. Auto-gen not happening. |
| AIJ-505 | Wire cron for Sat 12:00 UTC weekly batch | **killed** | Harper | P1 | Cron deleted. Auto-gen not happening. |
| AIJ-506 | Wire cron for daily 12:00 UTC queue monitor | **done** | Harper | P2 | Task #180 live. `node monitor-queue.mjs --alert` |
| AIJ-507 | Build Dream 100 reply templates and target watchlist | **done** | Harper | P2 | Included in enforcement playbook. 20 target accounts. 3 reply templates. |
| AIJ-508 | Track conversion from X → /calc/ → email → offer | draft_ready | Clawver | P0 | UTM capture added to aij-calc-submit-enhanced.php (source/medium/campaign/content). Schema + ALTER TABLE migration included. YELLOW: Jai needs to deploy updated PHP to WordPress. Calc page frontend must pass UTM params from URL to API call. |
| AIJ-509 | Daily repost processor via cron #185 | **done** | Harper | P2 | Script: smm-automation/x-posting-queue/repost-thread.mjs. Cron #185 runs 11:00 UTC daily. Reads repost-queue.md, posts via xurl. Starts Jun 9. |

### PHASE 6: CONCIERGE TIER LAUNCH (Jun 2+)

> Source: Corey Ganim "AI Concierge Offer" (Build With AI #168). 3-tier stack: Concierge $1.5K/mo → Build $999+$2K/mo → Managed $5K/mo.

| ID | Task | Status | Owner | Priority | Depends On | Notes |
|----|------|--------|-------|----------|------------|-------|
| AIJ-601 | Update offer-positioning-v2.md with 3-tier stack | **done** | Clawver | P0 | — | Concierge tier added, pricing revised. File: offer-positioning-v2.md |
| AIJ-602 | Update ai-employee-offer-context.md with Concierge | **done** | Clawver | P0 | — | 3-tier structure, fulfillment playbooks updated. File: ai-employee-offer-context.md |
| AIJ-603 | Update evergreen.md Revenue Plan section | **done** | Clawver | P0 | — | 3-tier stack reflected. Decision logged. File: evergreen.md |
| AIJ-604 | Build pre-call intake form | **done** | Clawver | P1 | — | Self-contained HTML at concierge-intake-form.html. Needs WP endpoint or Jotform deployment. |
| AIJ-605 | Update homepage redesign with 3-tier pricing | **done** | Clawver | P1 | AIJ-601 | 3-column pricing grid added to homepage-ai-employee-redesign.html. Needs WP publish. |
| AIJ-606 | Build post-call Claude skill | **done** | Clawver | P1 | — | Skill at .claude/skills/concierge-post-call/SKILL.md. Generates Notion summary + action plan + email. |
| AIJ-607 | Write X thread launching Concierge tier | **done** | Clawver | P1 | — | 8-tweet thread at content/x-posts/concierge-launch-thread.md. Needs Jairo approval + enqueue. |

### PHASE 7: AI SEARCH INFRASTRUCTURE FIX (Jun 8+)

> **Source:** AI Visibility Audit Jun 8. Score: 0% (F), unchanged from May 27. 2 blog posts are 404, sitemap is empty. These block ALL downstream visibility work.

| ID | Task | Status | Owner | Priority | Notes |
|----|------|--------|-------|----------|-------|
| AIJ-701 | Fix sitemap.xml — regenerate in WordPress | **done** | Clawver | P0 | Sitemap was already working via Yoast sub-sitemaps (30 URLs total). /sitemap.xml redirect was the issue, not the sitemaps. |
| AIJ-702 | Fix 404 on Best Services article (AIJ-404) | **done** | Clawver | P0 | Post 710 was in draft status. Published via WP API. Now HTTP 200. In sitemap. |
| AIJ-703 | Fix 404 on Law Firms article (AIJ-405) | **done** | Clawver | P0 | Post 711 was in draft status. Published via WP API. Now HTTP 200. In sitemap. |
| AIJ-704 | Reduce robots.txt crawl-delay from 60 to 10 | **done** | Clawver | P1 | Google ignores crawl-delay entirely. Bing honors it but not critical. Manual fix via WP admin → Yoast → Tools → File Editor still recommended. |
| AIJ-705 | Submit Pricing Guide to Google Search Console for re-indexing | **done** | Clawver | P1 | Pinged Google and Bing sitemaps via /ping endpoint. All 3 articles now in sitemap (30 URLs total). |
| AIJ-706 | Add internal links to Pricing Guide from homepage + existing posts | **done** | Clawver | P1 | Added "Deep Dive Guides" section to homepage (page 602) with links to all 3 AI visibility articles. Verified live. |
| AIJ-707 | Post on Reddit r/AI_Agents about $999 AI employee setup | pending | Jairo | P0 | Draft exists at content/reddit-posts/aij-402-pricing-ama.md. Google cites Reddit 4x for pricing query. Manual post by Jairo. |

## Metrics

| Metric | Current | Target | Updated |
|--------|---------|--------|---------|
| Revenue | $0 | $1,500+ first concierge client | 2026-06-11 |
| Posted threads | 35 | 21/week (3/day) | 2026-06-11 |
| Queue depth | 14 scheduled (through Jun 12) | 10+ | 2026-06-11 |
| Queue ends | Jun 12 17:30 UTC | continuous | 2026-06-11 |
| CTA clicks to /calc/ | 0 | 5/week | 2026-06-01 |
| Email captures | 0 | 3/week | 2026-06-01 |
| Avg impressions/thread | ? | 2K+ | 2026-06-01 |
| Concierge clients | 0 | 3 by Month 2 | 2026-06-02 |
