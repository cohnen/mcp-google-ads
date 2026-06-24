# Kaizen Research: AI Agents & Chief-of-Staff Automation
**Date:** 2026-04-17
**Researcher:** Kestrel (Chief of Staff)
**Sources:** YouTube (10+ videos), Web, HN

---

## Top 10 Findings

### 1. Cole Medin's "AI Second Brain" Architecture (Claude Code + Obsidian)
**Source:** [YouTube — Cole Medin](https://www.youtube.com/watch?v=1FiER-40zng) (47K views, April 2026)
**Why it matters:** This is the closest public blueprint to what we already do with Kimaki/OpenCode. Cole builds a personal AI chief of staff on Claude Code + Obsidian, taking direct inspiration from OpenClaw's memory layer (SOUL.md, USER.md, MEMORY.md). Key patterns we should compare against:
- **Session start hook** auto-loads memory files into context (we do this)
- **Pre-compact hook** saves conversation to daily log before compaction (we do this via memory-system plugin)
- **Daily reflection cron job** promotes daily log entries → MEMORY.md (we do this via dream cycle)
- **RAG over daily logs** via SQLite + embeddings (we do this via memory.sqlite)
- **Heartbeat** gathers API context (email, calendar, tasks), sends to Claude Agent SDK, then notifies in Slack (we do this via kimaki scheduled sends)
- **Zero-trust permissions** — read-only by default, add write access incrementally (we do this via tool permissions)
- **Direct API integrations** via Python layer for Gmail, Asana, Slack, Circle (we do this via skills + kimaki)

**Action:** Our architecture is nearly identical. His "lethal trifecta" security framework (private data + untrusted content + exfiltration vector) is worth formally documenting in our security practices.

---

### 2. "The Only Claude Skills You Need in 2026" — 500K+ Skills Ecosystem
**Source:** [YouTube — Dubibubii](https://www.youtube.com/watch?v=2BFN2DtcQMw) (48K views, April 2026)
**Why it matters:** The Claude Code skills ecosystem has exploded to 500,000+ skills. Key tools mentioned:
- **Front-end Design** (277K installs) — bans generic AI fonts, forces real design direction
- **Superpowers** (100K+ stars, by Jesse Vincent) — TDD enforcement, parallel agent dispatch, plan-to-execute pipeline. Deletes code written before tests.
- **Context7** (240K weekly NPM downloads) — injects current library docs into context. Prevents deprecated API hallucination. We already use this.
- **Karpathy's Auto Researcher** (50K stars in 1 week) — runs autonomous experiments in a loop, keeps winners. Pattern is more valuable than the tool.
- **Taskmaster** — breaks PRDs into structured tasks with dependencies, complexity scores, subtasks
- **Claude Squad** (65K stars) — run multiple Claude Code agents in parallel terminal sessions
- **Container Use by Dagger** (Solomon Hykes/Docker founder) — sandboxed agent environments
- **Ghost OS** — agents that operate every Mac app (Keynote, Figma, Photoshop, Slack)
- **Codebase Memory MCP** — turns codebase into persistent knowledge graph across sessions

**Action:** Evaluate Superpowers (TDD enforcement pattern), Claude Squad (parallel agent management), and Container Use (agent sandboxing) for our stack.

---

### 3. Claude Code Agent Teams — Multi-Agent Orchestration
**Source:** [YouTube — Turing College](https://www.youtube.com/watch?v=oC3F2SFaF9w) (104K views, Feb 2026)
**Why it matters:** Claude Code's native agent teams feature allows building AI workforces where multiple agents collaborate. This is the "build your AI workforce" pattern — multiple specialized agents working together rather than one monolithic assistant.

**Action:** Compare Claude Code agent teams with our kimaki multi-agent architecture. We already run parallel agents via kimaki send + worktrees, but native Claude agent teams may offer tighter coordination.

---

### 4. AI Chief of Staff Pattern Going Mainstream
**Source:** [YouTube — AI Security Podcast](https://www.youtube.com/watch?v=poAovDRaBHk) (6.8K views) + [Dee Willis](https://www.youtube.com/watch?v=I7s5co1GQoY) (233 views, March 2026)
**Why it matters:** "AI Chief of Staff" is now a recognized pattern with multiple tutorials. The concept of an AI agent that manages your inbox, calendar, research, and task management is becoming standard. Key insight: most implementations are still basic (single-agent, no memory persistence), while ours is already far ahead with multi-agent hierarchy, memory system, and heartbeat.

**Action:** We're ahead of the curve here. Consider documenting our architecture as a case study or blog post.

---

### 5. Futurepedia: 2026 Is the Year of AI Agents (With Nuance)
**Source:** [YouTube — Futurepedia](https://www.youtube.com/watch?v=ibFJ--CH3cQ) (192K views, Feb 2026)
**Why it matters:** Key framework for evaluating what to automate:
- **Low precision tasks** (90% accuracy OK) → automate first
- **High precision tasks** (near-perfect required) → don't start here
- **Graduated autonomy:** agents earn independence as reliability is proven
- **Guardrails:** rate limits, confirmation steps, restricted access to critical data
- **Division of labor:** humans for judgment, agents for execution

Zapier Agents vs n8n comparison: Zapier for quick builds, n8n for complex multi-step workflows with branching logic.

**Action:** Apply the "low precision first" framework when onboarding new agent capabilities. We already do this informally — formalize it.

---

### 6. Enterprise Agent Tiering Model (Metamorph3)
**Source:** [YouTube — metamorph3](https://www.youtube.com/watch?v=8F2uXbMcfHU) (April 2026)
**Why it matters:** Three-tier maturity model for agent deployment:
- **Tier 1: Assisted Intelligence** — agents suggest, humans decide
- **Tier 2: Guided Automation** — domain-specific agents take constrained actions within boundaries
- **Tier 3: Autonomous Agents** — full autonomy with governance
- Rule: "Organizations that rush to tier 3 without tiers 1-2 create systems they cannot trust, audit, or control"
- **Auditability:** "Why did the agent do that?" must be answerable in regulated contexts

**Action:** Map our current agent hierarchy (Archie, Kestrel, Harper, Skye, etc.) to these tiers. Most of our agents are Tier 2 with some Tier 1 patterns.

---

### 7. YC President's Claude Code Setup — Structured Agent Roles
**Source:** Referenced in Dubibubii's video (TechCrunch coverage, 40K GitHub stars)
**Why it matters:** YC President open-sourced his Claude Code setup: 15 opinionated prompts that structure Claude into different roles (CEO, Designer, Engineering Manager, Release Manager). The pattern of giving agents specific roles with defined responsibilities mirrors our multi-agent approach.

**Action:** Consider creating role-specific system prompts for each agent rather than general-purpose ones. We already do this partially — could be more structured.

---

### 8. n8n as Agent Orchestration Layer
**Source:** Multiple videos (Futurepedia, Fayyaz Ahmed)
**Why it matters:** n8n (180K GitHub stars) is emerging as the go-to for visual agent pipeline building. Key patterns:
- 400+ integrations, self-hosted, no vendor lock-in
- Native AI agent capabilities baked in
- Visual drag-and-drop for building agent pipelines
- Templates community for common workflows

**Action:** Evaluate n8n for workflows that are currently manual kimaki scheduled sends. Good candidate: receipt processing, social media posting pipelines.

---

### 9. The Claude Code Plugin Ecosystem — Skills + MCPs + Hooks
**Source:** [YouTube — Tech With Tim](https://www.youtube.com/watch?v=qYqIhX9hTQk) (221K views, March 2026)
**Why it matters:** Three key plugins everyone should have:
1. **Context7** — fresh docs (we have this)
2. **Playwright** — browser automation and testing
3. **Superpowers** — structured dev methodology

Also notable: `/insights` command generates a full usage report with suggestions for improvement. **DBHub** for executable Postgres access. Hooks system for session-start and pre-compact.

**Action:** Check if we're using the `/insights` command for self-improvement metrics. Consider DBHub for direct database access.

---

### 10. Promptfoo — Security Testing for AI Agents
**Source:** Referenced in Dubibubii's video (18K GitHub stars)
**Why it matters:** Automated security testing for AI prompts — red teaming, edge case testing, vulnerability scanning. "Unit tests for your prompts." Supports Claude, GPT, Gemini, Ollama. Critical for any agent with external input.

**Action:** Run Promptfoo against our agent prompts, especially Skye (sales), Harper (customer-facing), and any agent that processes external web content.

---

## Priority Ranking: What to Try First

| Priority | Finding | Effort | Impact |
|----------|---------|--------|--------|
| **1** | Promptfoo security testing on agent prompts | Low | High — closes security gap |
| **2** | Formalize "low precision first" onboarding framework | Low | Medium — prevents costly mistakes |
| **3** | Evaluate Superpowers skill (TDD + parallel agents) | Medium | High — better code quality |
| **4** | Document "lethal trifecta" security framework | Low | Medium — raises security awareness |
| **5** | Map agents to enterprise tier model (Tier 1/2/3) | Low | Medium — clarity on autonomy levels |
| **6** | Evaluate Claude Squad for parallel agent management | Medium | High — faster execution |
| **7** | Try n8n for specific workflow automations | Medium | Medium — offload manual processes |
| **8** | Ghost OS / Container Use for agent sandboxing | High | High — prevents rogue agent damage |
| **9** | Blog post / case study on our architecture | Medium | Low — marketing, not ops |
| **10** | Evaluate Claude Code agent teams vs kimaki | High | Unknown — need to test |

---

## Key Takeaway

Our architecture (Kimaki + OpenCode + memory-system + multi-agent hierarchy) is already at or ahead of what most people are building. The "AI Chief of Staff" pattern is going mainstream but most implementations lack our memory persistence, heartbeat/scheduling, and multi-agent coordination. The biggest gaps to close are **security testing** (Promptfoo) and **agent sandboxing** (Container Use).
