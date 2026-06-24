# Evergreen Document: Enchantents (Brand)

> **Last updated**: 2026-06-07
> **Updated by**: Clawver (tracking protocol repair + duplicate quarantine)

---

## What Is This Brand?

**Enchantents** (enchantents.com) is the B2B/commercial brand of Nomadixgear SA de CV. Targets resort developers, glamping operators, and hospitality businesses. Emphasizes modular village systems, commercial durability, and ROI for property owners.

**Parent company**: Nomadixgear SA de CV (see `../evergreen.md`)
**Sister brand**: NomadixGear (consumer/DTC -- see `../nomadixgear/evergreen.md`)

## Brand Assets

All brand intelligence files live in `brand-assets/`. Everything is symlinked — single source of truth, no copies.

### Brand & Voice Files
| File | Purpose | Source |
|------|---------|--------|
| `brand-overrides.md` | Material rules, banned terms, NLM translations, positioning | Merged from archived skill + product-intelligence.md |
| `voice-guide.md` | Brand voice, tone, writing style | Newsletter → symlink |
| `business-profile.md` | Business model, metrics, strategic goals, market position | Newsletter → symlink |
| `icp-profiles.md` | Ideal customer profiles, demographics, pain points | Newsletter → symlink |
| `products.md` | Full product catalog (Simetrix + Mandala collections) | Newsletter → symlink |
| `content-pillars.md` | Content theme distribution, strategy, publishing frequency | Newsletter → symlink |
| `competitive-landscape.md` | Competitor analysis | Newsletter → symlink |
| `marketing-strategy.md` | Marketing strategy | Newsletter → symlink |
| `author-bio.md` | Author bio for blog posts | Newsletter → symlink |
| `DESIGN.md` | Visual identity tokens (colors, typography, spacing, components) | Extracted from enchantents.com live site + brand files, linted with @google/design.md CLI |
| `tailwind.theme.json` | Tailwind CSS theme export from DESIGN.md | Auto-generated from DESIGN.md |
| `seo-config.json` | SEO silo configuration | Newsletter → symlink |

### Product & Pricing Intelligence
| File | Purpose | Source |
|------|---------|--------|
| `official-pricing.md` | Full pricing by model, budget recommendations, display guidelines, warranty | `/Users/Shared/nomadixgear/brand-assets/` |
| `technical-specifications.md` | Detailed product specs | `business-knowledge/products/` |
| `tent-specifications.md` | Tent specifications | `business-knowledge/products/` |
| `knowledge-base.txt` | Voice agent reference — source of truth for product info | `enchantents-roi-planner/` |
| `pricing/` | BOM CSV, product codes, pricing spreadsheets | `business-knowledge/pricing/` |
| `competition/` | Exclusive Tents, FDomes, Eco Structures, Crossover Lodge teardowns | `/Users/Shared/nomadixgear/competition/` |

### Company & Legal
| File | Purpose | Source |
|------|---------|--------|
| `company-legal-info.md` | RFC, legal entity, bank details, address, usage guidelines | `/Users/Shared/nomadixgear/brand-assets/` |
| `logo.png` / `logo.svg` | FIN_LOGO (official logo) | `/Users/Shared/nomadixgear/brand-assets/` |
| `contracts/` | Contract templates | `/Users/Shared/nomadixgear/contracts/` |

### Email & Outreach Intelligence

**Outreach sender email:** `jairo@enchantents.com` (corrected by Jai 2026-05-17).

| File | Purpose | Source |
|------|---------|--------|
| `email-style-analysis.md` | AI vs human email analysis, competitor email styles, discount strategy | `business-knowledge/` |
| `competitive-analysis.md` | Competitor teardowns with pricing + positioning | `business-knowledge/` |
| `aurora-show-emails/` | 5 email draft templates (casual, problem-solver, storyteller, straight-shooter, hybrid) + decision tree | `/Users/Shared/nomadixgear/clients/aurora-show/` |
| `outreach-drafts/` | Draft outreach emails | `/Users/Shared/nomadixgear/outreach-drafts/` |

### Outreach Tracking Protocol (Canonical — multi-agent safe)

**These files are the source of truth for live Enchantents outreach state:**

