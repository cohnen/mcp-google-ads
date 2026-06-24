# OpenClaw Improvement Plan — 2026-03-06
*Source: X Bookmarks analysis — March 2026*
*Levels: 1 = Immediate (this week) | 2 = High Leverage (this month) | 3 = Content Strategy (ongoing)*

---

## DONE

### 1.1 Session Restore Skill
**What:** Clean session restore after accidental /new or session combustion. No terminal needed.
**Source:** @bradmillscan / @Sene1337
**Status:** ✅ Completed

### 1.2 Security Alerts System
**What:** 3 automated alerts — failed SSH login, disk space at 90%, daily config audit.
**Source:** @johann_sath
**Status:** ✅ Completed

### 1.4 Confirm autoCapture: true
**What:** Verify opt-in context capture is enabled after v2.14 update.
**Source:** @coinbubblesETH
**Status:** ✅ Completed

### 1.6 Update Skill Descriptions — "Use when / Don't use when"
**What:** Add explicit routing logic to every skill description.
**Status:** ✅ Completed

### 1.7 Lean HEARTBEAT.md (Under 20 Lines)
**What:** Strip HEARTBEAT.md to quick health checks only. Heavy work → cron jobs.
**Status:** ✅ Completed

### 1.8 Sub-agent Scope + Timeout Standard
**What:** All future sub-agents get explicit scope, success criteria, and timeout.
**Status:** ✅ Completed

### 1.9 contextTokens → 120k
**What:** Reduce contextTokens from 150k to 120k to prevent overflow freeze.
**Source:** @0xzak
**Status:** ✅ Completed

### 2.4 Model Routing by Task Type
**What:** Formalize which model handles which task. Strongest for external web content (prompt injection risk).
**Source:** @kaostyl + @0xzak
**Status:** ✅ Completed — Routing table added to AGENTS.md

### 2.9 Self-Improvement Prompt Cron
**What:** Weekly self-audit using @kloss_xyz's 21 prompts. Agent identifies gaps, unautomated workflows, stale assumptions.
**Source:** @kloss_xyz
**Status:** ✅ Completed

---

## LEVEL 1 — IMMEDIATE ACTIONS (This Week)

### 1.3 GitHub Backup Cron
**What:** Nightly backup of agents, skills, memory, configs, cron jobs to private repo.
**Source:** @miguelgbandeira
- [ ] Create private GitHub repo: `clawd-backup`
- [ ] Write backup script: `skills/github-backup/backup.sh` (copies config/, memory/, skills/)
- [ ] Add cron: midnight daily → runs backup script → auto-commits
- [ ] Test restore from backup
**Priority:** HIGH — config was wiped once already (2026-02-15)

### 1.5 Split Memory into 5 Files
**What:** Refactor memory from current structure into 5 dedicated files.
**Source:** @kaostyl
**Current state:** MEMORY.md + memory/YYYY-MM-DD.md + active-tasks.md + errors.md (mostly done)
- [ ] Verify `memory/active-tasks.md` stays under ~20 lines (crash recovery only)
- [ ] Verify `memory/errors.md` exists and is being updated
- [ ] Create `memory/heartbeat-state.json` for cron sync status
- [ ] Keep daily logs rotating — delete after 7 days (add cron)
**Priority:** MEDIUM — mostly implemented, needs cleanup

### Resolve Security Fixes
**What:** Apply `plugins.allow` configuration and Telegram group commands sender allowlist.
**Status:** 🔴 Blocked (Archie unresponsive, config read-only)
**Priority:** HIGH

---

## LEVEL 2 — HIGH LEVERAGE IMPROVEMENTS (This Month)

### Implement Gateway + Node Separation
**What:** Separate routing (cloud VPS) from execution (Mac Mini) for increased uptime and resilience.
**Status:** 🔄 In Progress
**Priority:** HIGH

### Advance Memory with "Gigabrain" Integration
**What:** Integrate Supermemory.ai to enhance curated memory and knowledge graph capabilities.
**Status:** 🟡 Needs Input (API Key)
**Priority:** MEDIUM

### 2.1 Smart Heartbeat (Activity-Aware)
**What:** Heartbeat checks if Jai was active last 30min → if yes, stay quiet; if no, read task board + check stale deals + spawn sub-agents.
- [ ] Build `skills/smart-heartbeat/smart-heartbeat.sh`
- [ ] Logic: check last message timestamp → if <30min, exit; else run full check
- [ ] Check for stale tasks >24h in active-tasks.md
- [ ] Auto-delegate to relevant agent if trigger met (see HEARTBEAT.md auto-delegate table)
- [ ] Replace current heartbeat cron with smart version
**Impact:** Massive token savings. Stops waking Jai at 3am for nothing.
**Priority:** HIGH

### 2.2 Isolated Cron Job Sessions
**What:** All scheduled work runs as isolated cron sessions, not inside the main session.
- [ ] Audit all existing crons — identify which run in `main` vs `isolated`
- [ ] Move content research, monitoring, backups to `sessionTarget: isolated`
- [ ] Main session = conversations only
**Impact:** No context bleed. Cheaper. Cleaner.
**Priority:** MEDIUM

