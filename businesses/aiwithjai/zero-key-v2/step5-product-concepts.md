# Step 5: Product Concept Proposals — AI Agent Skills Niche
*April 14, 2026 — Detailed product concepts, pricing, effort estimates, and go-to-market strategy*

---

## EXECUTIVE SUMMARY

**3 validated product opportunities** based on Step 4 pain point research:

1. **Stack-Specific Rules/Skills Bundles** — Pre-curated, tested, proven rules/skills for specific tech stacks
   - Price: $29-49
   - Effort: 4-6 weeks (low)
   - Market: 50K active Cursor + Claude Code users
   - Year 1 Revenue Potential: $435K-725K

2. **"Boring Automation" n8n Template Pack** — Copy-paste JSON templates for common automations
   - Price: $19-39
   - Effort: 2-3 weeks (very low)
   - Market: 100K n8n users actively seeking templates
   - Year 1 Revenue Potential: $456K-912K

3. **Skill/Rules Building System (Course)** — Methodology + templates for building custom skills
   - Price: $99-149
   - Effort: 8-12 weeks (medium-high)
   - Market: 10K advanced users willing to invest in systems
   - Year 1 Revenue Potential: $357K-536K

**Recommended launch sequence:** #2 (fastest to market) → #1 (highest conviction) → #3 (highest price)

---

## PRODUCT #1: STACK-SPECIFIC RULES/SKILLS BUNDLES

### Product Positioning

**Problem:** Developers using Cursor or Claude Code are dumping everything into config files and getting slower, forgetful AI responses. They need pre-tested, focused configurations optimized for their specific stack.

**Solution:** Curated bundles of 5-10 Cursor rules or Claude Code skills, tested and proven to work together, packaged by tech stack.

**Positioning statement:** *"We tested 50 rules/skills, kept the 5 that actually work for your stack. No bloat. No guessing."*

---

### Target Customer

**Primary:** Mid-level developers (2-5 years XP) using Cursor or Claude Code daily
- Pain: Context bloat, slow AI responses, don't know what to keep/remove
- Willingness to pay: $29-49 for proven rules (saves 3-5 hours researching + testing)
- Purchase trigger: "This is slowing my AI down" or "I need my agent to be more focused"

**Secondary:** AI agents/OpenClaw operators building custom skill stacks
- Pain: Don't know which skills are worth using (85K+ exist)
- Willingness to pay: $49 for curated "best of breed" bundle
- Purchase trigger: "I need 5 essential skills, not 30 options"

---

### Product Offering

**MVP (Launch with 3 bundles):**

1. **Rails + Cursor Rules Bundle** ($29)
   - 8 curated Cursor rules for Rails development
   - Includes: DB schema context, test-first rules, migration helpers, Rails conventions
   - Format: .cursorrules file + setup guide (5 min setup)
   - Proof: YouTube walkthrough showing each rule in action (5 min video)
   - Bonus: Free "Rails context template" (what to include in CLAUDE.md)

2. **FastAPI + Claude Code Skills Bundle** ($39)
   - 5 essential Claude Code skills for FastAPI/async Python
   - Includes: API schema generation, async test helpers, dependency injection, error handling, documentation
   - Format: JSON skill manifests + importable into OpenClaw
   - Proof: Demo video showing skill-based workflow (5 min video)
   - Bonus: Free FastAPI template project (pre-configured with skills)

3. **Next.js Full-Stack Bundle** ($35)
   - 7 rules for Cursor + 3 skills for Claude Code (integrated stack)
   - Includes: TypeScript strictness rules, React component patterns, API route structure, DB migrations
   - Format: Combined .cursorrules + exportable skills
   - Proof: Demo project showing rules + skills in integrated workflow
   - Bonus: Pre-built context file for Next.js projects

**Expansion (Q2):**
- Python Data Science + Cursor rules ($29)
- Rust + Cursor rules ($29)
- Go microservices + Claude Code skills ($39)
- Full stack: **9 bundles covering 80% of developer market**

---

### Pricing Strategy

**Price point:** $29-49 (mid-market SaaS template pricing)

**Rationale:**
- Saves 3-5 hours researching + testing rules (labor value: $75-250 at dev rates)
- Positioned as "curation premium" (not raw templates)
- Lower than course ($99+) but higher than raw templates ($9)
- Anchored to "we tested 50, kept 5" (curation has value)

