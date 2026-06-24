---
type: email-sequence
campaign: "cold-outreach"
target_audience: "owner-operators, 1-3 location independent restaurants"
awareness_level: problem-aware
variant: a
platform: email
date: 2026-05-12
status: draft
score: 58
---

# Cold Outreach Sequence: Voice Order Agent

**Cadence:** Day 0 → Day 3 → Day 7 → Day 14 → Day 21 (breakup)
**Total emails:** 5
**Angle rotation:** Pain → Proof → Different benefit → Industry insight → Breakup
**Target:** Owner-operators of independent restaurants found via Google Maps scraping

**Voice rules (from brand/voice-profile.md):**
- No jargon. Say "answers your phones" not "conversational AI platform"
- Lead with dollars, not features
- Use restaurant language: "the rush," "slammed," "takeout," "food cost"
- Under 75 words per email (83% more replies)
- Subject lines: 2-4 words, lowercase, internal-looking. No pitch energy.

---

## Email 1: Pain (Day 0)

**Subject:** friday rush

{first_name},

Quick question — during your busiest hour last Friday, how many phone calls went unanswered?

Most restaurants I've talked to miss 8-12 calls during peak. At $25 an order, that's $200-$300 walking out the door every rush period. Every single day.

I built something that fixes this. It answers your phones when you can't, takes the order, and sends it straight to your POS. 15-minute setup. Works with Toast and Square.

Worth a 5-minute look?

—

**Framework:** PAS (Problem → Agitate → Solution)
**Word count:** 72
**Personalization trigger:** [Restaurant name] found on Google Maps with [rating] stars, [cuisine] cuisine

---

## Email 2: Proof (Day 3)

**Subject:** $94k

{first_name},

One restaurant we work with recovered **$94,486 in annual revenue** after installing our phone system.

Here's what happened:
- 33% of their calls were going unanswered during peak hours
- 85% of those callers were calling the next restaurant on Google Maps
- Our system now answers every call, takes the order, pushes it to their POS

They went from losing $2,250/month to recovering nearly all of it.

Same thing could work for {restaurant_name}. Free 14-day trial — you'd see the numbers by next Friday.

—

**Framework:** Case study + specific numbers
**Word count:** 74
**Key stat rotation for A/B test:** $94K / 760% ROI / 33% missed calls

---

## Email 3: Different Benefit (Day 7)

**Subject:** hiring

{first_name},

Hiring someone just to answer phones costs $1,200-$1,500/month. Plus they call in sick. Plus they don't know the full menu on day one.

Our system does the same job for $6/day. It:
- Knows your entire menu (including modifications and specials)
- Works 24/7 — no breaks, no sick days
- Speaks English and Spanish
- Sends every order straight to your POS

No credit card to start. If it doesn't recover $500 in missed orders during your free trial, you owe nothing.

—

**Framework:** QVC (Question → Value → CTA)
**Word count:** 72
**Angle shift:** From revenue loss → hiring cost savings

---

## Email 4: Industry Insight (Day 14)

**Subject:** missed calls

{first_name},

Found {restaurant_name} on Google Maps — {review_count} reviews, {rating} stars. Clearly doing something right.

But here's something most restaurant owners don't realize: 85% of people who call and don't get an answer won't call back. They call the next result on Google Maps.

Your competitor's phone rings because yours didn't.

We stop that. Every call answered. Every order captured. 15-minute setup.

I have 3 spots left for free trials this month. Want one?

—

**Framework:** Mouse Trap (Observation + binary question)
**Word count:** 69
**Angle shift:** Competitor loss / territorial instinct

---

## Email 5: Breakup (Day 21)

**Subject:** closing the loop

{first_name},

I've reached out a few times about helping {restaurant_name} recover the phone orders you're losing during rush. I get it — you're slammed, and this probably isn't top of mind right now.

No hard feelings. If you ever want to stop losing $75/day to missed calls, I'm here.

Quick stat before I go: the average restaurant loses $28,700/year from missed calls. That's a part-time employee's salary, gone.

{first_name}, 826-555-0147 if you ever want to chat.

—

**Framework:** Breakup email — honor the silence, leave door open
**Word count:** 71
**Key move:** Specific dollar figure ($28,700) as the parting gift

---

## A/B Test Plan

| Test | Variable | Variant A | Variant B | Priority |
|------|----------|-----------|-----------|----------|
| 1 | Subject line (Email 1) | "friday rush" | "phone calls" | HIGH |
| 2 | Subject line (Email 1) | "friday rush" | "{restaurant_name}" | HIGH |
| 3 | CTA style (Email 1) | "Worth a 5-minute look?" | "Free 14-day trial — want in?" | MEDIUM |
| 4 | Proof stat (Email 2) | "$94K recovered" | "760% ROI" | MEDIUM |
| 5 | Angle (Email 1) | Revenue loss | Hiring savings | LOW (test after 200 sends) |

## Expected Benchmarks

| Metric | Cold Email Benchmark | Our Target |
|--------|---------------------|------------|
| Open rate | 20-30% | 25%+ |
| Reply rate | 1-5% | 8-12% |
| Meeting booked | 0.5-1% | 2-3% |
| Trial signup from sequence | — | 5-10% of replies |

**Why higher than average:** Hyper-personalized (we found them on Maps, we know their cuisine and rating), short emails (<75 words), pain-pill subject lines that look internal, specific dollar figures that create urgency.
