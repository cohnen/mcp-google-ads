# Content Calendar — AI Employee Inbound Campaign

> **Created:** 2026-05-24
> **Strategy:** Warm inbound through content marketing (replacing cold DM approach)
> **Channel:** X/Twitter only (aiwithjai has no distribution elsewhere)
> **Posting system:** smm-automation/x-posting-queue/ with Cron #164 (13:30/17:30/22:30 UTC)
> **Target link:** ai.withjai.com/ai-employee/
> **Rule:** CTA in reply tweet only. Never first tweet. No em dashes.

---

## Current Queue State (as of May 24)

| # | Angle | Status | Scheduled |
|---|-------|--------|-----------|
| 1 | System Gap (Tool Triage) | **posted** May 20 | done |
| 2 | Dollar Bleed Calculator | **posted** May 22 | done |
| 3 | Founder Identity Shift | **failed** (403) | killed |
| 4 | Contrarian / AI Autopsy | scheduled | May 24 17:30 UTC |
| 5 | 48-Hour Test / Proof | scheduled | May 25 22:30 UTC |
| 7 | 88% AI Pilot Failure | scheduled | May 26 13:30 UTC |
| 8 | AI Employee Headcount | scheduled | May 27 17:30 UTC |

## Phase 1: Finish Current Queue (May 24-27)

Already in the system. Let Cron #164 handle these.

**No action needed.** Posts 4, 5, 7, 8 will fire automatically.

## Phase 2: Vertical Teardowns (May 28 - Jun 3)

Enqueue the 3 vertical teardown threads from `aij-106-vertical-teardowns.md`.

| Date | Time (UTC) | Angle | Hook |
|------|------------|-------|------|
| May 28 | 13:30 | RE Agency Build | "I mapped the workflow for a real estate AI employee." |
| May 30 | 17:30 | Law Firm Build | "Law firms bleed $150K/year on work a machine can do." |
| Jun 1 | 13:30 | Agency Build | "Agency owners spend 20 hours a week on work that doesn't require their brain." |

**Spacing:** Every other day. Gives each thread room to breathe and collect engagement.

## Phase 3: Walkthrough Content (Jun 3 - Jun 8)

This is the big content piece. Three outputs from one recording session:

| Date | Time (UTC) | Format | Hook |
|------|------------|--------|------|
| Jun 3 | 17:30 | X thread (from walkthrough script) | "I run 3 businesses without a ops manager." |
| Jun 5 | 13:30 | Behind-the-scenes (shorter) | "My AI employee just did X while I was on a walk." |
| Jun 8 | 17:30 | YouTube link tweet | "I recorded 12 minutes showing every AI employee I use. No staging. No polish." |

**Depends on:** Jai recording the walkthrough video. The X thread can go out before the video is ready.

## Phase 4: Response Content (Jun 8+)

These are reactive. Write them based on what gets engagement:

| Trigger | Response |
|---------|----------|
| RE thread gets engagement | Write a follow-up: "After the RE thread, 3 agencies DM'd me. Here's what they asked." |
| Law thread gets engagement | Write a follow-up: "The #1 question law firms ask about AI employees." |
| Walkthrough gets engagement | Write a follow-up: "What I'd change about my AI setup after 6 months." |

**Only write these if the trigger fires.** No point manufacturing engagement content if nobody engaged.

## Posting Frequency Rule

- **Max:** 1 thread per day
- **Ideal:** 1 thread every 2 days (gives each space to get replies)
- **Minimum:** 2 threads per week (stay visible)
- **Time slots:** 13:30 UTC or 17:30 UTC (Cron #164 handles this)
- **Never post two threads same day**

## Content Mix Targets

| Type | Percentage | Examples |
|------|-----------|----------|
| Value-first (teach something) | 40% | AIJ-108 posts, vertical teardowns |
| Proof / behind-the-scenes | 30% | Walkthrough, "my AI just did X" |
| Contrarian / stop doing | 20% | 88% failure, AI autopsy |
| Direct offer / CTA-only | 10% | Headcount thread, reply tweets |

## Success Metrics

| Metric | Target | Minimum |
|--------|--------|---------|
| Inbound DMs about AI employee | 5+ from content | 2 |
| Landing page visits from X | 100+ per thread | 30 |
| Calls booked | 3+ in first 2 weeks | 1 |
| First client signed | By end of Week 4 | — |

## Files to Enqueue

```bash
# Phase 2: Vertical teardowns
cd /Users/clawdbot/clawd/businesses/aiwithjai/smm-automation/x-posting-queue

node enqueue.mjs /Users/clawdbot/clawd/businesses/aiwithjai/content/x-posts/aij-106-vertical-teardowns.md --schedule "2026-05-28T13:30"

# Phase 3: Walkthrough thread (after recording)
node enqueue.mjs /Users/clawdbot/clawd/businesses/aiwithjai/content/walkthrough-scripts/ai-employee-behind-the-scenes.md --schedule "2026-06-03T17:30"
```

Note: The walkthrough script file format needs to be converted to the `## Post N (angle)` format that `enqueue.mjs` parses. It currently has the X thread at the bottom but needs the `## Post` header wrapper.

## Next Steps After Calendar is Active

1. Jai reviews vertical teardown threads — approve, edit, or rewrite
2. Jai records walkthrough video (screen record Discord, voiceover)
3. Upload video to YouTube
4. Enqueue walkthrough X thread
5. Monitor engagement on Phase 2 threads
6. Write Phase 4 response content based on what resonates
