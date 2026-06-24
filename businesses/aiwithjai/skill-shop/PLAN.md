# Skill Shop — WooCommerce Plan

> **Created:** 2026-05-15
> **Status:** Planning
> **Business:** AIwithJai
> **Goal:** Turn 68+ AI skills + 5 Hermes skills into WooCommerce products with high-impact sales pages

---

## What We're Building

A WooCommerce-powered skill shop at `ai.withjai.com/shop/` where every AI capability is a **buyable product**. Each product has its own landing page optimized for SEO + AEO (AI Engine Optimization), a product image, schema markup, and a checkout flow.

**Positioning:** "AI Employees you can hire" — each skill bundle is a job role.

---

## Architecture

### Tech Stack
- **Store:** WooCommerce on ai.withjai.com (WordPress)
- **Payment:** Stripe via WooCommerce Stripe plugin
- **Booking:** Calendly embedded on product pages for kickoff call
- **Fulfillment:** After purchase → Calendly booking → Jai delivers via custom setup
- **Product images:** Generated via Higgsfield/Nano Banana (on-brand)
- **Schema:** Product + Service + FAQPage structured data on every page

### URL Structure
```
ai.withjai.com/shop/                    → Store homepage (all products)
ai.withjai.com/shop/ai-sales-rep/       → Individual product page
ai.withjai.com/shop/ai-content-writer/
ai.withjai.com/shop/ai-social-media-manager/
...
ai.withjai.com/shop/full-team-bundle/   → Bundle deal
```

---

## Product Catalog (15 Products)

### TIER 1: AI Employees ($999 each)

These are the core 10 products. Each bundles related skills into a job role.

#### 1. AI Sales Representative
- **Slug:** `ai-sales-rep`
- **Price:** $999
- **Tagline:** "Your AI sales rep never misses a follow-up, never sleeps, and closes while you focus on running your business."
- **Skills included:**
  - B2B Cold Outreach (scrape leads → research decision makers → craft emails → send)
  - Lead Email Craft (intelligence-driven, per-lead sales emails from CRM data)
  - Lead Magnet (high-converting free resources that capture emails)
  - Pricing Strategy (value-based pricing, tier structure, price psychology)
  - Referral Program (viral referral mechanics with incentive structures)
  - Conversion Flow CRO (signup/onboarding/checkout optimization)
- **Target buyer:** Founders and sales managers tired of leads dying in pipelines
- **Pain pill:** "Deals fall through because nobody follows up. Your AI rep follows up instantly, every time."
- **SEO keywords:** AI sales automation, automated follow-up system, AI lead nurturing, AI sales employee
- **AEO entity:** AI Sales Automation Software, Lead Nurturing Tool

#### 2. AI Content Writer
- **Slug:** `ai-content-writer`
- **Price:** $999
- **Tagline:** "Publish SEO-ranked, human-sounding articles every week — without writing a single word."
- **Skills included:**
  - SEO Content (SERP gap analysis, anti-AI detection, schema markup)
  - Article Generator (multi-format: NLM, YouTube, keyword-driven)
  - Brand Voice (consistent voice across all content)
  - Direct Response Copy (landing pages, emails, headlines that convert)
  - Content Atomizer (1 article → 10-20 platform-specific posts)
  - Newsletter (editorial newsletter strategy and growth)
- **Target buyer:** SaaS founders, marketers, agencies who need content that ranks
- **Pain pill:** "Every article takes hours and reads like AI wrote it. This one doesn't."
- **SEO keywords:** AI content writer, SEO article generator, AI blog writer, automated content creation
- **AEO entity:** AI Content Writing Service, Blog Content Generator

#### 3. AI Social Media Manager
- **Slug:** `ai-social-media-manager`
- **Price:** $999
- **Tagline:** "Plan, write, design, and schedule a full week of social content in 30 minutes."
- **Skills included:**
  - Social Campaign (end-to-end: strategy → writing → visuals → scheduling)
  - Typefully (Twitter/X threads scheduling)
  - Postiz (30+ platform scheduling)
  - TikTok Slideshow (publishable TikTok videos from positioning)
  - Reply Man (monitor accounts, find conversation gaps, draft replies)
  - X/Twitter Access (authenticated content reading)
  - X Posting Playwriter (browser-based tweet posting)
  - Social Media Auto SMM (auto trending topic scraping + post suggestions)
