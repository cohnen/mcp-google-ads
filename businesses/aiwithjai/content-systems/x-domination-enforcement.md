# X Domination Enforcement System

> **Last updated:** 2026-06-01 (REVISED: auto-generation killed per Jairo. No auto-enqueue. Hand-crafted threads only, every thread approved before posting.)
> **Status:** Active — Enforcement layer guided by human quality gate
> **Goal:** Keep @AIwithJai X queue full, content fresh, performance tracked, conversion path firing

---

## The Problem

The 90-day X domination strategy exists as research. The queue exists as infrastructure.
What's missing is the **enforcement layer** — the automated system that guarantees execution instead of relying on ad-hoc manual effort.

**Without enforcement:**
- Queue goes dry after June 6
- Thread drafts get written when someone remembers
- No performance data driving content decisions
- $999 offer stays at $0 revenue

**With enforcement:**
- Queue never drops below 10 scheduled threads
- Threads auto-generate from kaizen research + blog content
- Performance feedback loop kills what doesn't work, doubles down on what does
- Every thread has a CTA path to /calc/ → email → $999 offer

---

## System Architecture

```
Kaizen Research (Tue/Fri crons)
  │
  ▼
Harper reviews latest kaizen (during active sessions)
  │  Selects #1 finding worth a thread
  │  Hand-crafts thread in Jairo's voice
  │  Presents for approval in Discord
  │
  ▼
Jairo approves (in-channel)
  │
  ▼
Harper enqueues thread
  │
  ▼
Queue Monitor (daily, 12:00 UTC)
  │  Checks queue depth only
  │  Alerts if < 10 scheduled — NEVER generates content
  │
  ▼
Posting Pipeline (Cron #164, 3x daily)
  │  13:30 / 17:30 / 22:30 UTC
  │  Posts next scheduled thread
  │
  ▼
Conversion Path
  Thread CTA → /calc/ → email capture → MailPoet sequence → $999 offer
```

---

## Phase 1: Content Production Pipeline

### Policy

**No auto-generated content. Every thread is hand-crafted by Harper and approved by Jairo before touching the queue.**

### Cadence