| File | Role |
|------|------|
| `outreach/thread-tracker.json` | Canonical machine-readable mailbox-backed state: replies, bounces, OOOs, stop-contact, sent-awaiting-reply |
| `outreach/thread-tracker.md` | Human-readable view of the same live thread state |
| `tasks.md` | Canonical business decisions and pipeline status for what to do next |
| `outreach/outreach-sop.md` | **Canonical outreach SOP** — read before any email work |
| `outreach/drafts/*.md` | Draft content only. Header status is advisory and must never override the tracker or tasks registry |

**Hard rules for any agent touching outreach:**
- Read `tasks.md` and `outreach/thread-tracker.md` before touching any draft.
- Treat `thread-tracker.json` as the final authority for whether something was sent, bounced, replied, or should be suppressed.
- `ENC-001` to `ENC-021` are reserved for lead IDs only. Do not reuse them for batch tasks or meta-work.
- Duplicate draft sets must be explicitly labeled and quarantined. As of 2026-05-25: `ENC-015`, `ENC-016`, and `ENC-017` are quarantined duplicates of live thread histories `ENC-007`, `ENC-005`, and `ENC-006`.
- Never resend from a stale draft header alone.
- If mailbox reality and a draft file disagree, mailbox reality wins.

### Lead Routing Boundary

- Do **not** mix glamping/commercial tent leads into AIwithJai lead systems by default.
- A glamping lead only moves into an AIwithJai pipeline when one of these is true:
  1. it is clear they will not buy glamping tents, **or**
  2. there is a verified large operational pain point where AIwithJai is the better offer.
- Until then, Enchantents and AIwithJai remain separate pipelines, separate tasks, and separate tracking systems.

### Client & Sales Pipeline
| File | Purpose | Source |
|------|---------|--------|
| `social-proof.md` | **Reusable social proof snippets** for articles, emails, proposals — verified from Zoho Books | `brand-assets/social-proof.md` |
| `leads/` | Lead files (Luna Mar, Vida Mia, etc.) | `/Users/Shared/nomadixgear/leads/` |
| `quotes/` | Client quotes | `/Users/Shared/nomadixgear/quotes/` |
| `clients/` (top-level) | Full client files with proposals, follow-ups, market research | `/Users/Shared/nomadixgear/clients/` |
| `qatar-clients/` | Qatar market clients | `/Users/Shared/nomadixgear/qatar-clients/` |

### Marketing & Content
| File | Purpose | Source |
|------|---------|--------|
| `business-assets/` | Instagram strategy, content calendar | `/Users/Shared/nomadixgear/business-assets/` |
| `docs/` | Website page briefs, product reclassification proposal, hosting page rewrite | `/Users/Shared/nomadixgear/docs/` |
| `tent-images/` | Product photos | `/Users/Shared/nomadixgear/brand-assets/tent-images/` |
| `content-calendar-30-days.md` | 30-day Instagram content calendar | `business-assets/instagram/` |
| `mexico-showrooms.md` | Mexico showroom locations | `agents/research-agent/` |
| `subreddit-intelligence.md` | Reddit community mapping, engagement playbook, competitor presence, content ideas | Research 2026-05-12 |

### Additional Intelligence
- `../nomadixgear/product-intelligence.md` — Material tiers, model specs, Enchantents vs NomadixGear comparison
- `../evergreen.md` — Shared product line, production infrastructure, company info
- `examples/` — Example proposals and documents
- `admin/` — Admin templates

---

## Current State