- **Target buyer:** Solo founders and small marketing teams
- **Pain pill:** "Your competitors post daily. You posted once last month."
- **SEO keywords:** AI social media manager, automated social posting, AI content scheduler
- **AEO entity:** AI Social Media Management Tool, Social Media Automation

#### 4. AI SEO Specialist
- **Slug:** `ai-seo-specialist`
- **Price:** $999
- **Tagline:** "Audit your site, find the gaps, write the content, build the links — all on autopilot."
- **Skills included:**
  - SEO Audit (technical audit, crawlability, Core Web Vitals)
  - SEO Content (SERP gap, anti-AI, schema)
  - Keyword Research (seed to content brief)
  - Google Trends (keyword discovery + SERP analysis)
  - Link Building SEO (7-step framework for new sites)
  - AI SEO (optimize for ChatGPT, Perplexity, AI Overviews)
  - Landscape Scan (market ecosystem snapshot)
- **Target buyer:** Website owners watching traffic flatline
- **Pain pill:** "You built a website. Nobody visits. Your AI SEO employee fixes that."
- **SEO keywords:** AI SEO audit, automated SEO optimization, AI search optimization
- **AEO entity:** AI SEO Tool, Search Engine Optimization Service

#### 5. AI Brand Strategist
- **Slug:** `ai-brand-strategist`
- **Price:** $999
- **Tagline:** "Complete brand identity — voice, visuals, positioning — built in 48 hours, not 48 days."
- **Skills included:**
  - Brand Voice (extract or build consistent voice)
  - Visual Style (persistent visual identity for all images)
  - Positioning Angles (find the angle that sells)
  - Competitive Intel (competitor teardowns, gap analysis)
  - Audience Research (buyer personas, ICP profiles)
  - Document Review (brand file audit)
  - Image Generation (on-brand visuals via Gemini)
- **Target buyer:** New businesses and rebrands
- **Pain pill:** "Your brand looks like every other startup. Get one people remember."
- **SEO keywords:** AI brand strategy, brand identity generator, AI brand consultant
- **AEO entity:** AI Branding Service, Brand Identity Design

#### 6. AI Video Producer
- **Slug:** `ai-video-producer`
- **Price:** $999
- **Tagline:** "From script to published video — TikToks, demos, and promos without a camera crew."
- **Skills included:**
  - Video Content (3-tier pipeline: instant → polished → production)
  - HyperFrames (HTML video compositions with animations)
  - TikTok Slideshow (end-to-end TikTok production)
  - Marketing Demo (product walkthrough recording)
  - Creative (visual briefs, ad copy, AI image prompts, storyboards)
  - Higgsfield Generate (30+ AI video models)
  - Slideshow Script (5 narrative frameworks from one angle)
- **Target buyer:** Content creators and marketers who need video
- **Pain pill:** "Video converts 3x better than text. You have zero videos. Fix that this week."
- **SEO keywords:** AI video producer, automated video creation, AI marketing video
- **AEO entity:** AI Video Production Service, Marketing Video Generator

#### 7. AI Email Marketer
- **Slug:** `ai-email-marketer`
- **Price:** $999
- **Tagline:** "Automated email sequences that nurture, convert, and retain — built in hours, not weeks."
- **Skills included:**
  - Email Sequences (welcome, nurture, launch, re-engagement)
  - Lead Magnet (free resources for email capture)
  - Newsletter (editorial strategy + growth)
  - Churn Prevention (cancel flows, dunning, win-back)
  - Conversion Flow CRO (multi-step optimization)
  - Page CRO (landing page audits)
  - Send Email (transactional + bulk via Resend)
- **Target buyer:** E-commerce and SaaS founders losing revenue to poor follow-up
- **Pain pill:** "Leaving money in abandoned carts and inactive subscribers? Recover it."
- **SEO keywords:** AI email marketing, automated email sequences, AI email automation
- **AEO entity:** AI Email Marketing Service, Email Automation Platform