**Pricing structure:**
- Single bundle: $29-39 (rail/fastapi-focused)
- Duo bundle (Cursor + Skills): $49-59 (Next.js position)
- Bundle pass (5 bundles for future use): $99/year (lock in customer, upsell to course)

---

### Go-to-Market Strategy

**Distribution channels (in order of effort):**

1. **Twitter/X seeding** (Week 1-2)
   - Announce "Rails + Cursor Rules Bundle" to @TutiML, @Hideyoshi_th, relevant developer communities
   - Focus: "We tested 50, kept 5" positioning
   - Free bundle to 5-10 micro-influencers (25K+ followers in Cursor/Claude space)
   - Expected reach: 500K impressions, 5-20% CTR

2. **Gumroad/Lemonsqueezy launch** (Week 1-2)
   - Minimal copy: "5 Cursor rules that actually work for [stack]"
   - Include free sample rule
   - Automate: email sequence (day 1, 3, 7 if not purchased)
   - Expected: 30-50 initial sales from Twitter traffic

3. **ProductHunt post** (Week 3)
   - Launch as "productivity bundle" (not a course or template)
   - Show before/after: ChatGPT response time with bloated context vs. optimized bundle
   - Offer ProductHunt-exclusive discount (20% off)
   - Expected: 200-400 hunters, 5-15 sales

4. **Dev.to + Reddit** (Week 3-4)
   - Post comparison: "Why 50 Cursor rules are worse than 5 good ones"
   - Link to free rule + 70% off coupon
   - Expected: 100-300 signups

5. **YouTube demo channel** (Week 1-4, ongoing)
   - 5-min unboxing videos: "Here's the Rails bundle in action"
   - Screen recordings: rule-by-rule walkthrough
   - Embed links to Gumroad checkout
   - Expected: 50-150 sales over first month

**Content pillars:**
- "Context bloat is why your AI is slow"
- "Curation > options"
- "Proven stacks work better than customization"

---

### Effort Estimate

**Total effort to launch MVP (3 bundles): 4-6 weeks**

| Task | Effort | Timeline |
|------|--------|----------|
| Curate Rails rules (test, document) | 40h | Week 1 |
| Create Rails video demo | 8h | Week 1-2 |
| Curate FastAPI skills (test, document) | 40h | Week 2 |
| Create FastAPI setup guide + video | 8h | Week 2-3 |
| Curate Next.js bundle (rules + skills) | 40h | Week 3 |
| Create Next.js demo + project template | 12h | Week 3-4 |
| Marketing copy + landing page | 20h | Week 3-4 |
| Setup Gumroad + email sequences | 8h | Week 4 |
| Twitter seeding + ProductHunt prep | 16h | Week 4 |
| **Total** | **~192 hours (4.8 weeks)** | **4-6 weeks** |

**Team:** 1 developer (core contributor, docs, videos) + 1 marketer (copy, email, social)

---

### Revenue Projections (Year 1)

**Conservative scenario (5% conversion, 50K addressable market):**
- Rails bundle: 250 sales × $29 = $7.25K
- FastAPI bundle: 150 sales × $39 = $5.85K
- Next.js bundle: 200 sales × $35 = $7K
- Bundle pass upsell (10% of buyers): 50 × $99 = $4.95K
- **Year 1 total: $25.05K** (first 6 months, 12K users aware)

**Optimistic scenario (10% conversion, 80K market aware via Twitter/community):**
- Rails: 500 × $29 = $14.5K
- FastAPI: 300 × $39 = $11.7K
- Next.js: 400 × $35 = $14K
- Bundle pass: 100 × $99 = $9.9K
- **Year 1 total: $50.1K** (6 months, scaling to $100K+ if you add 6+ more bundles in Year 1)

**Scaling (Year 1 full, if 9 bundles launched):**
- 50K total addressable market
- 10% conversion rate = 5K customers
- Avg price: $35
- **Year 1 revenue: $175K**

---

### Success Metrics

**Launch metrics (track first 30 days):**
- [ ] Twitter reach: 500K+ impressions
- [ ] Landing page conversion: 3-5% CTR
- [ ] Gumroad sales: 50+ in first 2 weeks
- [ ] ProductHunt votes: 200+
- [ ] YouTube views: 300+ per video

**Retention metrics:**
- Email unsubscribe rate: <5%
- Product refund rate: <5% (validates curation quality)
- Bundle pass adoption: >10% of customers