### What's Working
- [x] Content factory produced 3 validated blog triplets on 2026-05-25 (9 PM silence check, 30-day high-season maintenance reset, idle-lawn hotel investment case)
- [x] Content factory produced 3 validated blog triplets on 2026-05-24 C (12-bolt wet-season hardware audit, 90-minute hotel installation route walk, 4-corner post-storm tension reset)
- [x] Content factory produced 3 validated blog triplets on 2026-05-24 B (runoff test for weather resistant outdoor accommodation, 1-inch level rule for modular glamping structures, 3-stake marker plan for foundation-free glamping)
- [x] Content factory produced 3 validated blog triplets on 2026-05-24 (breakfast-upsell investment, 6 AM check-in-safe installation schedule, $9,600 overtime efficiency system)
- [x] Content factory produced 3 validated blog triplets on 2026-05-23 (Tuesday-night retreat weeks, peak-season hotel installation, staff-training refund script)
- [x] Content factory produced 3 validated blog triplets on 2026-05-22 C (wedding-buyout business model, extreme-weather audit, 2 AM heat-complaint climate-control plan)
- [x] Content factory produced 3 validated blog triplets on 2026-05-22 B (20% overrun ROI calculation, sunrise climate-control swing, automation-trap operations piece)
- [x] Content factory produced 3 validated blog triplets on 2026-05-22 (foundation-free brownfield launches, 11 PM staff-call guidebook, hotel-softness business model)
- [x] Content factory produced 3 validated blog triplets on 2026-05-18 B (2-zone climate control, 90-day maintenance calendar, side-rain waterproof test)
- [x] Content factory produced 3 validated blog triplets on 2026-05-17 B (wind anchoring, acoustic comfort gap, guest recovery SOP)
- [x] Content factory produced 3 validated blog triplets on 2026-05-17 (62% profit margin scorecard, 15-minute climate control audit, $12 turnover cost leak)
- [x] Content factory produced 3 validated blog triplets on 2026-05-15 B (70% modular expansion trigger, $7,500 drainage mistake, 10-point turnover checklist)
- [x] Content factory produced 3 validated blog triplets on 2026-05-15 (spare-parts maintenance, 48-hour site survey, $120 ADR ROI calculation)
- [x] Content factory produced 3 validated blog triplets on 2026-05-14 D (linen operations, coastal salt-air durability, service access installation)
- [x] Content factory produced 3 validated blog triplets on 2026-05-14 B (storm reset plan, bathroom module installation sequencing, 12-month profit margin pilot)
- [x] Content factory produced 3 validated blog triplets on 2026-05-14 (staff training operations, climate control mistakes, hotel glamping investment)
- [x] Content factory produced 3 validated blog triplets on 2026-05-13 (maintenance requirements, 10-year durability test, 14-day quick installation plan)
- [x] ROI calculator deployed on Vercel
- [x] Enchantents WordPress triplet publisher patched for Elementor-matching fonts, clean semantic HTML, silo categories, and ROI iframe placeholders (`scripts/content/enchantents-publisher.py`)
- [x] Tier 1 resort developer targets identified (7 companies)
- [x] Brand voice + ICP profiles documented
- [x] Yucatan/QR prospect pipeline built: 28 leads scraped, 27 enriched, 18 outreach-ready
- [x] LinkedIn research completed for 6 HOT prospects via Playwriter
- [x] Zoho Books data accessible via mcporter for client proof verification
- [x] **Full Zoho Books client analysis complete** — 400+ paid invoices mapped to 80+ unique clients across 3 pages. Client-to-project corrections applied (Destino Mio, Xakluum, Holos, Fuego Atitlan, The Nest)
- [x] Bigin CRM integration working (Contact + Deal creation)
- [x] SMTP sending script built (pending connection fix)
- [x] 6 personalized cold emails drafted for HOT prospects (asuntos aprobados)
- [x] b2b-cold-outreach skill created (brand-agnostic, reusable pipeline)

### What's In Progress
- [ ] Send 6 hot prospect emails
- [ ] Push remaining leads to Bigin CRM
- [ ] Create 3-touch follow-up sequence for non-responders
- [ ] Write remaining cold emails (12 Yucatan/QR + Bigin existing contacts)

### What's Not Started
- [ ] ROI calculator prominent placement on website
- [ ] LinkedIn content machine for glamping B2B vertical
- [ ] ~~GatherGrounds Resorts outreach (80 tents opportunity)~~ → Touch 1 drafted 2026-05-15, awaiting Jai approval

---

## Zoho Books Client Data (Verified, May 2026)

**400+ paid invoices, 3 pages (200/page), spanning ~2017–2026.**
**~$8.75M MXN + ~$306K USD in verified paid revenue.**

### Client-to-Project Mapping (Corrected)

| Zoho Name | Real Project | Notes |
|-----------|-------------|-------|
| LJS Chichikan | LJS Chichikan, Valladolid Yucatan | #1 client, 14 inv, $8.75M MXN. 34 units installed (confirmed via Lorenzo Fluxa testimonial) |
| Operadora Soagab | **Destino Mio** (Gabriel Bejar, Tulum) | Mapped 2026-05-11. 5 inv, $17,113 MXN + extra $63K in 2026 invoices |
| Lorena Martinez | **Xakluum Glamping** | Mapped 2026-05-11. 6 inv, $15,889 MXN paid |
| Ian Michael Hebert ($108K USD) | **Holos Retreat Center** (Diamante Valley, Costa Rica) | Mapped 2026-05-11. 16 inv, $108K USD. Makto, Maktun, Octagome tents |
| Brieuc Penault ($393K MXN) | **Fuego Atitlan** Eco-Hotel (Guatemala) | Mapped 2026-05-11. 2 inv, $393K MXN. Found via LinkedIn (founder/host) |
| Juan Pablo Barahona ($138K USD) | **The Nest Costa Rica** | Mapped 2026-05-11. 3 inv, $138K USD. Octagomes, Zoltans, Decagomes. 555+ acres, Diamante Valley |
| Nicolas Caesar Rotundo ($91K USD) | **Finca Tierras** (Diamante Valley) | Mapped 2026-05-11. 7 inv across MXN + USD. Repeat buyer |