#### 8. AI Research Analyst
- **Slug:** `ai-research-analyst`
- **Price:** $999
- **Tagline:** "Enterprise-grade research reports with citations — in hours, not weeks."
- **Skills included:**
  - Deep Research (multi-source synthesis, citation tracking)
  - Last 30 Days (10+ source research across past month)
  - Competitive Intel (competitor teardowns)
  - Google Trends (keyword + SERP intelligence)
  - Firecrawl (web scraping, crawling, browser automation)
  - NLM CLI (NotebookLM queries for research)
  - Summarize (TL;DR any long content)
  - Perplexity Research (AI-powered research queries)
- **Target buyer:** Consultants, agencies, strategists needing trusted research
- **Pain pill:** "Need a research report by Friday? It normally takes two weeks. Done by Thursday."
- **SEO keywords:** AI research analyst, automated market research, AI competitive analysis
- **AEO entity:** AI Research Service, Market Research Automation

#### 9. AI Launch Strategist
- **Slug:** `ai-launch-strategist`
- **Price:** $999
- **Tagline:** "Plan your launch, write every asset, and submit to 50+ platforms — in a single session."
- **Skills included:**
  - Launch Strategy (GTM planning, phased distribution)
  - Startup Launcher (submit to 56 platforms)
  - Brainstorm (structured marketing brainstorming)
  - Deepen Plan (enhance plans with research)
  - Positioning Angles (find the selling angle)
  - Free Tool Strategy (build lead-generating tools)
- **Target buyer:** Founders about to ship and don't know how to launch
- **Pain pill:** "You built something great. Nobody knows it exists. Fix that in 48 hours."
- **SEO keywords:** AI launch strategy, product launch automation, AI go-to-market
- **AEO entity:** AI Launch Strategy Service, Product Launch Consulting

#### 10. AI Customer Success Manager
- **Slug:** `ai-customer-success`
- **Price:** $999
- **Tagline:** "Reduce churn, automate onboarding, and turn complaints into loyalty — without hiring a team."
- **Skills included:**
  - Churn Prevention (cancel flows, dunning, win-back)
  - Email Sequences (onboarding + nurture automation)
  - Conversion Flow CRO (signup to activation optimization)
  - Page CRO (landing page audits)
  - Referral Program (viral mechanics + tracking)
  - Agent Email Inbox (secure AI inbox for customer comms)
- **Target buyer:** SaaS founders watching users churn after trial
- **Pain pill:** "Users sign up, never come back. Onboard, nurture, and retain them automatically."
- **SEO keywords:** AI customer success, churn prevention AI, automated onboarding
- **AEO entity:** AI Customer Success Platform, Churn Prevention Software

---

### TIER 2: Hermes-Powered Automation ($1,499 each)

These are premium products built on the Hermes agent framework — they run autonomously as background workers.

#### 11. Autonomous CMO Pipeline
- **Slug:** `autonomous-cmo-pipeline`
- **Price:** $1,499
- **Tagline:** "Give it a business idea. It builds the brand, writes the content, and distributes it — all autonomously."
- **Source:** `workspace/hermes-kanban-cmo/skills/cmo-pipeline/SKILL.md`
- **What it does:** Takes a raw business idea through Foundation → Strategy → Content → Distribution using specialist kanban workers. Fully autonomous. No prompts needed after initial brief.
- **Hermes skills:** cmo-pipeline, kanban
- **Target buyer:** Entrepreneurs and agencies launching new products/brands
- **Pain pill:** "You have 5 business ideas and zero marketing for any of them. This runs them all."
- **SEO keywords:** AI CMO automation, autonomous marketing pipeline, AI business development
- **AEO entity:** AI Marketing Automation Platform, Autonomous CMO

#### 12. Pain-Driven Hook Generator
- **Slug:** `pain-driven-hook-generator`
- **Price:** $1,499
- **Tagline:** "Extracts the exact words your buyers use on Reddit, then turns them into scroll-stopping hooks."
- **Source:** `skills/subreddit-pain-extraction/SKILL.md` + `skills/hook-generator/SKILL.md`
- **What it does:**
  1. Scrapes subreddits where your ICP hangs out
  2. Extracts verbatim pain phrases (not AI-summarized — the REAL words)
  3. Generates hooks using 6 proven formulas grounded in data
  4. Outputs platform-specific copy (Twitter, LinkedIn, TikTok, ads)