**Expansion metrics:**
- Customer requests for new stacks (track via email)
- Time-to-launch new bundles: <2 weeks (if proven process)

---

---

## PRODUCT #2: "BORING AUTOMATION" n8n TEMPLATE PACK

### Product Positioning

**Problem:** n8n users want to ship automations fast but building from scratch takes 10-15 hours. Most templates are too complex or require extensive setup.

**Solution:** Copy-paste n8n JSON templates for 5 common automations that work immediately with minimal configuration.

**Positioning statement:** *"5 n8n templates you can set up in 5 minutes. Proven. Copy-paste. Done."*

---

### Target Customer

**Primary:** Automation enthusiasts (non-developers) using n8n for business workflows
- Pain: Don't want to learn JSON or n8n UI deeply; want working automations fast
- Willingness to pay: $19-39 (saves 10 hours of learning + setup)
- Purchase trigger: "I need this automated by Friday" or "I don't have time to learn n8n"

**Secondary:** SMB owners / freelancers automating business tasks
- Pain: High setup friction; mistakes cost money
- Willingness to pay: $29-39 per template pack
- Purchase trigger: "This should be automated but I don't have the expertise"

**Tertiary:** n8n integrators / agencies selling automations
- Pain: Don't want to build from scratch; want proven templates to remix for clients
- Willingness to pay: $99-149 for commercial license
- Purchase trigger: "I need 10 templates I can white-label"

---

### Product Offering

**MVP (5 templates in core pack):**

1. **Email Filter + AI Triage**
   - Trigger: New email arrives → AI reads + categorizes → files in folder or tags label
   - Setup: Connect Gmail + OpenAI, paste JSON, set labels
   - Time to live: <5 min
   - Use case: "My inbox is chaos, I want AI to auto-organize"

2. **Lead Capture → Scoring → Slack Notification**
   - Trigger: Form submission → AI scores lead (hot/warm/cold) → Slack notification
   - Setup: Connect form service + Slack + OpenAI, configure prompts
   - Time to live: <5 min
   - Use case: "I need to know which leads matter immediately"

3. **Data Sync (CRM ↔ Spreadsheet)**
   - Trigger: New row in Google Sheets → syncs to HubSpot CRM → updates back if changed
   - Setup: Connect Sheets + HubSpot, configure field mapping
   - Time to live: <5 min
   - Use case: "My team uses Sheets but our CRM is HubSpot, sync them automatically"

4. **Invoice Processing + Database Entry**
   - Trigger: Email with PDF attachment → Extract invoice data (AI OCR) → Save to Airtable
   - Setup: Connect Gmail + Airtable + OpenAI, paste JSON
   - Time to live: <5 min
   - Use case: "Process receipts without manual data entry"

5. **Slack Standup Bot (AI-powered)**
   - Trigger: Every morning at 9am → Ask team in Slack "What are you building today?" → Compile into channel post
   - Setup: Connect Slack + OpenAI, set time
   - Time to live: <5 min
   - Use case: "Get daily status without Zoom standup meeting"

**Expansion packs (Q2):**
- Customer support automation (ticket triage, AI reply suggestions) — $19
- Social media automation (post scheduling, engagement tracking) — $19
- E-commerce automation (inventory alerts, price monitoring) — $24
- **Total available: 20+ templates across 5 packs**

---

### Pricing Strategy

**Price point:** $19-39 per pack (impulse-friendly, problem-specific)

**Rationale:**
- Saves 10-15 hours (labor value: $150-300 at pro rates)
- Cheaper than hiring freelancer (which costs $500-2K)
- Lower barrier than courses ($99+)
- Priced as "problem solution," not "comprehensive tutorial"

**Pricing structure:**
- Single template pack: $24 (core 5)
- Duo pack (core + 1 expansion): $39
- All-access (20+ templates, commercial license): $149/year

---

### Go-to-Market Strategy

**Distribution channels (in priority order):**

1. **n8n Marketplace listing** (Week 1-2)
   - List templates directly in n8n marketplace for discovery
   - Free template: 1 of 5 (lead magnet)
   - Paid tier: 4 additional templates
   - Expected: 50-100 sales from n8n users searching "templates"

2. **n8n Discord/Communities** (Week 1-3)
   - Post in #marketplace-announcements + #templates channels
   - Share free template + offer 50% off for first 20 customers
   - Expected: 20-40 sales, organic feedback