| Day | Output | Owner |
|-----|--------|-------|
| Tuesday 15:00 UTC | Kaizen Research Report (#142) | Cron (research only) |
| Friday 15:00 UTC | Kaizen Research Report (#143) | Cron (research only) |
| Ongoing | Review kaizen, hand-craft 1-2 threads, present for approval | Harper (active sessions) |
| Daily 12:00 UTC | Queue depth monitor — alert only, never generate (#180) | Cron (monitor only) |

### What Gets Queued

Only threads that pass ALL gates:

1. **Jairo read and approved it** in Discord
2. Voice matches — not template-bound, not formulaic
3. Hook is strong enough Jairo would stop scrolling
4. CTA drives to /calc/ with UTM parameters
5. No banned words, no em dashes, no AI slop patterns

---

## Phase 2: Queue Management

### Rules
- **Minimum queue depth:** 10 scheduled threads at all times
- **Warning threshold:** < 10 alerts @Jairo in Discord — Harper crafts new threads
- **Critical threshold:** < 5 alerts @Jairo with urgency
- **Max schedule window:** 14 days out (don't overschedule stale content)
- **NEVER auto-generate content.** Queue monitor checks depth only, alerts only.

### Queue Monitor (Daily 12:00 UTC)
```
1. Count scheduled threads
2. If < 10: trigger content production pipeline
3. If < 5: post alert in #harper
4. Log queue depth to queue-monitor-log.md
```

### Weekly Refill (Saturday)
Batch-generate 10 threads for the upcoming week:
- 3 kaizen-converted threads
- 3 vertical pain threads
- 2 behind-the-curtain threads
- 1 contrarian observation
- 1 case study

---

## Phase 3: Performance Loop

### Weekly Analytics (Monday 09:00 UTC)
For each posted thread from the past week:

| Metric | What to track | Target |
|--------|---------------|--------|
| Impressions | Grok-amplified reach | > 2K per thread |
| Likes | Content resonance | > 20 per thread |
| Profile clicks | Interest in Jairo | > 10 per thread |
| Reply quality | Conversation started | > 3 genuine replies |
| CTA clicks | Traffic to /calc/ | > 1 per thread |

### Kill Criteria
Kill a thread angle if after 3 posts:
- Avg impressions < 500
- Avg likes < 5
- Zero profile clicks

### Double Down Criteria
Scale an angle if after 3 posts:
- Avg impressions > 5K
- Avg likes > 50
- Profile clicks > 30

---

## Phase 4: Dream 100 Engagement

### Daily Engagement Routine (not automated — Jairo does this)
1. **20 high-value replies** before posting — to accounts with 1,500-5,000 followers
2. **Reply to mentions** — every @AIwithJai mention gets a response within 24h
3. **Quote-tweet** 1 post/day with Jairo's take ("Classic [thing]", "Seems like...")

### Target Accounts (Dream 100)
- **AI Ecosystem:** @RyanCarson, @DrJimFan, @kbastani, @AndrewYNg, @jimmy_apples
- **Small Business:** @nofs_nick, @foundercollect, @SMB_Ninja
- **Legal/Tech:** @LawSitesBlog, @LegalTechNews, @clio
- **Real Estate:** @RyanSerhant, @mattfriday, @TomFerry

### Reply Templates
```
Classic [pattern]. Everyone focuses on [wrong thing] while [real opportunity] sits there.
Just a thought.
```

```
Seems like the conversation is always about [surface level]. 
The real story is [deeper insight].
```

---

## Phase 5: Conversion Path

### Every Thread CTA Flow
```
Thread main content (6-8 tweets)
  → Reply tweet: "I built a calculator that shows exactly how much [problem] costs your business.
                   → /calc/?utm_source=x&utm_medium=thread&utm_campaign=[topic]"
  → /calc/ page captures email
  → MailPoet automation sends 5-email sequence
  → Sequence ends with $999 AI Employee Setup offer
  → Calendly booking → Live AI Employee
```

### CTA Reply Tweet Variants

1. **Calculator angle:** "I built a calculator that shows exactly how much manual [task] costs your business. Most owners are shocked. /calc/?utm_source=x&utm_medium=thread&utm_campaign=[topic]"

2. **Direct pain mirror:** "This exact pattern is bleeding $X/month from most [vertical] firms. I built a tool that shows you exactly where. /calc/"

3. **Curiosity gap:** "There's a specific number every business owner should know before hiring. Here's a calculator that finds yours in 30 seconds. /calc/"

---

## Cron Schedule

| Cron ID | Time (UTC) | Frequency | Task |
|---------|-----------|-----------|------|
| #142 | Tue 15:00 | Weekly | Kaizen Research |
| #143 | Fri 15:00 | Weekly | Kaizen Research |
| #144 | Fri 17:00 | Weekly | Convert kaizen → threads + enqueue |
| NEW | Wed 15:00 | Weekly | Generate 5 threads from latest kaizen + enqueue |
| NEW | Sat 12:00 | Weekly | Batch produce 10 threads for next week + enqueue |
| #164 | 13:30/17:30/22:30 | Daily | Post threads from queue |
| #180 | Daily 12:00 | Daily | Queue depth monitor + alert (NEVER auto-generates) |
| NEW | Daily 12:00 | Daily | Queue depth check + alert if low |
| a5cadb24c91f | Mon 09:00 | Weekly | Analytics review + performance data |

---

## Metrics Dashboard

Track these weekly. Update in tasks.md.

| Metric | Current | Target | Trend |
|--------|---------|--------|-------|
| Revenue | $0 | $1,000+ | - |
| Posted threads | 20 | 21/week | ── continues |
| Queue depth | 16 scheduled | 10+ | ── continues |
| CTA clicks to /calc/ | 0 | 5/week | - |
| Email captures | 0 | 3/week | - |
| Avg impressions/thread | ? | 2K+ | Unknown |

---

## Files

| What | Path |
|------|------|
| Queue DB | smm-automation/x-posting-queue/x-post-queue.db |
| Enqueue script | smm-automation/x-posting-queue/enqueue.mjs |
| Post script | smm-automation/x-posting-queue/post-thread.mjs |
| Queue status | smm-automation/x-posting-queue/queue.mjs |
| Thread drafts | smm-automation/x-posting-queue/threads/ |
| Kaizen research | /Users/clawdbot/clawd/memory/kaizen-research-*.md |
| Weekly analytics | scripts/aiwithjai-weekly-analytics.py |
| Conversion calculator | /calc/ on ai.withjai.com |
| MailPoet automation | Segment ID 5, Automation ID 18 |
