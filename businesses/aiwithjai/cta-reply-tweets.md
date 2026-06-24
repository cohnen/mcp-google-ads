# CTA Reply Tweets — AI Employee Setup ($999)

> **Purpose:** Short reply tweets to plug under relevant X posts (yours or others). Each tests a different pain angle. Link goes in the reply TO the reply (2nd level). Never put links in the CTA tweet itself.
> **Target link:** ai.withjai.com/ai-employee/ (with UTM — see below)
> **Rule:** Never say "audit", "agent", "tokens", "credits", "time saved". Say "employee", "live", "working", "unlimited", "revenue".

## UTM tagging (mandatory)

Every CTA reply link MUST include UTM parameters so the weekly analytics script can trace revenue back to the post that generated it.

**Format:**
```
https://ai.withjai.com/ai-employee/?utm_source=x&utm_medium=reply&utm_campaign={pain_angle}&utm_content={parent_tweet_id}
```

**Parameters:**
| Param | Value | Example |
|---|---|---|
| `utm_source` | Always `x` | `x` |
| `utm_medium` | Always `reply` | `reply` |
| `utm_campaign` | Pain angle from taxonomy | `follow_up_gap`, `hiring_problem`, `47k_warning`, `time_thief`, `tech_stack_cemetery`, `context_black_hole` |
| `utm_content` | Parent tweet ID (the post this CTA replies to) | `2053864493168386136` |

**Example:**
```
https://ai.withjai.com/ai-employee/?utm_source=x&utm_medium=reply&utm_campaign=follow_up_gap&utm_content=2053864493168386136
```

This lets us trace: which tweet → which pain angle → which click → which Stripe payment.

---

## Pain Angle 1: The Follow-Up Gap (lost deals)

**Hook:** Deals dying in inboxes.

> I see this constantly. The deal doesn't go to the best pitch. It goes to the fastest follow-up.
>
> I build AI employees that follow up with every lead in under 60 seconds. Connected to your email, CRM, calendar. Running 24/7.
>
> Your first one goes live by Thursday.
>
> Link ↓

**When to use:** Reply to posts about sales, follow-ups, CRM, lost deals, lead response time

---

## Pain Angle 2: The Hiring Problem (can't scale headcount)

**Hook:** Need another hire but can't justify the salary.

> Most businesses I talk to don't need another employee. They need the work done.
>
> I build AI employees. $999 setup. Live in 48 hours. Connected to your tools. No salary, no benefits, no training period.
>
> It follows up, schedules, tracks, coordinates. 24/7.
>
> Link ↓

**When to use:** Reply to posts about hiring struggles, team bandwidth, burnout, scaling

---

## Pain Angle 3: The $47K Warning (loss aversion)

**Hook:** Wrong AI investment costs more than no AI.

> I've seen businesses drop $47K on the wrong AI tools. Dashboards nobody opens. Automations that break weekly.
>
> $999 gets you an AI employee that actually works. Built for your specific business. Live in 48 hours. If it doesn't save you 10+ hours in week 1, full refund.
>
> Link ↓

**When to use:** Reply to posts about AI tool fatigue, wasted money on tech, failed implementations

---

## Pain Angle 4: The Time Thief (operational overload)

**Hook:** 3+ hours daily on work a machine should handle.

> If your decision-makers spend 3+ hours a day on email, scheduling, follow-ups, and tracking tasks — that's not a job. That's a machine's job.
>
> I build AI employees that handle all of it. Connected to your stack. Running 24/7. $999, live by Thursday.
>
> Link ↓

**When to use:** Reply to posts about burnout, being overwhelmed, inbox zero, productivity, "there aren't enough hours"

---

## Pain Angle 5: The "AI Curious But Stuck" (implementation gap)

**Hook:** Everyone wants AI. Nobody can deploy it.

> "We want to use AI" is the most common sentence I hear from business owners.
>
> The gap between wanting AI and actually using it is massive. I close that gap in 48 hours. Custom AI employee, connected to your tools, doing real work by Thursday.
>
> $999 setup. Full refund if it doesn't deliver in week 1.
>
> Link ↓

**When to use:** Reply to posts about AI adoption, "where do I start with AI", ChatGPT use cases, AI for business

---

## Pain Angle 6: The Vertical-Specific (law firms)

**Hook:** Law firms hemorrhaging billable hours to admin work.

> Every hour your associates spend on follow-ups, scheduling, and case management is an hour they're not billing.
>
> I build AI employees for law firms. Demand letters, client intake, calendar management, deadline tracking. $999 setup, live in 48 hours.
>
> Link ↓

**When to use:** Reply to posts about legal tech, law firm operations, billable hours, legal AI

---

## Pain Angle 7: The Vertical-Specific (real estate)

**Hook:** Leads go cold in 5 minutes.

> A real estate lead goes cold in under 5 minutes. Most agents take hours to respond.
>
> I build AI employees that respond to every lead in 60 seconds. Auto-schedule showings. Track offers. Sync with your CRM. $999, live in 48 hours.
>
> Link ↓

**When to use:** Reply to posts about real estate leads, agent productivity, CRM, showing schedules

---

## Posting Protocol

1. **Find the right post** — sort by recent, look for complaints about follow-ups, hiring, AI confusion, burnout
2. **Reply with the CTA tweet** — match the angle to the complaint
3. **Reply to YOUR OWN reply** with the UTM-tagged link: `https://ai.withjai.com/ai-employee/?utm_source=x&utm_medium=reply&utm_campaign={pain_angle}&utm_content={parent_tweet_id}`
4. **The analytics script now auto-detects UTM-tagged links** — no manual tracking needed
5. **After 5+ tests, double down on the winner** — the weekly analytics report now includes revenue signals

## Pain angle → UTM campaign mapping

| Pain angle | `utm_campaign` value |
|---|---|
| Pain Angle 1: Follow-Up Gap | `follow_up_gap` |
| Pain Angle 2: Hiring Problem | `hiring_problem` |
| Pain Angle 3: $47K Warning | `47k_warning` |
| Pain Angle 4: Time Thief | `time_thief` |
| Pain Angle 5: AI Curious But Stuck | `ai_curious_stuck` |
| Pain Angle 6: Law Firm Vertical | `law_firm` |
| Pain Angle 7: Real Estate Vertical | `real_estate` |