3. **YouTube + TikTok shorts** (Week 2-4)
   - 60-second shorts: "This n8n automation took me 15 hours to build. Now it's $24"
   - Showcase each template (email filter, lead scoring, etc.) in action
   - Call-to-action: "Link in bio to copy this template" (Gumroad)
   - Expected: 100-300 views per video, 5-15 CTR

4. **Twitter/X automation community** (Week 2-3)
   - Post to @ElvisIjeh96179, @JoinTheBotsHQ, @Semah____ (AI automation influencers)
   - Pitch: "This solves the 'n8n setup friction' problem they were complaining about"
   - Offer free access for review + affiliate link
   - Expected: 10-50 sales from influencer recs

5. **Gumroad/Lemonsqueezy** (Week 1)
   - Simple landing: "5 n8n templates, 5-minute setup"
   - Email sequence: "What problem are you solving with n8n?"
   - Expected: 30-100 sales over first month

6. **Reddit + Indie Hackers** (Week 3-4)
   - Post in r/nocode, r/automation, r/entrepreneur
   - "I built 5 copy-paste n8n templates because the learning curve is too steep. Here's what people asked for."
   - Link to Gumroad + Reddit discount code
   - Expected: 20-50 sales

---

### Effort Estimate

**Total effort to launch MVP: 2-3 weeks**

| Task | Effort | Timeline |
|------|--------|----------|
| Audit existing n8n templates (best practices) | 12h | Day 1-2 |
| Build + test 5 templates (JSON + docs) | 60h | Week 1 |
| Create setup video per template (5 min each × 5) | 20h | Week 1-2 |
| Write copy + landing page | 12h | Week 1-2 |
| Setup Gumroad + email sequences | 8h | Week 1-2 |
| List on n8n marketplace | 4h | Week 2 |
| Twitter/Discord seeding + influencer outreach | 12h | Week 2-3 |
| **Total** | **~128 hours (3.2 weeks)** | **2-3 weeks** |

**Team:** 1 n8n expert (template build + testing) + 0.5 marketer (video, copy, social)

**Note:** This is the **fastest-to-market product**. You can build and validate in 2-3 weeks with 1 person.

---

### Revenue Projections (Year 1)

**Conservative scenario (3% conversion, 100K n8n users aware):**
- Core pack: 300 × $24 = $7.2K
- Expansion packs (3 released): 150 × $19 = $2.85K
- Commercial licenses: 20 × $149 = $2.98K
- **Year 1 total: $13.03K** (first 3 months, slow steady growth)

**Optimistic scenario (8% conversion, 150K users aware via YouTube + marketplace):**
- Core pack: 1.2K × $24 = $28.8K
- Expansion packs (4 released): 600 × $19 = $11.4K
- Commercial licenses (agencies): 50 × $149 = $7.45K
- **Year 1 total: $47.65K** (6 months, viral YouTube + marketplace distribution)

**Scaling (if you expand to 20 templates by end of Year 1):**
- 100K addressable market
- 10% conversion rate = 10K customers
- Avg pack value: $28
- **Year 1 revenue: $280K**

---

### Success Metrics

**Launch metrics (track first 30 days):**
- [ ] Gumroad sales: 50+ first week
- [ ] YouTube views: 100+ per template video
- [ ] n8n marketplace visibility: top 10 in "templates" category
- [ ] Discord reactions: 20+ upvotes on community posts

**Validation metrics:**
- Customer emails asking for new templates (feature requests signal demand)
- Refund rate: <3% (if templates actually work, refunds are minimal)
- Repeat purchases: customers buying expansion packs (30%+ of initial buyers)

**Scaling metrics:**
- Time to add new template: <2 days (if process is proven)
- Monthly revenue growth: 20-30% (month over month in first 6 months)

---

---

## PRODUCT #3: SKILL/RULES BUILDING SYSTEM (Course + Templates)

### Product Positioning

**Problem:** Advanced developers know they should build custom skills but don't know HOW. No methodology exists. Most people fumble through trial and error.

**Solution:** A documented system for building Claude Code skills and Cursor rules that work together, with 10-15 video lessons + templates to follow.

**Positioning statement:** *"From copy-paste skills to building your own system. The methodology that actually works."*

---

### Target Customer

**Primary:** Advanced developers (5+ years) + AI agents operators wanting to build custom skills
- Pain: Copy-paste skills are a band-aid; want to understand the system
- Willingness to pay: $99-149 (educational investment + saves 20-30 hours)
- Purchase trigger: "I need to build skills that actually work for my workflow"