### 2.3 Mission Statement + Daily Reverse-Prompting
**What:** Define a mission statement for the agent system. Daily reverse-prompt toward it.
**Source:** @AlexFinn
- [ ] Draft mission statement with Jai (1 sentence, aligned with 5 principles)
- [ ] Add to SOUL.md
- [ ] Create daily cron (9am): "Based on our mission and what you know about current projects, what's the 1 highest-leverage task we can do today?"
- [ ] Agent executes or proposes top result
**Impact:** Shifts from reactive → proactive every single day.
**Priority:** MEDIUM

### 2.5 Clawouter + Claw Compactor
**What:** Smart model routing + 50% token savings (97% for session transcripts).
**Source:** @justinweb33
- [x] Install and test Claw Compactor first (no risk, immediate savings)
- [ ] Test Clawouter routing on non-critical sessions
- [ ] If stable → enable for all agents
**Impact:** Potentially halve operating costs.
**Status:** ✅ Claw Compactor installed and tested
**Priority:** HIGH

### 2.6 OpenClaw Studio Setup
**What:** Live mission control dashboard — see all agents, approve dangerous actions, schedule jobs.
**Source:** @sukh_saroy
- [ ] Find OpenClaw Studio repo (open source)
- [ ] Deploy locally on Mac Mini (already have Mission Control on port 3000 — evaluate if this replaces it)
- [ ] Configure agents to report to it
**Impact:** Visibility into what agents are doing 24/7.
**Priority:** MEDIUM

### 2.7 Two-Tier Memory + S3 Sync
**What:** Active context files load every message. Everything else = vector search. Sync to S3 every 5min.
**Source:** @michaelaubry
- [ ] Confirm current vector_memory setup indexes daily logs
- [ ] Enable compaction memoryFlush (check OpenClaw config docs)
- [ ] Set up S3 bucket for memory/ sync (5min cron)
- [ ] Test restore from S3 after simulated failure
**Impact:** True persistent memory that survives crashes.
**Priority:** MEDIUM

### 2.8 Discord Webhooks Per Agent
**What:** Each key agent gets its own name + avatar in Discord.
**Source:** @jumperz
**Status:** 🟡 Needs Input (Webhook URLs)
**Priority:** HIGH

---

## LEVEL 3 — CONTENT STRATEGY (Ongoing)

### 3.1 LinkedGraphix Content Machine
**What:** Scrape 900+ posts from top 10 LinkedIn creators. Extract patterns. Build Claude skill.
**Source:** @coreyganim
- [ ] Identify top 10 LinkedIn creators in infographic/visual content niche
- [ ] Sign up for Apify ($0.10/page) — LinkedIn Post Search Scraper
- [ ] Scrape 900 posts (90/creator)
- [ ] Upload to Claude: extract hook formulas, post templates, engagement patterns
- [ ] Build 2 skills: `linkedin-hook-writer` + `linkedin-post-writer`
- [ ] Generate swipe file: top 30 hooks, 6 post templates
- [ ] Wire into existing LinkedGraphix content pipeline
**Impact:** Data-driven content replaces guesswork. Higher engagement.
**Priority:** LOW

### 3.2 X Content Formula — Enforce One Value per Post
**What:** Every @AIwithJai + @LinkedGraphix post explicitly serves ONE of: think, earn, or entertain.
**Source:** @theo_jil
- [ ] Add content filter to x-post-generator skill: tag each post with primary value type
- [ ] Build quick audit: review last 20 posts, categorize, identify which performed best
- [ ] Double down on winning category for next 30 days
**Impact:** Clarity = better hooks = better engagement.
**Priority:** LOW

### 3.3 Parasite SEO — Syndication Pipeline
**What:** Publish key content on Reddit, Medium, Substack, Hashnode to rank above competition + get cited by AI Overviews.
**Source:** @ConnorShowler
- [ ] Pick 5 highest-value AIwithJai posts from last 90 days
- [ ] Adapt each for: Reddit (r/AITools, r/ClaudeAI), Medium, Substack
- [ ] Build semi-automated syndication skill: takes post → reformats → publishes to 3 platforms
- [ ] Track which platforms drive clicks + AI Overview citations
**Impact:** Same content, 5x reach. AI Overviews = organic authority.
**Priority:** LOW

### 3.4 AI Pricing Framework (Nomadixgear + AI Services)
**What:** Apply the formula: hours saved/week × hourly cost × 10 months = floor price.
**Source:** @damianplayer
- [ ] Map all automation currently running for Nomadixgear
- [ ] Calculate hours saved per week (lead qualification, outreach, CRM)
- [ ] Apply formula to understand value delivered
- [ ] Use as anchor for any future AI services pricing
**Impact:** Stops underpricing automation work.
**Priority:** LOW

## EXECUTION ORDER
- Week 1: 1.3, 1.5, Resolve Security Fixes, Implement Gateway + Node Separation
- Week 2: Advance Memory with "Gigabrain" Integration, Address Discord Webhooks, 2.1, 2.2, 2.3, 2.5
- Month 2: 2.6, 2.7
- Ongoing: 3.1, 3.2, 3.3, 3.4

*Saved: 2026-03-06 | Review: weekly*