### Top 50 Clients by Volume

**Tier 1 — Major Installations (>$500K MXN or >$50K USD)**

| Client | Volume | Type | Location |
|--------|--------|------|----------|
| LJS Chichikan (Lorenzo Fluxa) | $8.75M MXN | 34 units | Valladolid, Yucatan |
| Ivan Davydov | $1.2M MXN | Multiple inv | — |
| Juan Pablo Barahona / The Nest | $138K USD | 3 inv | Diamante Valley, Costa Rica |
| Habitas | $962K MXN (12+ inv) | Multiple locations | Bacalar, Tulum, global |
| Nicolas Rodriguez | $561K MXN | Multiple inv | — |
| Carlos Nuñez | $530K MXN (2 inv) | — | — |
| Operadora Soagab / Destino Mio | $546K MXN (5 inv) | Tulum project | Tulum |
| Lorena Martinez / Xakluum | $544K MXN (6 inv) | Glamping project | — |
| Brieuc Penault / Fuego Atitlan | $393K MXN (2 inv) | Eco-hotel | Guatemala |
| Laurent | $522K MXN (4 inv) | — | — |
| Mayakan | $491K MXN (3 inv) | — | — |

**Tier 2 — Mid-Volume ($100K-$500K MXN)**

| Client | Volume | Notes |
|--------|--------|-------|
| Ian Michael Hebert / Holos ($108K USD) | $174K MXN (16 inv) + $108K USD | Many small payments + one large $70K invoice |
| Laura Rodriguez | $562K MXN (2 inv, 1 voided) | — |
| Dror Ashuah | $758K MXN (2 inv) | — |
| Leleque S de RL de CV / AZULIK | $558K MXN (3 inv) | 1 overdue $362K |
| Carlos Alvear / Yolitia Wellness | $301K MXN (3 inv) | — |
| Ignacio Quiroga | $247K MXN (2 inv) | — |
| Paledora selva | $191K MXN (1 inv) | — |
| Dori Cohen | $174K MXN (2 inv) | — |
| Kareen Kohn / Nomadixgear (internal) | $67K MXN (43 inv) | Mostly draft - internal Nomadixgear reselling |
| Papaya Playa | $295K MXN (7 inv) | — |

**Tier 3 — Notable International ($USD)**

| Client | Volume | Project |
|--------|--------|---------|
| Juan Pablo Barahona | $138K USD | The Nest, Costa Rica |
| Ian Michael Hebert | $108K USD | Holos, Costa Rica |
| Sun Yaweh | $77K USD (5 inv) | — |
| Nicolas Caesar Rotundo | $91K USD (7 inv) | Finca Tierras, Costa Rica |

### Verified Social Proof for Outreach

**Use these in cold emails. NEVER invent quantities or locations.**

- **Habitas**: Multiple locations (Bacalar confirmed). 12+ paid invoices. We installed inner roofs in their palm cabins. Do NOT claim we sold them tents.
- **LJS Chichikan** (Valladolid, Yucatan): 34 units installed. $8.75M MXN investment. Lorenzo Fluxa gives 7/10 on video testimonial. Best Latin American reference
- **Destino Mio** (Tulum): Operadora Soagab. Active 2026 project. 5 invoices paid + extra $63K in 2026
- **The Nest** (Diamante Valley, Costa Rica): Juan Pablo Barahona. Octagomes, Zoltans, Decagomes. 555+ acre private sanctuary
- **Holos** (Diamante Valley, Costa Rica): Ian Michael Hebert. Makto, Maktun, Octagome designs
- **Fuego Atitlan** (Guatemala): Brieuc Penault. Eco-hotel on Lake Atitlan

### Currency Split