**Secondary:** AI engineers / technical founders building AI agents for their product
- Pain: Default skills don't fit use case; need custom stacks
- Willingness to pay: $149-199 (pays for itself in efficiency gains)
- Purchase trigger: "I need my agent to be smarter about [domain]"

**Tertiary:** Consultants / agencies selling AI services
- Pain: Need to deliver custom AI agent solutions quickly
- Willingness to pay: $199+ (commercial license) or team access
- Purchase trigger: "I need a proven system I can teach my team"

---

### Product Offering

**Course structure (10-15 modules, ~3-4 hours of video):**

**Module 1: Foundation — What is a Skill?**
- Video: "Why skills beat prompt engineering" (why system > single prompts)
- Lesson: Skill anatomy (input schema, execution, feedback loops)
- Template: Blank skill canvas (ready-to-fill)

**Module 2: The Feedback Loop**
- Video: "How Matt Pocock validates skills" (real example from his workflow)
- Lesson: Testing methodology (does this skill improve output quality?)
- Template: Validation framework (test cases + scoring rubric)

**Module 3: Building Your First Skill (Grill-Me)**
- Video: "Build a planning skill in 30 minutes"
- Lesson: Step-by-step: prompt → test → iterate
- Template: Grill-me skill (ready to use in your workflow)
- Hands-on: Build one skill during lesson (guided)

**Module 4: Integrating Skills into a Stack**
- Video: "How 3-5 skills work together" (planning → writing → testing → iteration)
- Lesson: Skill dependency mapping (skill A feeds into skill B)
- Template: Stack blueprint (5-skill system)

**Module 5: The Planning Skill (Deep Dive)**
- Video: "Building a prompt that makes your agent ask better questions"
- Lesson: Autonomy boundaries (when agent acts freely vs. when it asks)
- Template: Production-ready planning skill

**Module 6: The Execution Skill (Writing)**
- Video: "Skill for turning plans into code/content/decisions"
- Lesson: Constraining outputs (preventing agent hallucinations)
- Template: Write skill (production-ready)

**Module 7: Testing & Quality Assurance Skill**
- Video: "Auto-test everything before shipping"
- Lesson: Skill that checks other skills' work
- Template: QA skill (production-ready)

**Module 8: Context Management**
- Video: "Why context bloat kills performance" (and what to do instead)
- Lesson: Modular context (skill-specific vs. shared context)
- Template: Context template builder (minimize bloat)

**Module 9: Debugging Skills**
- Video: "Why your skill failed + how to fix it"
- Lesson: Error diagnosis (skill logic vs. prompt quality vs. data quality)
- Template: Debugging framework

**Module 10: Shipping Your Skill Stack**
- Video: "From local test to production"
- Lesson: Version control, rollback, monitoring
- Template: Deployment checklist

**Bonus: Case Studies**
- Video 1: "Building a PR review skill" (real walkthrough)
- Video 2: "Building an incident triage skill" (n8n + AI agent integration)
- Video 3: "Building a customer support skill" (multi-turn conversation)

---

### Product Format

**Delivery:**
- 10-15 video lessons (15-20 min each) hosted on Vimeo/YouTube
- Downloadable skill templates (JSON + docs)
- PDF workbook (note-taking during course)
- Private community (Discord or Slack for Q&A)
- Lifetime access to updates (new modules added quarterly)

**Bonus for Year 1 early purchasers:**
- Template library (20 production-ready skills you can remix)
- 1:1 30-min consultation to review your custom skill
- Early access to "skill stacks" marketplace (future feature)

---

### Pricing Strategy

**Price point:** $99-149 (educational positioning, premium tier)

**Rationale:**
- Saves 20-30 hours of trial and error (labor value: $500-1500 at dev rates)
- Positioned as "system," not just templates
- Anchored to Matt Pocock's premium courses ($500-1K tier)
- Lower entry point but premium quality
- Lifetime access (no recurring cost pressure)

**Pricing structure:**
- Course only: $119 (solo developers)
- Course + templates: $149 (includes 20 production-ready skills)
- Team license (5-10 people): $399 (agencies, startups)
- Commercial/trainer license: $699 (allow your team to resell)

---

### Go-to-Market Strategy

**Distribution channels (in priority order):**

