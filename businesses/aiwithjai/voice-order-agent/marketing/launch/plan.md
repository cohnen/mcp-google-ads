# Launch Plan: Voice Order Agent

## Overview
- **Launch type:** New product, no existing audience
- **Target date:** Week of July 7, 2026 (8 weeks from May 12)
- **Audience size:** Zero — building from scratch
- **Primary goal:** First 10 paying restaurant clients ($1,500-2,500 MRR)
- **Secondary goal:** Validate product-market fit with real users before scaling
- **ORB matrix:** <1,000 audience → Owned channels only (blog, email list, direct outreach)

## Positioning
- **One-line value prop:** "Your restaurant lost $75 today from missed phone orders. We stop the bleeding."
- **Launch angle:** First affordable ($149/mo) self-serve voice AI built for independent restaurants — not chains. No demo required. Bilingual from day one.
- **Target audience:** Owner-operators of 1-3 location independent restaurants, $500K-$3M revenue, high phone order volume

## Launch Strategy: Validation-Led

This is a B2B product selling to restaurant owners who don't know us. We can't launch to an audience we don't have. Strategy: **validate through direct outreach first, then use proof to fuel public launch.**

---

## Week-by-Week Timeline

### WEEK 1-2 (May 12-25): Foundation + Outreach Engine

**Goal:** Outreach engine running, first conversations scheduled

**Actions:**
- [ ] Build Google Maps scraping pipeline (Python script: query "restaurants" in target metros, extract: name, phone, rating, review count, cuisine, address)
- [ ] Qualify leads: 4+ stars, 50-500 reviews, independent (not chains), high phone-volume cuisines (pizza, Chinese, Thai, Mexican, BBQ)
- [ ] Build cold outreach email sequence (3 emails using Angle 1 "Stop Bleeding $75/Day")
- [ ] Set up sending infrastructure (domain + email account for outreach)
- [ ] Build simple landing page: headline + calculator + email capture + "Get Started" CTA
- [ ] Target: 200 qualified leads scraped, first 50 outreach emails sent

**Outreach sequence:**
- Email 1: Pain — "How many calls did you miss during Friday's rush?"
- Email 2: Proof — Case study / stat (760% ROI, $94K recovered/year)
- Email 3: Offer — Free 14-day trial, no credit card, 15-min setup

**Landing page:**
- Hero: "Your Restaurant Lost $75 Today From Missed Phone Orders"
- Calculator: Input calls/day → see monthly loss
- CTA: "Start Free 14-Day Trial" or "Calculate Your Loss"

---

### WEEK 3-4 (May 26 - Jun 8): MVP + First 5 Beta Restaurants

**Goal:** Working MVP installed at 5 restaurants, collecting real data

**Actions:**
- [ ] Build voice AI MVP: answer calls, take orders, 1 POS integration (Toast OR Square)
- [ ] Set up bilingual (English + Spanish) voice
- [ ] Recruit 5 beta restaurants from outreach pipeline (free during beta)
- [ ] Install and monitor — daily check-ins with each restaurant
- [ ] Collect: call volume, orders taken, revenue recovered, error rate, owner feedback
- [ ] Continue outreach: 100+ emails/week, refine subject lines and copy based on response rates

**Beta success criteria:**
- 5 restaurants actively using it
- <5% order error rate
- Each restaurant recovering $500+ in missed orders during beta
- 3/5 owners willing to give a testimonial

---

### WEEK 4-6 (Jun 9-22): Proof Building + Content Engine

**Goal:** Case studies ready, content publishing started, email list growing

**Actions:**
- [ ] Write 2-3 case studies from beta restaurants (with real numbers)
- [ ] Record testimonial videos / quotes from beta owners
- [ ] Start SEO content engine:
  - Pillar: "Restaurant Phone Ordering Guide: Stop Losing $75/Day"
  - Cluster: "How Much Do Missed Calls Cost Restaurants?", "Best Phone Systems for Busy Restaurants", "AI Voice Agent vs. Hiring a Phone Person"
- [ ] Publish first blog posts on ai.withjai.com
- [ ] Build email nurture sequence (5 emails: pain → proof → demo → trial → urgency)
- [ ] Post in r/restaurant, r/RestaurantManagers (value-first, not promo)
- [ ] Target: 50+ email subscribers, 5+ blog posts published

