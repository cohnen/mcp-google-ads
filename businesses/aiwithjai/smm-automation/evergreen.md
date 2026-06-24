# Evergreen Document: Social Posting System (SMM Automation)

> **Last updated:** 2026-06-11
> **Owner:** Agent-agnostic (Clawver, Kestrel, Harper all operate this system)
> **Status:** Active
> **Scope:** Canonical documentation for ALL social posting queues — X, LinkedIn, Medium

---

## What Is This System?

Three-channel SQLite-backed posting queue system for the AIwithJai brand. Each channel has its own database, posting script, and queue lifecycle. All queues live under this directory and are managed by cron tasks running in the main #clawd channel.

**Every agent touching social posting must read this file first.**

---

## System Architecture

```
smm-automation/
├── evergreen.md                          ← YOU ARE HERE
├── monitor-all-queues.mjs                ← Cross-queue health monitor
├── x-posting-queue/
│   ├── x-post-queue.db                   ← X/Twitter queue DB (the ONLY live DB)
│   ├── queue.mjs                         ← CLI: status, threads, next, kill, reschedule, approve
│   ├── enqueue.mjs                       ← Enqueue from markdown thread files
│   ├── enqueue-approved.mjs              ← Auto-discover approved content and enqueue
│   ├── post-thread.mjs                   ← Post threads via xurl (X API)
│   ├── monitor-queue.mjs                 ← Queue depth alert (used by cron #180)
│   ├── repost-thread.mjs                 ← Repost processor (used by cron #185)
│   ├── generate-threads.mjs              ← Thread generation utility
│   ├── schema.sql                        ← DB schema reference
│   └── threads/                          ← Draft thread markdown files
├── linkedin-posting-queue/
│   ├── linkedin-post-queue.db            ← LinkedIn queue DB
│   ├── post-linkedin.mjs                 ← Post via Playwriter browser automation
│   └── threads/                          ← Draft post markdown files
└── medium-posting-queue/
    ├── medium-post-queue.db              ← Medium queue DB
    ├── process-queue.mjs                 ← Publish via Playwriter clipboard
    ├── publish-medium-clipboard.mjs      ← Clipboard-based publish helper
    └── drafts/                           ← Draft article files
```

**Stale files — DO NOT USE:**
- `x-posting-queue/queue.db` — 0 bytes, legacy artifact
- `x-posting-queue/posting-queue.db` — 0 bytes, legacy artifact
- The ONLY live X queue database is `x-posting-queue/x-post-queue.db`

---

## Channel 1: X / Twitter

### Database

- **Path:** `x-posting-queue/x-post-queue.db` (SQLite, WAL mode)
- **Tables:**
  - `threads` — status: `draft` → `scheduled` → `posting` → `posted` / `failed` / `killed`
  - `tweets` — per-thread tweets, status: `pending` → `posted` / `failed` / `skipped`
  - `reposts` — repost tracking, status: `pending` → posted / failed
- **Posting method:** xurl (X API) — authenticates via `~/.config/bird/auth.env`
- **Posting slots:** 13:30, 17:30, 22:30 UTC (enforced in `post-thread.mjs`)
- **Cooldown:** 30s between posts, 30min failure cooldown, 3 retry attempts

### CLI (`queue.mjs`)

```bash
cd businesses/aiwithjai/smm-automation/x-posting-queue
node queue.mjs status          # Queue counts + next scheduled
node queue.mjs threads         # List scheduled threads with tweet previews
node queue.mjs next            # Show next thread to post
node queue.mjs kill <id>       # Kill a draft/scheduled thread
node queue.mjs reschedule <id> <YYYY-MM-DDTHH:MM>  # Reschedule
node queue.mjs approve <id> [time]  # Approve draft → scheduled
```

### Thread File Format

Markdown files in `threads/` with this structure:

```markdown
**Status:** approved

## Post 1 (Angle: pain-mirror)
**Hook:** First tweet text here...

**T1:**
Full tweet text for tweet 1

**T2:**
Full tweet text for tweet 2

**T6:** (CTA reply)
⬇️ ai.withjai.com/calc/?utm_source=x&utm_medium=thread&utm_campaign=calc-bleed
```

