# Active Tasks (2026-06-04)
*Last updated by EOD Pulse — June 4, 21:00 CST*

**EOD PULSE (Jun 4):** Quiet day. 10 sessions (4 cron, 6 manual). Inkstone nightly + backup ran clean. Glamping search strategy session started. Kanban newsletter pipeline fixes in progress (4 fixes). X posting queue EMPTY — needs refill. 3 ZAI API errors from large-context sessions (385K-544K chars). Revenue strategy brief still stalled (4+ days). Day 37, $0 revenue. **Top priority: refill X queue, unblock revenue strategy.**

**PRIORITY HEARTBEAT (Jun 3, 14:00 UTC):** Applied Enchantents CRO Fixes 9-10 (ENC-CRO-009: benefit microcopy after form, ENC-CRO-010: 4-item FAQ toggle). Both saved via Elementor API. Elementor CSS cache needs regeneration from WP admin for front-end render. X posting queue healthy: 24 scheduled through Jun 10, 23 posted total.

**PRIORITY HEARTBEAT (Jun 2, 18:30 UTC):** Drafted + enqueued 9 new X threads (AIJ-108). Queue now at 25 scheduled through Jun 10 (was 17 through Jun 7). Topics: AI agent services comparison, law firm intake, calculator bleed, DIY vs managed, nonbillable hours, vertical examples, implementation mistakes, SMB time audit, agency pricing expose. All threads drive to /calc/ or blog posts. Enchantents site still down — code-snippets plugin needs FTP disable from Jai.

**MORNING PULSE (Jun 1):** Overnight: Inkstone nightly + backup ran clean. Git snapshot pathspec errors (Harper `buzz-smm`, non-critical recurring). Zai API errors in log (gpt-5-nano title generator failing on 2 sessions, non-blocking). Content gatekeeper: Ozark Trail tent (taste 55, 20 days old) — below threshold. Reply-man: X APIs completely unavailable — both bird CLI and fxtwitter auth tokens not loaded in session, mktg-x also unauthed. 0 gap replies drafted. Revenue strategy brief still stalled (3rd failure to produce HTML). Day 36, $0 revenue.

**AFTERNOON HEARTBEAT (Jun 1, 14:00 UTC):** X posting queue refilled — 5 draft threads auto-scheduled Jun 4-6 (law firm, pricing guide, 3 ICP angles). Queue now has 15 scheduled through Jun 6. 19 total posted to date, 2 today. 1 failure (403 on old tweet reply). Queue needs more content after Jun 6. AIJ-108 tasks.md updated.

**EXECUTION SESSION (Jun 1):** Published 2 blog posts: AIJ-404 (Best AI Agent Services, Post 710) + AIJ-405 (Law Firms, Post 711). Both with FAQ schema. Wrote X threads for each, enqueued #59 (Jun 6 17:30) and #60 (Jun 6 22:30). Queue now 17 threads through Jun 6. Updated publishing schedule + tasks.md.

**CRO FIXES APPLIED (Priority Heartbeat, Jun 1):** Enchantents contact page CRO Fixes 1-4 applied via WP REST API: (1) H1 "From 1 tent to 300 keys — without foundations", (2) CTA "Get your custom ROI projection", (3) Social proof strip (80+ clients, 34 units, 5-year warranty), (4) Trust signals + response time. ENC-CRO-001 through 004 marked done in tasks.md.

**Blockers: X auth tokens need re-loading for reply-man to function; revenue strategy brief needs a shorter-scope working session.**

**EOD PULSE (May 31 23:00 UTC):** Quiet Sunday. 13 sessions (5 cron, 8 manual). Weekly meta-review ran clean. Revenue strategy brief FAILED again — session read evergreen files but never wrote HTML. X posting queue empty — content pipeline dry. Daily session audit: 61 sessions, 1 unclear. No Zai timeouts. No new blockers. 50+ stalled May 26-27 sessions still in list. Day 35, $0 revenue. **Top priority: revenue strategy brief needs working session with shorter scope.**

**CORRECTIONS (May 27 EOD — Jairo directive):**
1. **Forced compaction at 75% context window** — set threshold so sessions compact before hitting Zai token limits. Stop letting sessions grow to 300K+ chars.
2. **"Posts converting" is a fantasy** — stop assuming X posts will drive revenue on their own. The distribution→conversion path needs a rethink, not more posts.

**CORRECTIONS (May 11):** Enchantents outreach stuck because email drafts were low quality — NOT SMTP. Zoho Bigin is NOT stale. "LinkedIn machine" was hallucinated — Jairo has LI access through Playwriter.