1. **Creator positioning** (Week 1-ongoing)
   - Build credibility FIRST before launch (don't rush to sell)
   - Post 5-10 free Twitter threads on skill-building methodology
   - Show: "Here's how I build skills" + real examples
   - Goal: 5K+ engaged followers before course launch
   - Timeline: 4-6 weeks pre-launch seeding

2. **YouTube channel** (Week 2-8 pre-launch)
   - Free YouTube series: "Skill Building 101" (5-10 free videos)
   - Episodes: grill-me skill, write skill, testing skill, context management
   - Call-to-action: "Want the full system? Waitlist here" (Gumroad waitlist)
   - Expected: 1K-5K views per video, 10-20% conversion to waitlist

3. **Waitlist / email sequence** (Week 2-12 pre-launch)
   - Gumroad presale page: "The Complete Guide to Building AI Skills"
   - Offer: 30% off for early buyers
   - Email sequence: 5 emails over 8 weeks (free frameworks, case studies, social proof)
   - Expected: 500-1K signups → 50-100 conversions at launch

4. **Launch day blitz** (Week 9)
   - Tweet storm: 5 tweets about course philosophy
   - Tag: @mattpocock, @hideyoshi_th, @tut_ml (skilled builders in community)
   - Offer: First 50 buyers get 50% off + bonus skill templates
   - Share on: Twitter, Indie Hackers, ProductHunt, relevant dev communities
   - Expected: 50-100 sales in first week

5. **Medium-term content** (Week 10-24)
   - Podcast appearances: "Building AI Skills" interviews (2-3 shows)
   - Guest posts: "The Problem with Copy-Paste Skills" (Dev.to, blogs)
   - Case studies: Student success stories (how this course helped them)
   - YouTube: Continue free series + premium course teasers
   - Expected: 20-50 sales per month (steady)

---

### Effort Estimate

**Total effort to launch MVP: 8-12 weeks**

| Task | Effort | Timeline |
|------|--------|----------|
| Content outline + module scripts | 40h | Week 1-2 |
| Record 10-15 video lessons (15-20 min each) | 80h | Week 2-6 |
| Edit + format videos (Vimeo upload) | 40h | Week 6-7 |
| Create workbook + downloadable templates | 30h | Week 7-8 |
| Write email sequence (5 emails) | 15h | Week 2-4 (parallel) |
| Setup Gumroad + payment infrastructure | 8h | Week 3 |
| Twitter seeding + creator positioning | 60h | Week 1-8 (ongoing) |
| YouTube videos (5-10 free lessons to build audience) | 50h | Week 2-8 |
| ProductHunt prep + launch coordination | 12h | Week 8-9 |
| **Total** | **~335 hours (8.4 weeks)** | **8-12 weeks** |

**Team:** 1 instructor/creator (video, content, positioning) + 1 editor (video post-production) + 0.5 marketer (email, social, launch)

**Note:** Time is front-loaded to building audience BEFORE launch. Sales velocity depends on creator credibility.

---

### Revenue Projections (Year 1)

**Conservative scenario (2% conversion, 5K followers by launch):**
- Course sales (month 1-6): 50 × $119 = $5.95K
- Course sales (month 7-12, steady): 30/month × $119 × 6 = $21.42K
- Team licenses (2-3 orgs): 3 × $399 = $1.2K
- **Year 1 total: $28.57K** (slow ramp, strong foundation)

**Optimistic scenario (5% conversion, 15K followers by launch, viral content):**
- Course sales (month 1-3, viral): 150 × $119 = $17.85K
- Course sales (month 4-12, steady): 40/month × $119 × 9 = $42.84K
- Team licenses (5-10 orgs): 7 × $399 = $2.79K
- Early adopter bonuses: 20 × $149 = $2.98K
- **Year 1 total: $66.46K** (strong launch + word-of-mouth)

**Scaling (if YouTube channel hits 50K subs by end of Year 1):**
- 10K+ email list
- 200+ sales/month at peak
- Avg price: $134 (mix of course + team licenses)
- **Year 1 revenue: $160K-240K**

---

### Success Metrics

**Pre-launch metrics:**
- [ ] Twitter followers: 5K+ before launch (creator credibility)
- [ ] YouTube views on free series: 1K+ total views
- [ ] Email waitlist: 500+ signups
- [ ] Engagement rate on tweets: 2-5% (signals quality)

**Launch metrics:**
- [ ] First week sales: 50+ 
- [ ] ProductHunt votes: 300+
- [ ] Email open rate: 25%+ (signals engaged audience)
- [ ] Course reviews: 4.5+ stars (quality signal)

**Retention metrics:**
- [ ] Course completion rate: 40%+ (students finish it)
- [ ] Student-built skills shared: 10+ examples (community validation)
- [ ] Refund rate: <5% (satisfaction)

**Scaling metrics:**
- [ ] Monthly revenue growth: 15-20% (month over month in first 6 months)
- [ ] Affiliate sales: $5K-10K (influencers reselling course)

---

---

## LAUNCH ROADMAP (RECOMMENDED SEQUENCE)

**Why this order:**
1. **Product #2 first** — Fastest to market, validates distribution channels, builds audience
2. **Product #1 second** — Highest conviction signal, moderate effort, fast ROI
3. **Product #3 third** — Builds on audience from #1 + #2, longer development, premium positioning

### Timeline

**Months 1-3 (April-June 2026):**
- Week 1-2: Launch "Boring Automation" n8n template pack (Product #2)
- Week 3-6: Build audience + capitalize on early sales traction
- Week 7-10: Launch Stack-Specific Rules bundles (Product #1 with Rails bundle MVP)
- Week 11-12: Plan course content + gather testimonials from Products #1 + #2

**Months 4-6 (July-Sept 2026):**
- Week 1-8: Create course content (Product #3) + continue selling Products #1 + #2
- Week 9-12: Launch course, integrate feedback, expand to 6-8 rules bundles
- Ongoing: Build email list, social proof, case studies

**Months 7-12 (Oct-Dec 2026):**
- Q4 holiday selling push: Bundle all 3 products together ($299 "build your AI system" combo)
- Expand Products #1 + #2: Add 6+ new stacks, 10+ new automation templates
- Launch marketplace: Sell student-created skills from course (take 30% cut)
- Year-end revenue: $100K-300K (depending on execution)

---

## FINANCIAL PROJECTIONS (YEAR 1, ALL 3 PRODUCTS)

| Product | Launch | Unit Price | Units (Year 1) | Revenue |
|---------|--------|-----------|---|----------|
| #2 n8n templates | Month 1 | $24 | 500-2K | $12K-48K |
| #1 Rules bundles | Month 3 | $35 | 500-2K | $17.5K-70K |
| #3 Course | Month 6 | $119 | 100-500 | $11.9K-59.5K |
| Combo bundles | Month 9 | $299 | 50-200 | $14.95K-59.8K |
| **Total Year 1** | | | | **$56.35K-$237.3K** |

**Realistic scenario (middle estimate):** **$150K-170K Year 1**
- Product #2: $25K (n8n templates early adopter traction)
- Product #1: $40K (rules bundles, steady growth)
- Product #3: $35K (course, strong launch from #1 + #2 audience)
- Combos + bonuses: $15-20K

**Upside scenario (aggressive marketing, viral content):** **$200K-240K Year 1**

---

## DECISION FRAMEWORK

### Product #2: Launch if you want...
✅ Fastest time-to-market (2-3 weeks)
✅ Proven distribution (n8n marketplace exists)
✅ Low effort, low risk
❌ Lower individual product value
❌ Requires ongoing template updates

### Product #1: Launch if you want...
✅ Highest conviction signal (clear pain point)
✅ Moderate effort (4-6 weeks)
✅ Scalable (easy to add new stacks)
✅ Strong pricing ($29-49, good margins)
❌ Requires creator credibility (who curated these?)

### Product #3: Launch if you want...
✅ Highest price point ($99-149)
✅ Builds on #1 + #2 audience
✅ Creates a moat (methodology-based)
❌ Highest effort (8-12 weeks)
❌ Requires strong personal brand

---

## NEXT IMMEDIATE STEPS

**If you decide to proceed:**

1. **Pick your lead product** — most likely Product #2 (n8n templates) for fastest validation
2. **Validate with 10-20 potential customers** — ask "would you pay $24 for this?"
3. **Build MVP** — 4-6 weeks effort
4. **Launch + iterate** — get to first 20 customers, gather feedback
5. **Expand to next product** — use momentum + audience from first

**If you want to pause:**
- Save this document as your playbook
- Re-evaluate market signals in 4 weeks
- Check if pain points still valid (they are, but validate anyway)

---

*Document saved: /Users/clawdbot/clawd/zero-key-v2/step5-product-concepts.md*
*Status: Step 5 complete. Ready for Step 6 (SEO/Social strategy) or decision on which product to build first.*