- `**Status:** approved` triggers auto-enqueue via `enqueue-approved.mjs`
- `⬇️` prefix marks CTA reply tweets (always last tweet, never in first tweet)
- Multiple `## Post` sections = multiple threads from one file

### Pipeline Flow

1. **Create** — Agent writes thread drafts as markdown in `threads/`
2. **Approve** — Jairo approves (or agent marks `**Status:** approved`)
3. **Enqueue** — `enqueue-approved.mjs` discovers approved files, parses into DB, assigns schedule times
4. **Schedule** — `post-thread.mjs` picks up threads whose `scheduled_at` has passed
5. **Post** — Posts via xurl API with cooldown + retries
6. **Monitor** — `monitor-queue.mjs` alerts if queue depth drops below thresholds

### Current Stats (Jun 11, 2026)

| Status | Count |
|--------|-------|
| posted | 35 |
| scheduled | 14 (through Jun 12) |
| killed | 20 |
| total tweets | 490 (236 posted, 243 pending, 3 failed, 8 skipped) |

---

## Channel 2: LinkedIn

### Database

- **Path:** `linkedin-posting-queue/linkedin-post-queue.db`
- **Table:** `posts` — status: `draft` → `scheduled` → `posting` → `posted` / `failed` / `killed`
- **Posting method:** Playwriter browser automation (controls Jairo's Chrome)
- **Fields:** `source_file`, `title`, `hook`, `body`, `images` (JSON array), `char_count`

### Posting

```bash
cd businesses/aiwithjai/smm-automation/linkedin-posting-queue
node post-linkedin.mjs                  # Post next scheduled
node post-linkedin.mjs --dry-run        # Preview without posting
node post-linkedin.mjs --post <id>      # Post specific post by ID
```

### Current Stats (Jun 11, 2026)

| Status | Count |
|--------|-------|
| posted | 2 |
| draft | 4 |
| failed | 1 |

---

## Channel 3: Medium

### Database

- **Path:** `medium-posting-queue/medium-post-queue.db`
- **Table:** `posts` — status: `draft` → `scheduled` → `publishing` → `published` / `failed` / `killed`
- **Extra fields:** `tags` (JSON array), `publish_status` (draft/unlisted/public), `medium_url`
- **Posting method:** Playwriter clipboard-based publish

### Posting

```bash
cd businesses/aiwithjai/smm-automation/medium-posting-queue
node process-queue.mjs                  # Publish next scheduled
node process-queue.mjs --json           # JSON output mode
```

### Current Stats (Jun 11, 2026)

| Status | Count |
|--------|-------|
| published | 3 |
| failed | 2 |
| killed | 1 |

---

## Cross-Queue Monitor

`monitor-all-queues.mjs` checks X + LinkedIn queue health:

```bash
cd businesses/aiwithjai/smm-automation
node monitor-all-queues.mjs             # Human-readable report
node monitor-all-queues.mjs --json      # JSON output
node monitor-all-queues.mjs --alert     # Only print if queue depth is low
```

**Thresholds:**
- X: warn < 10, critical < 5 scheduled
- LinkedIn: warn < 5, critical < 2 scheduled
- Medium: not yet wired into monitor

---

## Automation / Cron Tasks

| Cron ID | Schedule | What It Does | Channel |
|---------|----------|-------------|---------|
| #164 | 13:30, 17:30, 22:30 UTC daily | **Posting Queue Sweep** — Step 0: auto-enqueue approved content. Step 1: post X threads. Step 2: post LinkedIn. Step 3: publish Medium. Runs all 3 channels each sweep. | #clawd |
| #180 | Daily 12:00 UTC | **Queue Depth Monitor** — runs `monitor-queue.mjs --alert`. Alerts if X queue running low. NEVER auto-generates content. | #harper |
| #182 | Mon/Wed/Fri 09:00 UTC | **Queue Refill** — mines session memory + hook intelligence for thread ideas, drafts 4-6 threads, enqueues as drafts. Human review required before posting. | #aiwithjai-social |
| #185 | Daily 11:00 UTC | **Repost Processor** — reads `repost-queue.md`, posts reposts via xurl. Resurfaces high-performing evergreen threads. | #harper |

### Cron #164 Detail (Posting Queue Sweep)

This is the workhorse cron. It runs 3x/day and processes ALL channels:

1. **Step 0: Auto-Enqueue** — runs `enqueue-approved.mjs` to discover new approved content
2. **Step 1: X** — runs `post-thread.mjs` to post any threads past their `scheduled_at`
3. **Step 2: LinkedIn** — runs `post-linkedin.mjs` for next scheduled LinkedIn post
4. **Step 3: Medium** — runs `process-queue.mjs` for next scheduled Medium article

---

## Hard Rules for Any Agent Touching Social

1. **DO NOT use Typefully** for queueing or posting. The in-house system replaced it.
2. **DO NOT use Bird CLI for posting** — Error 226. Use xurl (X API) via `post-thread.mjs`.
3. **DO read queue DBs** before claiming what is scheduled. DBs are source of truth.
4. **DO put CTA links in reply tweets only**, never the first tweet of a thread.
5. **DO use em-dash-free, lowercase casual voice** (read voice-dna.json).
6. **DO NOT auto-split tweet threads.** Write complete threads manually.
7. **DO NOT extract titles from NLM headings.** Write original hooks.
8. **DO NOT use em dashes in tweets.** Ever.
9. **DO treat this system as agent-agnostic** — any operator can enqueue, inspect, kill, or reschedule.
10. **DO NOT post on X/Twitter without Jai explicitly saying "post it".** Drafts are fine. Posting requires direct approval.

---

## Enqueue Flow (Step by Step)

### Adding a New X Thread

```bash
# 1. Write thread file in threads/ directory
# 2. Mark as approved: **Status:** approved
# 3. Auto-enqueue (happens in cron #164 Step 0):
cd businesses/aiwithjai/smm-automation/x-posting-queue
node enqueue-approved.mjs

# OR manual enqueue from a specific file:
node enqueue.mjs path/to/thread-file.md

# 4. Verify:
node queue.mjs status
node queue.mjs threads
```

### Adding a New LinkedIn/Medium Post

Insert directly into the queue database or use the thread markdown files. Cron #164 handles posting.

---

## Content Intelligence Sources

- **Hook performance:** `/Users/clawdbot/clawd/businesses/aiwithjai/content-systems/latest-hook-performance-intelligence.json`
- **Brand voice:** `/Users/clawdbot/clawd/businesses/aiwithjai/brand/voice-profile.md`
- **Repost queue:** `businesses/aiwithjai/analytics/repost-queue.md`
- **Kaizen research:** `/Users/clawdbot/clawd/memory/kaizen-research-*.md`
- **Weekly analytics:** `scripts/aiwithjai-weekly-analytics.py`

---

## Suggestion Scraper (Disabled)

The original Hermes-based suggestion scraper (scraped X/HN/LinkedIn/Reddit every 4h) was killed May 8 during Archie/Muse-SMM shutdown. It is NOT part of the current posting system.

- **Skill:** `/Users/clawdbot/clawd/.claude/skills/social-media-auto-smm/SKILL.md` (still available)
- **Status:** Disabled. Could be re-enabled as a separate cron if content ideation needs automation.

---

## Connected Systems

| System | Purpose | Status |
|--------|---------|--------|
| X/Twitter API (xurl) | X posting | Working |
| Playwriter | LinkedIn + Medium posting | Working |
| SQLite (better-sqlite3) | All queue databases | Working |
| Cron #164 | Posting sweep (3x/day) | Active |
| Cron #180 | Queue depth monitor | Active |
| Cron #182 | Queue refill (3x/week) | Active |
| Cron #185 | Repost processor | Active |
| Brand voice | Writing style reference | Working |
| Hook intelligence | Performance data for drafts | Working |

## Parent Evergreen

- `/Users/clawdbot/clawd/businesses/aiwithjai/evergreen.md` — AIwithJai business state