## CORRECTIONS APPLIED (May 5, ~8am)
- **X/Twitter:** Credentials updated May 4. Tweet posted today via X API. **FIXED.** Bird CLI cookie-based auth still broken (Safari/Chrome permission issue) but API access works.
- **401 errors:** Root cause is **Zai (NVIDIA GLM-5.1) token exhaustion**, NOT Discord/X token issues. API calls to `127.0.0.1:4577` failing on large-context sessions.
- **OpenClaw CLI:** We don't use OpenClaw. **REMOVED from blockers.**
- **Revenue:** Blog draft killed May 10. **Real blockers: no distribution, no offer launched, no conversion path.** Plan in aiwithjai evergreen + tasks.
- **410 cron error:** No actual 410 HTTP errors found in logs. The "410" matches were all timestamps (`T01:52:09.718Z` contains `...9.718Z`). **FALSE ALARM — removed.**

## VERIFIED STATUS

- ✅ **Discord:** UP — this session is running on Discord
- ✅ **X/Twitter API:** UP — credentials updated May 4, tweet posted May 4
- ✅ **X/Twitter bird CLI:** UP — verified working. 0 bird CLI failures today.
- 🟡 **Zai tokens:** 6+ timeouts today (22:36-23:00 UTC). Discord API connect timeouts too. Large-context sessions + persona research subagents most affected.
- 🟡 **Memory-system plugin:** Updated May 4. Untested.
- ✅ **Skills consolidation:** 42 skills merged, symlinked
- 🟡 **Git snapshots:** Symlinked skills dir still causing errors. Additional known issue: "chatgpt transcripts/parsed/" permission errors (4950 lines in log).
- ✅ **Revenue infrastructure:** Landing page LIVE, Stripe LIVE, Calendly LIVE. **Remaining: CTA reply tweets, test conversion.** All infrastructure done per Jairo May 12.
- ✅ **Agent heartbeats:** 401 cascade **VERIFIED RESOLVED** — only 18 total 401 errors in entire log (down from hundreds last week). Auth fix holding. Bird CLI confirmed working.
- ✅ **Archie/Muse-SMM crons:** Verified GONE from task list. No longer in cron schedule.
- 🔴 **Cron #124 spam:** 22 runs in 4 days (May 7-10). Needs rate limiting or reduced frequency. Check if still firing.

## CRITICAL

