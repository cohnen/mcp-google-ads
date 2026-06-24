# OpenClaw System Improvements
*Synthesized from: mberman84 gist (26 prompts) + @kaostyl 30-day retrospective + bookmarks*
*Date: 2026-02-18*

---

## Priority Improvements (What We Should Build Next)

### HIGH — Missing Right Now

#### 1. Business Advisory Council (Multi-Expert Analysis)
- 8 specialist personas (RevenueGuardian, GrowthStrategist, SkepticalOperator, etc.)
- Each expert sees ONLY their domain's data
- Run in parallel — no cross-influence
- Synthesizer merges findings, ranks by priority
- Delivers numbered digest via WhatsApp/Telegram
- "Tell me more about #3" for deep dives
- **Applies to:** Nomadixgear pipeline health, AIwithJai content performance, Enchantents sales
- **Effort:** Medium — needs data collectors + parallel spawning

#### 2. Session Hygiene + Auto-Archiving
From @kaostyl: sessions >2MB = confused agent + wasted tokens
- Set threshold: >2MB → archive automatically
- >5MB → alert to Jai
- Daily logs → rotate weekly
- **Status:** Not configured. Should add to heartbeat check.

#### 3. Model Routing by Task Type
Not every task needs Sonnet 4.6:
- File reading, reminders, internal ops → cheap/fast model (Kimi, GLM)
- External web content (articles, tweets) → strongest model (Sonnet 4.6) — prompt injection risk
- Coding tasks → mid-tier + thinking
- **Why:** Weaker models more vulnerable to prompt injection from hostile pages
- **Status:** We run Sonnet 4.6 everywhere. Should add per-task routing.

