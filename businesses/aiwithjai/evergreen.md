# Evergreen Document: AIwithJai

> **Last updated**: 2026-05-25
> **Updated by**: Clawver (queue-system + tracking-protocol repair)
> **Project status**: pivot — distribution-first, stop content-to-nowhere

---

## What Is This Business?

**AIwithJai** — Jairo's personal brand / media business. Content on blog (ai.withjai.com), X (@AIwithJai), LinkedIn, and Medium. Offers center on AI employees / workflow automation for real business pain, not generic content output.

**Core insight from May 10 review:** Content without distribution is invisible. 27 drafts published, $0 revenue, 12 days. The blog is not a business. The offer is the business.

---

## Current State

### What's Working
- [x] WordPress publishing pipeline (wp-publish.js) with batch + single modes
- [x] Dual content strategy: Human-first (narrative) + AEO/LLM-optimized (question-based H2s)
- [x] mktg CLI v0.5.6 (56 skills, brand memory, /cmo orchestrator)
- [x] Pain Pill positioning framework adopted (Jai directive May 9)
- [x] AI Workflow Audit offer fully designed ($999 → $25K/yr ladder) — ZERO execution
- [x] 27 articles drafted, awaiting Jai review in wp-admin

### Real Revenue Blockers (identified May 10)
- **NO DISTRIBUTION** — Blog has zero traffic. Content published to nobody.
- **NO OFFER LAUNCHED** — AI Workflow Audit fully planned (hooks, positioning, delivery system, upsell ladder), zero execution. No landing page, no X thread, no first client.
- **NO CONVERSION PATH** — Blog has no commercial surface area. No pricing page, no "buy" button, no want to buy.
- **X/Twitter only channel with audience** — No conversion path from X → offer. No lead magnet, no welcome sequence, no nurture.
- **Zero-Key v2 is the only revenue signal** — Separate audience (accounting firms), not driving AIwithJai revenue.
- **Effort spread across 3+ projects** — aiwithjai content + zero-key + nomadixgear competing for bandwidth.

### What's Not Started (and deprioritized)
- [ ] ~~LinkedIn content machine~~ — Deferred. No distribution, no audience.
- [ ] ~~Cross-project Lessons Learned~~ — Deferred, lower leverage.

---

## Revenue Plan (Jun 2 Update — 3-Tier Concierge Stack)