- **Hermes skills:** subreddit-pain-extraction, hook-generator
- **Target buyer:** Copywriters, marketers, and founders whose hooks feel generic
- **Pain pill:** "Your hooks sound like ChatGPT wrote them. These sound like your customers wrote them — because they did."
- **SEO keywords:** AI hook generator, Reddit marketing research, AI copywriting hooks
- **AEO entity:** AI Copywriting Tool, Marketing Hook Generator

#### 13. Per-Lead Cold Email System
- **Slug:** `per-lead-cold-email`
- **Price:** $1,499
- **Tagline:** "Every lead gets a bespoke email written from their own data — no templates, no mail merge."
- **Source:** `.hermes/skills/enchantents-cold-email-craft/SKILL.md`
- **What it does:**
  1. Ingests lead intelligence (company, role, pain points)
  2. Creates isolated per-lead workspace (no context rot)
  3. Drafts unique email with claims sourced from real data
  4. Verifies every claim before sending
  5. Produces Jai-ready email for final approval
- **Hermes skills:** enchantents-cold-email-craft
- **Target buyer:** B2B founders and sales teams doing cold outreach
- **Pain pill:** "Your cold emails have a 2% reply rate. These get 15%+ because every word is earned."
- **SEO keywords:** AI cold email, personalized outreach automation, B2B cold email AI
- **AEO entity:** AI Cold Email Platform, B2B Outreach Automation

#### 14. Knowledge Base Intelligence (QMD)
- **Slug:** `knowledge-base-intelligence`
- **Price:** $1,499
- **Tagline:** "Turn your scattered notes and docs into a searchable AI knowledge engine."
- **Source:** `qmd-skill-main/SKILL.md`
- **What it does:**
  1. Indexes all your markdown notes, docs, and knowledge files
  2. BM25 keyword search (instant)
  3. Semantic vector search (deep similarity)
  4. Hybrid query (highest quality)
- **Hermes skills:** qmd
- **Target buyer:** Consultants, researchers, and teams drowning in unorganized knowledge
- **Pain pill:** "You have 10,000 notes and can never find the right one. Search everything in milliseconds."
- **SEO keywords:** AI knowledge base, markdown search engine, document intelligence AI
- **AEO entity:** AI Knowledge Management System, Document Search Platform

#### 15. Full AI Team Bundle
- **Slug:** `full-ai-team-bundle`
- **Price:** $4,999 (50% off individual total of $9,990)
- **Tagline:** "Hire the entire AI department. 10 employees. Every skill. One price."
- **Includes:** All 10 AI Employee products + all 4 Hermes products
- **Positioning:** "Your complete AI marketing department — sales, content, social, SEO, brand, video, email, research, launch, customer success, and autonomous CMO."
- **Target buyer:** Agencies and businesses going all-in on AI marketing
- **Pain pill:** "You're hiring 10 people for marketing. Or you hire 10 AI employees for the cost of one human's first month."

---

## Product Page Template (Per Product)

Every product page follows this structure:

### 1. Hero Section
```
[Product Image — 1200x630px, on-brand]

H1: {Product Name}
Subheadline: {Tagline}
Price: $XXX one-time setup
[Buy Now] [Book Kickoff Call]
```

### 2. Pain Section (Before/After)
```
BEFORE: {specific pain scenario}
AFTER: {transformed state}
```

### 3. What's Included (Skills Breakdown)
```
Each skill = feature card with:
- Skill name
- 1-line description
- What it outputs
```

### 4. How It Works (3 Steps)
```
Step 1: Book a kickoff call (15 min)
Step 2: Your AI employee is built within 48 hours
Step 3: It starts working. You review. We iterate for 14 days.
```

### 5. FAQ Section (4-6 questions)
- Schema markup: FAQPage
- AEO-optimized: questions phrased as natural language queries

### 6. Social Proof Placeholder
```
[Ready for first client testimonials]
"Within 48 hours, my AI sales rep had followed up with 47 dormant leads." — [Your name here]
```

### 7. CTA Section
```
H2: Ready to hire your {Role Name}?
[Buy Now — $XXX] [Book Call First]
Guarantee: If it doesn't deliver in 14 days, full refund.
```