#### 4. AIwithJai Newsletter Workspace
Agent reported CRITICAL: folder structure missing
```
/Users/Shared/clawd/newsletter/brands/ai.withjai/
├── 00-assets/
├── 01-research/
├── 02-strategy/
├── 03-production/
├── 04-ready/
├── 05-published/
├── 06-analytics/
└── 07-exports/
- **Action:** Create now. ~2 minutes.

### 🟡 MEDIUM — Should Build This Month

#### 5. Personal CRM (Contact Memory)
From mberman gist #1:
- Scan Gmail + Calendar to discover contacts from past year
- SQLite + vector embeddings for natural language queries
- "Who do I know at NVIDIA?" / "Who haven't I talked to in 3 months?"
- Relationship health scores, follow-up reminders
- Link relevant Drive docs to contacts
- **Applies to:** Nomadix lead tracking, personal network

#### 6. Daily Briefing (Proper Version)
From mberman gist #11:
- 7 AM delivery to WhatsApp
- Today's calendar with CRM context on every attendee
- Yesterday's content performance (X, LinkedIn)
- Pending action items, overdue items, waiting-on-others
- Cross-reference email threads with today's meetings
- **Partially have this.** Heartbeat does a version. Needs CRM context layer.

#### 7. Urgent Email Detection
From mberman gist #3:
- Scan Gmail every 30 min during waking hours
- AI classification with feedback learning loop
- Time-gated: no alerts outside 5 AM–9 PM
- Pre-filter known noise senders
- **We have:** None. Gmail is unchecked.

#### 8. Knowledge Base / RAG System
From mberman gist #4 + bookmarks:
- Ingest URLs dropped in WhatsApp/Telegram
- Support: web articles, YouTube transcripts, X threads, PDFs
- SQLite + vector embeddings
- Natural language queries with time-aware ranking
- @michaelaubry pattern: memory files load always-on, rest in vector search
- **Status:** We have memory_search (L2 vector). Missing: ingest pipeline.

#### 9. Social Media Analytics Tracking
From mberman gist #7:
- Daily snapshots of X performance into SQLite
- Per-post: impressions, likes, retweets, bookmarks, follower gains
- Feed into morning briefing
- **Muse should own this.** Give her an analytics cron.

#### 10. Earnings/Financial Alerts
From mberman gist #9 (adapted for us):
- Weekly: Nomadix pipeline summary (deals, value, stage)
- Monthly: cost tracking (AI API spend)
- Alert if deal >X value moves to new stage
- **Could be a Nomadix weekly report cron.**

### 🟢 QUICK WINS — Can Do Today

#### 11. Heartbeat Checklist Tightening
From @kaostyl tip #3: keep heartbeat under 20 lines, quick checks only
Current HEARTBEAT.md is good but could trim to:
- [ ] Any active tasks stale >2h?
- [ ] Session >2MB?
- [ ] Self-critique (3 questions)
- [ ] Check sub-agent report files
Heavy work → cron jobs only.

#### 12. Skill Descriptions: Add "USE WHEN / DON'T USE WHEN"
From @kaostyl tip #2:
Bad: `"Search the web"`
Good: `"Search the web. USE WHEN: researching facts, finding URLs. DON'T USE WHEN: reading a specific URL (use web_fetch), searching X (use x-research skill)"`
- **Quick update** to all skill descriptions.

#### 13. Sub-Agent Work Verification Rule
From @kaostyl tip #5:
Add to AGENTS.md: "The agent that builds ≠ the agent that reviews. Always verify sub-agent output before reporting to Jai."

#### 14. Memory: autoCapture Config Check
From @coinbubblesETH bookmark:
`autoCapture: true` needed or agent loses context between sessions.
Check if this is configured in our setup.

#### 15. Discord Components v2 (Buttons/Dropdowns)
OpenClaw 2026.2.15 added this.
- Researcher finds 3 tools → shows card with dropdown: "Which agent investigates?"
- Nomadix gets a lead → card: [Quote Now] [Add to CRM] [Defer]
- **Muse** could use this for post approval workflow
- **Effort:** Low — just needs skill update.

## Key Principles from @kaostyl (30-Day Retrospective)
1. **Split memory into 5 files** — active-tasks.md, errors.md, HEARTBEAT.md, projects/, daily logs. Already doing this.

2. **Use/Don't Use on every skill** — routing precision. Not done yet.

3. **Heartbeat = health check only** — not work. Quick, lean, <20 lines. 🟡 Ours is close.

4. **Cron for scheduled work** — isolated sessions, no context bleed. Already doing this.

5. **Agent verifies its own work** — builder ≠ reviewer. Not enforced yet.

6. **Model routing by task type** — cost + security. Not configured.

7. **Session hygiene** — archive aggressively at 2MB. Not configured.

8. **SOUL.md with real personality** — not corporate. Done. Clawver has personality.

9. **Failure patterns > one-off fixes** — document recurring issues. errors.md exists.

10. **Cron jobs run in isolated sessions** — no context bleed between scheduled tasks. Crons use isolated sessions.

## What We Already Have (Don't Rebuild)
- Split memory system (L1 markdown + L2 vector + L3 graph)
- HEARTBEAT.md with self-critique protocol
- errors.md — mistakes never repeated
- active-tasks.md — crash recovery
- Cron-based heartbeat
- SOUL.md with personality (Clawver)
- Spawn-thread-agent skill
- Config-manager skill
- Bird CLI for X posting (Muse)
- Discord Components v2 available (OpenClaw 2026.2.15)
- Nested sub-agents (OpenClaw 2026.2.15) — sub-agents can spawn their own

## Interesting Patterns from Community
- **@michaelaubry:** MEMORY.md + active-tasks.md always-on, rest in vector search. Sync memory/ to S3 every 5 min for reboot recovery. *(We could add S3 backup)*
- **@jumperz:** Nested agents following rabbit holes autonomously — one intern spawns another intern when it hits something deep. Now enabled in 2026.2.15.
- **@sandraleow:** Sync memory/ to Obsidian as second brain. *(Interesting for Jai's personal use)*
- **@linuz90 (problem):** Agent says "I'll let you know when done" and never does. *(We documented this in errors.md — never promise async notifications)*

## Next 3 Actions (Ranked by Leverage)
1. **Create AIwithJai folder structure** — newsletter won't happen without it. 15 min.
2. **Add USE WHEN/DON'T USE WHEN to skill descriptions** — reduces wrong tool selection. 30 min.
3. **Add sub-agent verification rule to AGENTS.md** — fixes quality issues. 5 min.

*Source: https://gist.github.com/mberman84/63163d6839053fbf15091238e5ada5c2*
*Source: @kaostyl Twitter — 30-day OpenClaw retrospective*
*Source: AIwithJai/LinkedGraphix bookmark feed — Feb 2026*