**Source:** Podcast analysis (Greg Isenberg + Nick/Orgo) + Corey Ganim "AI Concierge Offer" (Build With AI #168)
**Full positioning doc:** `/Users/clawdbot/clawd/businesses/aiwithjai/offer-positioning-v2.md`

### Offer Stack (3 Tiers)

**Tier 1: AI Concierge — $1,500/month (advisory)**
- 2x 45-min strategy calls/month (done-with-you)
- Async WhatsApp/Discord access (12-hr SLA)
- Notion workspace + AOA framework (Audit → Optimize → Automate)
- Pre-call intake form + post-call Claude skill auto-generates notes
- NO agent building — advisory only. Upsells to Tier 2.
- Revenue math: 5 clients × $1,500 = $7,500 MRR at ~10 hrs/mo
- Raise to $2,000/mo after first 3 clients validated

**Tier 2: AI Employee Setup + Support — $999 one-time + $2,000/month**
- Custom AI employee, live in 48hrs, 14 days support
- Monthly retainer: optimization, async support, skill additions

**Tier 3: Managed AI Department — $5,000/month (retainer)**
- Unlimited employees, 24/7 monitoring, weekly improvements
- Premium vertical option: $10,000/month for law/RE/manufacturing

**Key rule:** Never say "audit", "agent", "tokens", "credits", "time saved". Say "employee", "live", "working", "unlimited", "revenue"

### Target Verticals
- Primary: Law firms, real estate agencies, marketing agencies, insurance, wholesale
- Avoid: Healthcare, finance
- Strategy: Try 2-3, converge on the one where market pulls hardest, then sub-niche

### Offer #2: Zero-Key v2 (ongoing validation)
Continue Reddit outreach. Daily cron #134 checks replies and sends remaining DMs.

### Distribution: X/Twitter first, everything else second
- Every X thread ends with link to conversion page (not generic "check my blog")
- Content pillars: "I manage 3 businesses with AI agents", vertical teardowns, behind-the-scenes, outcome-focused threads
- Lead magnet: "AI Employee Checklist — 15 tasks your AI employee handles this week"
- Plug link in reply tweet, NEVER first tweet

---

## Connected Systems

| Decision | Rationale | Date |
|----------|-----------|------|
| Dual content: Human + AEO | Capture human readers AND LLM citations | 2026-03 |
| Handshake Protocol cross-links | Explicit routing for bots via llms.txt | 2026-03 |
| Markdown Mirror in AEO articles | Zero-loss LLM parsing | 2026-03 |
| Never put plug link in first tweet | X link demotion -- put in reply | ongoing |
| Never push raw markdown to WordPress | Convert to HTML first | ongoing |
| Publish order: Narrative first, get URL, then AEO | AEO needs narrative URL for handshake | 2026-04 |
| Dynamic category assignment | Maps keyword intent to categories | 2026-04 |
| Feed-digging over static keywords for X trends | Static lists go stale fast | 2026-03 |
| Article titles are highest leverage | Bad title = wasted content, generate variants | ongoing |
| Revenue pivot: Distribution-first, stop content-to-nowhere | 27 drafts, $0 revenue. AI Workflow Audit must launch. | 2026-05-10 |
| Blog is capture, not source | Blog does not generate traffic. X/Twitter drives attention. Blog captures it. | 2026-05-10 |
| Offer repositioned: AI Employee not AI Audit | Podcast research validated "employee" > "audit". $999 setup → $5K/mo retainer. Never say tokens/credits/time saved. | 2026-05-12 |
| Vertical-first content, not generic AI | Law firms, real estate, marketing agencies. Sub-niche to win. | 2026-05-12 |
| 48-hour delivery promise | Fast operationalization matters, but headline language should stay on "Your first AI employee starts Monday" rather than "by Thursday." | 2026-05-12 |
| 3-tier concierge stack added | Added Tier 1 advisory ($1.5K/mo), revised Tier 2 to $999+$2K/mo, kept Tier 3 at $5K/mo. Source: Corey Ganim AI Concierge model. Fastest path to first dollar. | 2026-06-02 |

### Social Posting System

**Canonical documentation:** `businesses/aiwithjai/smm-automation/evergreen.md`

All posting queues (X, LinkedIn, Medium), scripts, databases, cron tasks, and hard rules are documented there. Read that file before touching any social pipeline.

### Lead Boundary

- Do **not** import Enchantents/glamping leads into AIwithJai outreach or content-ops systems by default.
- Only bridge a lead from glamping into AIwithJai if they are clearly not a tent buyer anymore, or if there is a verified high-value AI pain point worth solving.
- Separate ICPs stay separate unless the business case is explicit.

### Hard Rules
- DO run content through humanizer + hook-generator before publishing
- DO include SEO keyword in title
- DO put X plug links in reply tweet, never first
- DO read `smm-automation/evergreen.md` for all social posting rules and queue state
- DON'T use em dashes in tweets
- DON'T auto-split tweet threads
- DON'T extract titles from NLM headings
- DON'T log WordPress credentials
- DON'T push raw markdown to WordPress content field
- DO use Pain Pill positioning for all offers and landing pages (not vitamins)
  - Pain pill: stops active bleeding, quantifies cost of inaction NOW ("bleeding $4K/month")
  - Vitamin: sells future benefit, low urgency ("save time with AI")
  - Test: if the headline could wait until tomorrow, it's a vitamin. Rewrite.
  - Hero must make them feel the wound BEFORE offering the solution

---

## Connected Systems

| System | Purpose | Status |
|--------|---------|--------|
| WordPress (ai.withjai.com) | Blog publishing | Working |
| Social Posting System (X, LinkedIn, Medium) | All social queues + automation | See `smm-automation/evergreen.md` |
| NotebookLM | Content generation + research | Working |
| mktg CLI | Marketing toolkit + brand memory | Working |
| NVIDIA NIM (z-ai/glm-5.1) | Default AI provider | Working (round-robin keys) |
| Z.AI | Former AI provider | Out of credits -- DO NOT USE |

---

## File Locations

| What | Path |
|------|------|
| Brand assets | /Users/Shared/clawd/newsletter/brands/ai.withjai/content/00-assets/ |
| Publishing scripts | /Users/Shared/clawd/newsletter/scripts/content/wp-publish.js |
| Content gatekeeper | /Users/clawdbot/clawd/scripts/content-gatekeeper.js |
| Claude skills | /Users/Shared/clawd/newsletter/.claude/skills/ |
| Global templates | /Users/Shared/clawd/newsletter/global-assets/templates/ |
| Writing guidelines | /Users/Shared/clawd/newsletter/global-assets/writing-guidelines/ |
| Hook performance data | /Users/Shared/clawd/newsletter/brands/ai.withjai/content/00-assets/brand-voice/hook-performance-analysis.json |
| Hook intelligence workflow | /Users/clawdbot/clawd/businesses/aiwithjai/content-systems/hook-intelligence-operating-plan.md + Hermes skill `aiwithjai-hook-intelligence` |
| Weekly content analytics loop | /Users/clawdbot/clawd/scripts/aiwithjai-weekly-analytics.py + /Users/clawdbot/clawd/businesses/aiwithjai/content-systems/weekly-analytics-feedback-loop.md |
| Repost manager | `content-repost-manager` skill → reads analytics snapshots, outputs repost queue at businesses/aiwithjai/analytics/repost-queue.md |
| Video Production Bible | /Users/clawdbot/clawd/businesses/aiwithjai/brand/VIDEO_PRODUCTION_BIBLE.md |

---

## Next Session Start Here

**Priority 1**: Build pre-call intake form (Jotform or WP embed) — needed for Concierge tier
**Priority 2**: Update WordPress page 602 with 3-tier pricing grid (add Concierge)
**Priority 3**: Build post-call Claude skill (auto-generates notes + action plan)
**Priority 4**: Write + schedule X thread launching Concierge tier

---

## Funnels

See `funnels/` directory for full funnel documentation.

| ID | Funnel | File | Status | Priority |
|----|--------|------|--------|----------|
| G | X/Twitter → Calendly booking | `funnels/aij-x-to-calendly.md` | building | HIGH |
| H | ROI calculator → email capture | `funnels/aij-calculator-to-email.md` | building | HIGH |
| I | SEO content → top-of-funnel | `funnels/aij-seo-to-top-of-funnel.md` | building | LOW (long-term) |

**Note**: Funnel ~90% built (calculator, MailPoet, welcome sequence, Calendly). Top-of-funnel volume is the missing piece.

**2026-06-14 update:** Added free mini assessment conversion playbook (adapted from Corey Ganim #171). Bridges the gap between lead capture and paid offer — 2 × 15-min free calls converting 30-50% to paid. See `mini-assessment-playbook.md`. Intake form updated with Corey's 5 discovery questions.

---
## Hard Rules Update: X/Twitter Auto-Posting Ban (2026-06-13)

**DELETE:** All automated X/Twitter posting systems (cron tasks, scripts, queues)
**REASON:** Jairo deleted all AI slop from his X account and does not want any automated posting
**RULES:**
- NO automated posting to X/Twitter under any circumstances
- NO AI-generated X content (drafts or otherwise) - zero X content generation
- Manual posting only: Jairo must compose and post tweets himself directly
- All X posting cron tasks deleted (185, 164, 182, 150, 180, 143)
- All X posting scripts made non-executable (chmod -x)
- X queue databases cleared
- LinkedIn and Medium pipelines remain unaffected unless separately requested