- **MXN invoices**: Majority of Mexican clients (LJS Chichikan, Habitas, Destino Mio, Xakluum, etc.)
- **USD invoices**: Foreign buyers, primarily Costa Rica and US-based (The Nest, Holos, Finca Tierras, Sun Yaweh)
- **International presence**: Mexico (primary), Costa Rica (growing — 3+ projects in Diamante Valley alone), Guatemala (Fuego Atitlan)

### Overdue Accounts (Actionable)

| Client | Amount | Project | Since |
|--------|--------|---------|-------|
| AZULIK (Leleque) | $3,616 MXN | Hotel project | 2021-05 |
| Taj Savitri | $1,710 MXN | — | 2022-04 |
| Ian Michael Hebert | $184 MXN | Holos (small balance) | 2022-06 |
| Operadora Soagab | $321 MXN | Destino Mio (small balance) | 2021-11 |

---

## Blog Visual Requirements (Critical for Publisher)

**Title Presentation Rules (Jairo feedback 2026-05-18):**
- The article title must sit on a **dark background** (`#3E2727` or rich brown overlay) to create strong contrast with the top menu bar and the title text.
- Title font must be **bold/thick** — use `font-weight: 700` or `900` (Cormorant Garamond). Current `font-weight: 500` is too thin and hard to read.
- Title should have generous top padding/margin to separate it visually from the navigation.
- These rules must be enforced in `enchantents-publisher.py` BLOG_CSS and in DESIGN.md.

**Memory Note:** These are now canonical brand intelligence. All future articles must pass visual review against these rules before final publish.

## Key Decisions

| Decision | Rationale | Date |
|----------|-----------|------|
| Two segments: A (resort developers) + B (smaller operators) | Different pitch, different tools | 2026-04-23 |
| Segment A pitch: portfolio scale, delivery, custom, local advantage | They know ROI already | 2026-04-23 |
| Segment B pitch: ROI calculator, phased delivery, education content | They get scared at price | 2026-04-23 |
| Modular village system = killer feature for commercial | Operators grow from 10 to 50 units | 2026-04-23 |
| Yucatan/QR = Segment B territory (smaller operators) | Pitch ROI, phased delivery, local references | 2026-05-09 |
| HOT prospects need personalized pain-point subjects under 40 chars | Generic subjects ignored on mobile | 2026-05-09 |
| Mexican Spanish only (no voseo), no em dashes, human-typed tone | AI slop detected immediately by hoteliers | 2026-05-09 |
| ALWAYS verify client data from Zoho Books before using in emails | Never assume or invent - Jairo's hard rule | 2026-05-09 |
| mcporter is the only way to access Zoho Books/Bigin | `ZohoBooks_list_invoices`, `ZohoBooks_get_invoice`, `ZohoBooks_list_items` | 2026-05-09 |
| STOP after subject lines for approval before writing body | If they don't open, nothing else matters | 2026-05-09 |
| Product description for Mexico hotels: "carpa de glamping de lujo" + materials | NOT "estructura modular" - be specific: lona acrílica 300gr, acero galvanizado, hilo Tenara, 5 años garantía | 2026-05-09 |
| Social proof = Habitas Bacalar, LJS Chichikan Valladolid (14 facturas), Destino Mío Tulum (2026) | Verified in Zoho Books - don't invent models or quantities | 2026-05-09 |
| Read `outreach/outreach-sop.md` before touching any outreach | One SOP replaces `outreach-rules.md`, `3-touch-sequence.md`, `SKYE-HANDOFF.md` — no more scattered rules | 2026-06-07 |
| Outreach follows 5-touch cadence (expanded from 3) | Shields principle 4: most replies come on touch 3-4 | 2026-06-07 |
| Warm-call within 5 minutes of positive reply (not another email) | Shields principle 5: calls convert, back-and-forth emails kill deals | 2026-06-07 |
| Track opens/replies/positive-replies per campaign separately | Shields principle 6: what gets measured gets optimized | 2026-06-07 |

---

## Outreach Targets (Tier 1 -- Resort Developers)