**Content distribution:**
- X/Twitter threads using @AIwithJai (Jai's existing audience)
- Reddit value posts (not ads — share stats, answer questions)
- Facebook Restaurant Owners groups (after establishing presence)

---

### WEEK 6-7 (Jun 23 - Jul 6): Pre-Launch + Waitlist

**Goal:** Waitlist built, launch assets ready, Product Hunt prepared

**Actions:**
- [ ] Switch landing page to waitlist mode: "We're launching July 7. Join 50+ restaurants who stop losing $75/day."
- [ ] Create Product Hunt page (tagline, logo, demo video, screenshots)
- [ ] Prepare launch-day assets: demo video, screenshots, comparison page vs. Kea
- [ ] Write Product Hunt launch comment strategy (founder story, technical details)
- [ ] Set up pricing page: $149/mo Starter, $249/mo Busy, $449/mo Chain
- [ ] Build referral mechanic: "Refer a restaurant, both get 1 month free"
- [ ] Target: 100+ waitlist signups, 5+ Product Hunt supporters lined up

---

### WEEK 8 (Jul 7): Launch Week

**Goal:** Maximum visibility, first paying conversions

**Launch Day (Monday Jul 7):**
- [ ] Open self-serve signups (no more waitlist)
- [ ] Product Hunt launch (12:01 AM PST)
- [ ] X/Twitter launch thread (Jai's personal account, angle: "I built this because...")
- [ ] Email waitlist: "We're live. Your 14-day free trial starts now."
- [ ] Reddit post in r/smallbusiness, r/Entrepreneur (value-first, soft launch mention)
- [ ] Blog post: "Why I Built a Voice AI for Independent Restaurants"
- [ ] Monitor all channels, respond to every comment within 30 minutes

**Launch Week (Tue-Fri):**
- [ ] Daily Product Hunt engagement
- [ ] Post behind-the-scenes on X: beta results, restaurant stories
- [ ] Follow up with every waitlist signup that hasn't converted
- [ ] A/B test subject lines on outreach emails
- [ ] Target: 50 trial signups, 5+ paid conversions by Friday

---

## Channel Strategy (ORB)

### Owned Channels (PRIMARY — we control these)
| Channel | Action | Date |
|---------|--------|------|
| Landing page | Build with calculator + CTA | Week 1 |
| Blog (ai.withjai.com) | Publish 5+ SEO articles | Weeks 4-6 |
| Email list | Build from landing page + outreach | Weeks 1-8 |
| Case studies | Write 2-3 from beta restaurants | Week 4 |
| Product Hunt listing | Prepare and launch | Week 8 |

### Rented Channels (SECONDARY — build presence)
| Channel | Action | Date |
|---------|--------|------|
| X/Twitter (@AIwithJai) | Launch thread + ongoing value posts | Week 8+ |
| Reddit r/restaurant | Value-first posts, not promo | Weeks 4+ |
| Reddit r/smallbusiness | Launch announcement | Week 8 |
| Facebook restaurant groups | Build presence slowly | Weeks 4+ |

### Borrowed Channels (TERTIARY — leverage others' audiences)
| Channel | Action | Date |
|---------|--------|------|
| POS vendor partnerships | Toast/Square marketplace listing | Week 6+ |
| Restaurant consultant referrals | Outreach to 10 consultants | Week 4 |
| Industry publications | Pitch story to Restaurant Business, QSR Magazine | Week 7 |
| Podcast appearances | Restaurant/tech podcasts | Week 6+ |

---

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Week 1-2: Leads scraped | 200+ | Google Maps scraper output |
| Week 1-4: Outreach emails sent | 400+ | Email platform analytics |
| Week 1-4: Email response rate | 8-12% | Email platform analytics |
| Week 1-4: Discovery calls booked | 15-20 | Calendar tracking |
| Week 3-4: Beta restaurants | 5 | CRM |
| Week 4: Revenue recovered per beta | $500+ | Voice AI dashboard |
| Week 6: Waitlist signups | 100+ | Landing page analytics |
| Week 6: Email subscribers | 50+ | Email platform |
| Week 8: Product Hunt upvotes | 100+ | Product Hunt |
| Week 8: Trial signups | 50 | Product analytics |
| Week 8: Paid conversions | 5-10 | Stripe |
| Week 8: MRR | $1,500-$2,500 | Stripe |
| Month 3 MRR target | $10,000 | Stripe |

---

## If Launch Stalls

| Signal | Trigger | Response |
|--------|---------|----------|
| Low email response (<5%) | After 200+ emails | Switch to Angle 3 ("Hire an employee for $6/day"). Test different subject lines. Try calling during rush (if they don't answer, that IS the demo). |
| Beta restaurants < 3 by Week 4 | Not enough interest from outreach | Go in-person to local restaurants. Offer to install for free. Lower commitment: "Just try it for a Friday rush." |
| Product Hunt < 50 upvotes | Low launch day visibility | Shift to direct outreach as primary. Product Hunt is bonus, not core strategy for B2B restaurants. |
| Trial-to-paid < 10% | Users try but don't convert | Interview every churned trial. Likely issues: setup friction, voice quality, POS integration gaps. Fix the product before scaling outreach. |
| No case studies by Week 6 | Beta restaurants not seeing results | Focus on 1-2 restaurants and make them wildly successful. Depth over breadth. |

---

## Post-Launch (Weeks 9-12)

- [ ] Start charging all beta users (grace period ends)
- [ ] Launch referral program (1 free month per referral)
- [ ] Apply to Toast/Square app marketplaces
- [ ] Publish "Voice Order Agent vs Kea" comparison page
- [ ] Launch Spanish-language landing page and campaign
- [ ] Begin SEO authority building (2 posts/week)
- [ ] Scale outreach to 200 emails/week with refined copy
- [ ] Target: 25 paying restaurants by end of Week 12 ($5K+ MRR)