**1. REVENUE — Infrastructure DONE, now execution gap** (15+ days, $0)
- ✅ Landing page live at /audit/ (page ID 602)
- ✅ Stripe payment live (verified by Jairo May 12)
- ✅ Calendly booking live (verified by Jairo May 12)
- ✅ CTA reply tweets — 7 variants written (AIJ-104)
- ~~AIJ-105 killed: cold-reply selling inauthentic~~
- **Next:** AIJ-108 — Draft content-first X posts that lead to audit offer
- ✅ AIJ-109 — Reply-man cron wired (Cron #155, daily 13:00 UTC). First run May 17.
- ~~AIJ-106 DM 10 past contacts~~ — KILLED May 24. Glamping contacts worth more for tent sales (NomadixGear B2B). Pivoted to content marketing inbound.
- Pending: Post value-first in subreddits (AIJ-107)

**2. X FEED PULSE AM & AGENT HEARTBEAT 401 ERRORS** — ✅ **VERIFIED RESOLVED**
- 18 total 401 errors in entire kimaki log (down from hundreds). Auth fix holding.
- Bird CLI: 0 failures today. All X-dependent crons running clean.
- **Status:** Removing "UNVERIFIED" label. This is resolved.

**~~3. AGENT HEARTBEAT DELIVERY/CONFIGURATION FAILURES~~ KILLED May 8, CRONS REMOVED**
- ~~Muse-SMM Heartbeat~~ → Killed by Jai. Config + cron removed. ✅ DONE.
- ~~Archie Heartbeat~~ → Killed by Jai. Config + cron removed. ✅ DONE.

**4. ZAI TOKEN EXHAUSTION**
- GLM-5.1 API calls failing on large-context sessions (250K-370K chars)
- Sessions affected: WordPress redesign, social media crons
- Smaller sessions work fine
- **Action:** Context compaction or model fallback for large sessions

**5. GIT SNAPSHOT SYMLINK ERROR** — ✅ **VERIFIED RESOLVED (May 17)**
- Symlinks (`.agents/skills`, `.claude/skills`, `businesses/harper/.claude/skills`) unstaged from git index
- Added `**/.claude/skills/` to .gitignore to prevent re-staging
- Root cause: symlinks pointed to `~/.claude/skills` outside repo, git couldn't track them

## REVENUE DIRECTION (May 27 — Jairo directive)
Organic arbitrage (test/kill/scale with SEO content) pointing at **both** physical and digital revenue paths: Enchantents (B2B brick-and-mortar) + NomadixGear (DTC) + **digital products** (fast feedback, scalable, no inventory). NOT just posts hoping for conversions — needs real funnels. Jairo's proven skill: arbitrage mindset (test 10, scale the 2 that work). **ACTION: Spin up strategy session tomorrow morning comparing highest-leverage digital product opportunities vs Enchantents organic push.**

## TOP PRIORITY

**1. ~~Fix X Feed Pulse AM & Agent Heartbeat 401 errors~~** → ✅ RESOLVED (May 9)
- Bird auth env addition resolved the auth cascade.
- Verified: 0 unauthorized errors, 0 heartbeat failures in current log.
- Separate issue: Zai token exhaustion (154 AI_APICallError) still present for large-context sessions.

~~**2. Fix Muse-SMM and Archie Heartbeat failures**~~ → **KILLED May 8 per Jai.**

**3. Launch AI Workflow Audit ($999 offer)** — Infrastructure DONE, pivoting distribution
- ✅ Landing page on WordPress — LIVE
- ✅ Stripe payment link — LIVE
- ✅ Calendly booking — LIVE
- ✅ CTA reply tweets — 7 variants written (AIJ-104)
- ~~AIJ-105 killed: cold-reply selling inauthentic~~
- **Next:** AIJ-108 — Draft content-first X posts that lead to audit offer
- ✅ AIJ-109 — Reply-man cron wired (Cron #155, daily 13:00 UTC)
- Pending: DM 10 past contacts (AIJ-106)
- Pending: Post value-first in subreddits (AIJ-107)

**4. Test Harper automated publishing** (UPDATED - May 6)
- Memory-system plugin fixed (updated May 4, `paths[0]` removed)
- **Next:** Test Harper server on newsletter project
- **Note:** Harper cron is running OK, but full pipeline needs testing

**5. KNOX Ad Script Method**
- ✅ Playbook: `content/playbooks/knox-ad-scripts.md`
- ⏳ Skye agent training requested

**6. Claude + SEO Playbook**
- ✅ Playbook: `content/playbooks/claude-seo.md`
- Integrate into ai.withjai.com pipeline

**7. Zero-Key v2 Outreach** — 💀 **KILLED May 20 per Jai**
- All channels exhausted: Reddit DMs (0/15 replies), Facebook (all stuck pending admin), Reddit public posts (spam filtered)
- Focus shifted entirely to AIwithJai audit revenue

**8. Nomadixgear Emergency Revenue**
- Revenue plan drafted in session ses_20acf349dffeahYPqql951C2Ee
- **Next:** Jai review needed

## MEDIUM

- **Bird CLI cookie auth** — ✅ RESOLVED. Auth via env vars working.
- **Newsletter git repo** — `/Users/Shared/clawd/newsletter/.git` may still be corrupted
- **Voice channel** — #kimaki-voice created, needs test
- **Skye** — Needs rebuild, KNOX training requested
- **Git snapshot symlinks** — Skills symlinks causing git errors, needs .gitignore fix
- **ChatGPT transcripts permission error** — 4950+ snapshot errors on "chatgpt transcripts/parsed/" — needs file ownership fix or gitignore
- **Cron #124 spam** — 22 runs in 4 days, 9x today. Needs rate limiting.
- ~~**Cron agent names**~~ — ✅ FALSE ALARM. All 29 planned crons already have `agent=build` in payload. The "harper" label in task list display is the project name, not the agent. All crons running with zero errors. Verified May 15.
- **Duplicate skill warnings** — ✅ **FIXED May 19.** Removed 3 duplicate skill directories from project (`.claude/skills/`, `.agents/skills/`, `businesses/harper/.claude/skills/`). All 108 skills exist in canonical `~/.claude/skills/`. 381 log lines eliminated.

## AGENT ROSTER

- **Kestrel** — 🟢 Active. All crons firing. Weekly meta-review completed.
- **Harper** — 🟢 Content gatekeeper running. Memory-system plugin fix holding. 0 heartbeat failures.
- **Clawver (Hermes)** — 🟢 Heartbeat 401s resolved. Verified: 0 unauthorized errors.
- **Teyoapa** — 🟢 Heartbeat 401s resolved.
- **Nomadix/Atlas** — 🟢 Heartbeat 401s resolved. Emergency revenue plan still needs Jai review.
- ~~**Archie**~~ — 💀 Killed May 8 per Jai. Config removed.
- ~~**Muse-SMM**~~ — 💀 Killed May 8 per Jai. Config removed.
- **Skye** — 🔴 Needs rebuild. KNOX training requested.
- **TheGPTShop / MadamGroovy** — 💀 Not this quarter.

## Standalone Tasks
*Tasks that don't belong to a specific project*

| ID | Task | Status | Priority | Source | Context |
|----|------|--------|----------|--------|---------|
| STAND-001 | Set up priority heartbeat cron (2h interval) | done | P1 | ses_1d32e6bedffeNF1iFUiUy4ePT5 \| https://discord.com/channels/1109630805409529916/1481845263160049764/1504907851670360226 | AGENTS.md, tasks.md routing table |