| Company | Status | Contact | Notes |
|---------|--------|---------|-------|
| GatherGrounds Resorts | Not contacted | whinfo@gathergroundsresorts.com / (989) 634-9782 | Adding 80 tents NOW |
| Under Canvas (Hyatt) | Not contacted | Dirk Bekkering (VP Design), info@undercanvas.com | Expanding: Yosemite, White Mountains, Michigan |
| Collective Retreats (Outdoorsy) | Not contacted | 720-712-2447, collectiveretreats.com/development-2/ | 3 new properties, $46.3M raised |
| AutoCamp | Not contacted | Tim Trauth (Real Estate/Dev) via LinkedIn | Design-forward, multiple US locations |
| Trailborn (Marriott Outdoor) | Not contacted | Ben Weinberg (Co-CEO) via LinkedIn | New brand = no locked vendors |
| Huttopia | Not contacted | Margaux Bossanne (Product & Dev NA) via LinkedIn | French chain expanding NA |
| Postcard Cabins / Getaway (Marriott) | Not contacted | Jon Staff (Founder) via LinkedIn | $300M raised, 30 locations |

### Tier 2
- Kosmos Resort (Colorado) -- 20 planned villas
- BWH Hotels WorldHotels Backdrop -- new glamping brand 2026
- Ben Wolff -- independent developer, $50M in landscape resorts

---

## Email Outreach Rules (Hard-Won, May 2026)