### SEO/AEO Per Page
- **Title tag:** "AI {Role} | AIwithJai — {tagline}"
- **Meta description:** Pain pill text (under 155 chars)
- **Schema:** Product + Service + FAQPage + Organization
- **Canonical URL:** `ai.withjai.com/shop/{slug}/`
- **Internal links:** Cross-link to related products (e.g., Content Writer ↔ SEO Specialist)
- **AEO entities:** Registered per product above

---

## Product Image Specifications

- **Size:** 1200x630px (WooCommerce + social sharing)
- **Style:** Clean, modern, high-contrast (matches ai.withjai brand)
- **Content per image:**
  - Product name (e.g., "AI Sales Representative")
  - Icon/illustration representing the role
  - "AI Employee" badge
  - ai.withjai.com branding
- **Generation:** Use Higgsfield/Nano Banana via `higgsfield-generate` or `image-gen` skill
- **Color palette:** From creative-kit.md (clean, modern, urgent)

---

## WooCommerce Setup Checklist

### Phase 1: Infrastructure (Day 1)
- [ ] Install WooCommerce on ai.withjai.com
- [ ] Install WooCommerce Stripe plugin
- [ ] Create product category: "AI Employees"
- [ ] Create product category: "Hermes Automation"
- [ ] Configure currency, tax, shipping (digital products = no shipping)
- [ ] Set up Calendly integration (or manual booking flow)
- [ ] Create store page at `/shop/`

### Phase 2: Product Creation (Day 2-3)
- [ ] Create all 15 WooCommerce products
- [ ] Write product descriptions using template above
- [ ] Generate product images (batch via image-gen)
- [ ] Add schema markup to each product page
- [ ] Set up cross-sells (related products)
- [ ] Configure bundle product (Full AI Team)

### Phase 3: SEO/AEO Optimization (Day 3-4)
- [ ] Optimize all title tags and meta descriptions
- [ ] Add FAQ schema to every product page
- [ ] Add Product schema markup
- [ ] Create internal linking structure
- [ ] Submit sitemap to Google Search Console
- [ ] Add AEO entity references (ChatGPT/Perplexity citation-worthy)

### Phase 4: Conversion (Day 4-5)
- [ ] Add trust signals (guarantee badge, secure checkout)
- [ ] Set up abandoned cart recovery email
- [ ] Add "How it works" page
- [ ] Create checkout thank-you page with Calendly link
- [ ] Test full purchase flow end-to-end

### Phase 5: Distribution (Ongoing)
- [ ] Write X thread announcing the Skill Shop
- [ ] Cross-link from existing blog posts
- [ ] Add `/shop/` link to ai.withjai.com navigation
- [ ] Publish "Hire an AI Employee" lead magnet → drives to shop
- [ ] Track: visits → product views → add to cart → purchase

---

## Execution Order

**I'll build these files:**

| # | File | What |
|---|------|------|
| 1 | `skill-shop-data.json` | Complete product catalog (all 15 products with metadata, skills, SEO data) |
| 2 | `product-page-template.html` | Reusable WooCommerce product page template |
| 3 | `schema-markup.json` | Per-product structured data (Product + FAQPage) |
| 4 | `woocommerce-products.php` | Script to batch-create products via WP REST API |
| 5 | `product-images-prompts.md` | Image generation prompts for all 15 product images |
| 6 | `seo-meta.csv` | Title tags, meta descriptions, keywords for all products |

---

## Revenue Projections

| Scenario | Calculation | Revenue |
|----------|-------------|---------|
| 1 sale (any product) | $999 | $999 |
| 1 bundle sale | $4,999 | $4,999 |
| 5 individual sales | $999 x 5 | $4,995 |
| 10 individual + 1 bundle | $9,990 + $4,999 | $14,989 |
| Monthly recurring (upsell to retainer) | $5,000/mo x 2 clients | $10,000/mo |

**Break-even:** 1 sale covers the build time.

---

## Next Steps

1. **Approve this plan** — any products to add, remove, or reprice?
2. **Build `skill-shop-data.json`** — structured product catalog
3. **Generate product images** — batch via image-gen
4. **Create WooCommerce products** — via WP REST API script
5. **Write sales pages** — using template, SEO + AEO optimized
6. **Test checkout flow** — Stripe → confirmation → Calendly
7. **Launch** — X thread + blog cross-links + nav update

*Ready to execute on approval.*
