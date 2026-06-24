# Evergreen Document: Kaizen Pipeline

> **Last updated:** 2026-06-14 (Harper Sunday Review — week of Jun 10)
> **Owner:** Harper (Multi-Business Writer)
> **Status:** Active

---

## What Is This Project?

Weekly kaizen (continuous improvement) research pipeline that investigates AI agent ecosystem trends, synthesizes findings into reports, and drafts X thread content for Jairo approval. The output feeds directly into the X/Twitter content strategy with a human-in-the-loop gate.

## Current State

### What's Working
- Weekly research reports generated since April 2026 (6 reports so far)
- Reports saved to `/Users/clawdbot/clawd/memory/kaizen-research-YYYY-MM-DD.md`
- Research covers: GitHub trending, HN, Cloudflare, Anthropic, Reddit r/LocalLLaMA, OpenRouter
- Reports are thorough (150-335 lines each, trending up)
- Drafts follow Pain Pill positioning with proper CTA format and reply-tweet discipline
- Cron #144 was cancelled (auto-publish pipeline). Merged into #143 with human approval gate.

### Pipeline Stages
1. **Research + Draft** (Fri 15:00 UTC, cron #143) — scan sources, synthesize top 10 findings, draft 2-3 X threads from TRY FIRST findings. **NO auto-enqueue.**
2. **Review** (Sun 11:00 UTC, cron #145) — evaluate pipeline quality, adjust focus areas

### Human Approval Gate (CRITICAL)
- **Jairo must approve every thread before it goes into the posting queue.**
- Cron #143 saves draft threads to `kaizen-pipeline/drafts/` AND posts them in the cron thread for review.
- After Jairo says "post it" or "approve", the threads get enqueued via the x-posting-queue pipeline.
- No auto-enqueue, no auto-publish, no bypass.

### What's Not Working
- **Jun-12 report: zero conversion AGAIN** — 3rd consecutive report with zero drafts. Report itself is high quality (7KB, strong findings, even includes a conversion priority table + recommended drafts section) but cron #143 only did research, didn't draft threads. The drafting step is consistently skipped.
- **Drafts folder untouched since May 26** — no new draft files in 19 days. Cron #143's "research + draft" mandate is not being followed on the draft side.
- **No tracking of which findings become published content** — still not implemented after 6 weeks
- **Queue DB is 0 bytes** — queue.db exists but empty. Thread status tracked only in .md frontmatter.
- **Report-to-content conversion rate: 0% last 3 reports** — Jun 3 was the last breakthrough. Jun 5, Jun 12 both produced zero drafts. Root cause: the "draft" portion of cron #143 is being ignored by the session.

### Email Pipeline (Revived May 17)
- **Tool:** `gog gmail send` via clawvershipps@gmail.com → changizin@gmail.com
- **Auth:** File-based keyring, requires `GOG_KEYRING_PASSWORD=Kestrel` env var
- **HTML builder:** `scripts/kaizen-pipeline/build-email.js` — dark theme, links to published articles
- **Shell scripts:** `scripts/kaizen-pipeline/kaizen-pipeline.sh` (full: WP publish + email) and `kaizen-newsletter.sh` (email only)
- **Last emails sent:** Apr 26 (×2), May 1 — then pipeline died
- **Dry-run mode:** `kaizen-pipeline.sh --dry-run <report>` to build without sending

## Connected Cron Tasks

All crons run in **#harper** channel (1503480258442301571), owned by Harper agent.

| Task ID | Schedule | Purpose | Context Loaded |
|---------|----------|---------|----------------|
| #142 | Tue 15:00 UTC | Research (Tuesday edition) | aiwithjai evergreen + voice + tasks |
| #143 | Fri 15:00 UTC | Research + draft threads (NO auto-enqueue) | aiwithjai evergreen + voice + kaizen + offers |
| #145 | Sun 11:00 UTC | Weekly review | aiwithjai evergreen + kaizen tasks + this evergreen |
| #180 | Daily 12:00 UTC | Queue depth monitor + alert (NEVER auto-generates) | ~/cron-prompts/x-domination-queue-monitor.md |
| #144 | CANCELLED | Was: Publish pipeline (Fri 17:00 UTC). Removed Jun 7. Auto-publish replaced by human-gated drafts in #143. | — |

## Context Loading

Each cron loads these files before execution:
1. `/Users/clawdbot/clawd/businesses/harper/SOUL.md` — Harper identity
2. `/Users/clawdbot/clawd/businesses/aiwithjai/evergreen.md` — business state
3. `/Users/clawdbot/clawd/businesses/aiwithjai/brand/voice-profile.md` — voice
4. `/Users/clawdbot/clawd/businesses/aiwithjai/brand/creative-kit.md` — visual style
5. `/Users/clawdbot/clawd/businesses/aiwithjai/tasks.md` — priorities
6. This evergreen — pipeline state

## Files & Locations

- **Research reports:** `/Users/clawdbot/clawd/memory/kaizen-research-YYYY-MM-DD.md`
- **Publish drafts:** `/Users/clawdbot/clawd/businesses/aiwithjai/kaizen-pipeline/drafts/`
- **Pipeline scripts:** `/Users/clawdbot/clawd/scripts/kaizen-pipeline/`
- **Email builder:** `scripts/kaizen-pipeline/build-email.js`
- **Full pipeline:** `scripts/kaizen-pipeline/kaizen-pipeline.sh [--dry-run] <report>`
- **Email-only:** `scripts/kaizen-pipeline/kaizen-newsletter.sh <report> [recipient] [sender]`
- **Harper workspace:** `/Users/clawdbot/clawd/businesses/harper/`
- **Parent evergreen:** `/Users/clawdbot/clawd/businesses/aiwithjai/evergreen.md`

## Pipeline Health Log

| Date | Report | Lines | Findings | Converted | Published | Notes |
|------|--------|-------|----------|-----------|-----------|-------|
| 2026-05-12 | kaizen-research-2026-05-12 | ~200 | 10 | 4 drafts | 0 | Drafts stuck in review |
| 2026-05-19 | kaizen-research-2026-05-19 | 268 | 10 | 2 (article + thread) | 0 (in queue) | Only finding #5 (88% pilot failure) converted. TRY FIRST skipped again. |
| 2026-05-25 | Hook gen test on finding #5 (GPT-5.5) | N/A | 10 variants | Top 3 at 90/88/85 | N/A | Agent-Native Pipeline verified. Full cron pipeline ready for Fri May 29. |
| 2026-05-25 | GPT-5.5 contract paralegal thread | N/A | 1 | 1 thread (8 tweets) | Enqueued (Thread 34) | Third-person hook confirmed. CTA: ai.withjai.com/ai-employee/ |
| 2026-06-03 | kaizen-research-2026-06-03 | 329 | 10 | 3 threads | 3 enqueued | **MASSIVE BREAKTHROUGH:** TRY FIRST findings finally converted and enqueued! Threads 36, 37, 38 posted to queue. Pipeline back on track. |
| 2026-05-28 | kaizen-research-2026-05-28 | 109 | 10 | 0 | 0 | **DROPPED WEEK.** No findings converted. Heavy Cloudflare/OpenRouter infrastructure focus — not strong content angles for AIwithJai audience. Report was only 109 lines (half normal length). |
| 2026-05-31 | Sunday review | N/A | N/A | N/A | N/A | Threads 36-38 still in draft status (not yet posted). 5 threads in draft, 13 scheduled, 16 posted total. May-28 report findings all dropped — no conversion. |
| 2026-06-05 | kaizen-research-2026-06-05 | 335 | 10 | 0 | 0 | **Attempted conversion Jun 10.** All 3 TRY FIRST drafted but trashed by Jairo — hooks were too newsy/announcement-style, wouldn't make him click. Rejected pattern: reporting industry news without a personal/visceral angle. Next attempt: must pass the "would Jairo read this" hook test. |
| 2026-06-07 | Sunday review | N/A | N/A | N/A | N/A | Pipeline health: 4/10. Report quality strong (335 lines is a record). But conversion gap widening: 2 of last 3 reports produced zero threads. Publish cron (#144 Fri 17:00 UTC) may have missed Jun 6 run. No tracking system implemented. |
| 2026-06-12 | kaizen-research-2026-06-12 | 131 | 10 | 0 | 0 | **Report quality improved** (now includes conversion priority table + recommended drafts section). But ZERO drafts produced despite clear recommendations. Finding #2 (agent bankrupted operator, $6,531 AWS bill) is ideal Pain Pill material — still undrafted. 3rd consecutive zero-conversion report. |
| 2026-06-14 | Sunday review | N/A | N/A | N/A | N/A | Pipeline health: **5/10**. Report quality: 8/10. Conversion: 0/10. Cron #143 produces research but skips drafting. Best finding this week (agent bankruptcy story) maps perfectly to AI Employee offer but sits undrafted. |

## Next Steps

- [x] Migrate cron tasks from newsletter project to Harper channel (2026-05-11)
- [x] Add context-loading template to cron prompts (2026-05-11)
- [x] Test: first publish pipeline run (Fri May 15) — 4 drafts produced ✅
- [x] Create `drafts/` folder for publish pipeline output
- [x] Revive email pipeline — fix scripts, test send (May 17) ✅
- [x] Merge cron #144 (auto-publish) into cron #143 with human approval gate (Jun 7)
- [x] Kill cron #144 — cancelled and removed from active crons (Jun 7)
- [x] Switch hook generation from OpenRouter to Agent-Native Pipeline (May 25)
- [x] EMERGENCY: Convert TRY FIRST findings from 2026-06-03 report (May 26)
- [ ] **CRITICAL: Fix cron #143 drafting** — 3 consecutive reports (Jun 5, 12, and this week) produced zero drafts. Cron produces research but never drafts threads. The "research + draft" mandate in the prompt is being ignored on the draft side.
- [ ] **Convert Jun-12 report findings NOW** — 2 strong angles ready: (1) Fable 5 / Stripe 2-month migration, (2) Agent bankruptcy $6,531 bill. Both map to AI Employee offer. Finding #2 is perfect Pain Pill material.
- [ ] **Human gate verification**: confirm cron #143 prompt instructs NO auto-enqueue
- [ ] **Convert Jun-5 report findings**: run manual draft session for the 3 TRY FIRST findings that were dropped
- [ ] Add tracking: which findings become published content
- [ ] Right-size report scope: 10 findings is too many. Consider 5-6 highest-signal only.
- [ ] Unblock 4 old drafts stuck in review — move to approved or kill