### Product Description Rules
- **DO say**: "Carpa de glamping de lujo" / "cabaña de glamping premium"
- **DO say**: "Lona acrílica premium 300gr/m²" + "estructura de acero galvanizado" + "hilo Tenara grado yate" + "5 años de garantía"
- **DO say**: Specific model names (Hexagome, Octagome, Decagome, Pentagome, Tatun, Dakini)
- **DO NOT say**: "Estructura modular de alta gama" (doesn't mean anything to a hotelier)
- **DO NOT say**: "Geometric structure" or "sacred geometry" (B2C language, not B2B)
- **DO NOT describe what it's NOT**: "No son carpas safari" - only describe what it IS

### Social Proof Rules
- **Primary source**: `brand-assets/social-proof.md` — structured, ready-to-use snippets for articles/emails/proposals
- **Raw audit data**: Zoho Books Client Data section below (internal, full detail)
- **NEVER** invent model names, quantities, or locations — verify in Zoho Books first
- **Zoho Books verification flow**: `npx mcporter@latest call 'zoho-bigin.ZohoBooks_list_invoices' --config [config] 'query_params={"organization_id":"2738724","per_page":"200","customer_name":"[name]"}'`
- **Get line items**: `npx mcporter@latest call 'zoho-bigin.ZohoBooks_get_invoice' --config [config] 'path_variables={"invoice_id":"[id]"}' 'query_params={"organization_id":"2738724"}'`

### Email Structure Rules
| Rule | Why |
|------|-----|
| Asunto <40 chars, punto de dolor específico | Mobile-first, hoteliers check email on phone |
| Asunto primero se aprueba antes de escribir el body | Si no abren, nada más importa |
| Abrir con referencia al punto de dolor (números, datos) | Demuestra que investigaste |
| Segundo párrafo: qué ofrecemos con materiales específicos | El producto debe quedar claro |
| Tercero: prueba social verificada | No inventar, usar Zoho Books |
| CTA suave: "¿Te interesa ver?" o "¿Te muestro números?" | No vender en primer contacto |
| Mexicano estándar (tú, no vos) | No usar voseo argentino/uruguayo |
| Sin em dashes (—) | Delata contenido generado por AI |
| Sonar humano, como mensaje de WhatsApp | No copy de marketing |
| Firmar solo nombre + website | No apellido, no cargo |

### Sending Rules
- From: jairo@nomadixgear.com
- SMTP: mail.enchantents.com:465, creds in /Users/Shared/nomadixgear/.env
- Rate limit: 5s entre envíos
- Log every send to: outreach/sent/tracking.csv
- After send: create Contact + Deal in Bigin CRM

---

## Pitch Playbooks

### Segment A (Established Resort Developers)
They know ROI. Pitch: reliability, scale, custom capabilities, delivery speed, local/regional advantage vs European/Asian suppliers, durability data, installation support.

### Segment B (Smaller Operators / First-Timers)
They get scared at price. Push: ROI calculator, phased delivery, education content, case studies.

---

## Content Production Log

| Date | Update |
|------|--------|
| 2026-05-24 | Content factory cron run generated 3 passing blog triplets: 5-bucket runoff test for weather resistant outdoor accommodation, 1-inch level rule for modular glamping structures, and 3-stake marker plan for foundation-free glamping. Used 3 NotebookLM notes queries. Files saved under `/Users/Shared/clawd/newsletter/brands/enchantents/content/03-production/blog/`. |
| 2026-05-23 | Content factory cron run generated 3 passing blog triplets: delivery-access check for quick installation glamping tents, 90-second arrival test for luxury camping guest comfort, and glamping business operations fix for repeat 11 pm staff calls. Used 4 NotebookLM notes queries. Files saved under `/Users/Shared/clawd/newsletter/brands/enchantents/content/03-production/blog/`. |
| 2026-05-23 | Content factory cron run generated 3 passing blog triplets: Tuesday-night retreat weeks, peak-season hotel glamping installation, and staff-training refund script. Files saved under `/Users/Shared/clawd/newsletter/brands/enchantents/content/03-production/blog/`. |
| 2026-05-17 | Content factory cron run generated 3 passing blog triplets: wind anchoring for durable glamping tents, 30-decibel luxury camping guest comfort gap, and 48-hour glamping business operations guest recovery SOP. Files saved under `/Users/Shared/clawd/newsletter/brands/enchantents/content/03-production/blog/`. |
| 2026-05-16 | Content factory cron run generated 3 passing blog triplets: shoulder-season glamping business model gap, 6 inch luxury camping guest comfort mistake, and 20 minute glamping business operations log. Files saved under `/Users/Shared/clawd/newsletter/brands/enchantents/content/03-production/blog/`. |
| 2026-05-16 | Content factory cron run generated 3 passing blog triplets: group retreat glamping ROI calculation, rainy season durable glamping tents inspection, and 3 degree luxury camping guest comfort gap. Files saved under `/Users/Shared/clawd/newsletter/brands/enchantents/content/03-production/blog/`. |
| 2026-05-15 | Content factory cron run generated 3 passing blog triplets: glamping tent maintenance reserve, guest privacy spacing, and 72-hour installation preassembly check. Files saved under `/Users/Shared/clawd/newsletter/brands/enchantents/content/03-production/blog/`. |

---

## Next Session Start Here

**Email status:** 6 emails drafted for HOT prospects (asuntos aprobados, bodies pending final Jairo review). SMTP connection broken (127.0.0.1:465 refused).

### Immediate Next Steps
1. **Fix SMTP** - verify jairo@nomadixgear.com credentials in /Users/Shared/nomadixgear/.env, test connection
2. **Send 6 HOT emails** - use node scripts/send-sequence.mjs once SMTP works
3. **Push remaining leads to Bigin** - node scripts/push-to-bigin.mjs (1 new synced, 18 skipped as already done)
4. **Wait 3-4 days** for replies before follow-up sequence
5. **Document reply patterns** in this evergreen + learnings.md

### Broader Pipeline
- **GatherGrounds Resorts** - adding 80 tents NOW. Draft personalized email + proposal (was Priority 1 before Yucatan/QR pivot)
- **Under Canvas** - Dirk Bekkering, expanding 3 locations
- **Collective Retreats** - call 720-712-2447, has dev partner form
- **Yucatan/QR WARM leads** - 4 leads with decision makers but no verified pain points - need more research before outreach
- **LinkedIn follow-up** for HOT leads without emails (need alternative contact method)

### Tools Reference
| Tool | Command |
|------|---------|
| Zoho Books invoices | `mcporter call 'zoho-bigin.ZohoBooks_list_invoices'` |
| Invoice details | `mcporter call 'zoho-bigin.ZohoBooks_get_invoice' path_variables={"invoice_id":"..."}` |
| Product catalog | `mcporter call 'zoho-bigin.ZohoBooks_list_items'` |
| Bigin CRM push | `node scripts/push-to-bigin.mjs [--dry-run]` |
| Send emails | `node scripts/send-sequence.mjs [--dry-run]` |
| mcporter config | `/Users/clawdbot/clawd/config/mcporter.json` |
| SMTP creds | `/Users/Shared/nomadixgear/.env` |
| Enriched leads | `sources/exports/enriched-leads.json` |
| Prospecting root | `businesses/nomadixgear-sa/enchantents/prospecting/` |

---

## Funnels

See `funnels/` directory for full funnel documentation.

| ID | Funnel | File | Status | Priority |
|----|--------|------|--------|----------|
| A | Cold email → discovery call | `funnels/enc-cold-email-to-call.md` | building | HIGH |
| B | Website visitor → inquiry | `funnels/enc-website-to-inquiry.md` | building | MED |
| C | SEO content → brand awareness | `funnels/enc-seo-content-to-brand.md` | building | LOW (long-term) |

---
