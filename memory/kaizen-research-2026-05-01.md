# Kaizen Research Report — May 1, 2026

> AI Agent / Chief-of-Staff Automation Landscape
> Sources: GitHub Trending, HN, Anthropic Blog, OpenAI Blog, Cloudflare Blog, Google Research

---

## Top 10 Findings (Prioritized by Actionability)

### 1. Context-Mode: 98% Context Window Reduction for Coding Agents
- **What:** mksglu/context-mode (11.6K stars) sandboxes tool output to prevent context window bloat. Supports 14 platforms including Claude Code, Cursor, Copilot. Claims 98% reduction in wasted context.
- **Source:** https://github.com/mksglu/context-mode
- **Why it matters:** Context window bloat is our #1 operational issue in long agent sessions. If this works as claimed, it directly extends session longevity and reduces token spend on redundant tool output.
- **Priority:** TRY FIRST

### 2. Cloudflare Agents Can Now Create Accounts, Buy Domains, and Deploy
- **What:** Cloudflare co-designed a protocol with Stripe (Stripe Projects) where agents can provision Cloudflare accounts, buy domains, and deploy apps autonomously. Budget caps ($100/mo default) prevent runaway spending. No human needs to visit a dashboard.
- **Source:** https://blog.cloudflare.com/agents-stripe-projects/
- **Why it matters:** This is the "agent as customer" pattern. Agents are now first-class economic actors. For our stack, this means a Cloudflare agent could spin up production infrastructure end-to-end without human intervention.
- **Priority:** HIGH — rethink agent permissions architecture

### 3. OpenAI Symphony: Open-Source Orchestration Spec
- **What:** OpenAI released Symphony, an open-source spec for multi-agent orchestration. Published April 27. Details still emerging but positioned as a standard for how agents coordinate tasks.
- **Source:** https://openai.com/blog/ (Apr 27 announcement)
- **Why it matters:** Could become the standard protocol for multi-agent coordination, complementing MCP (agent-to-tools) and A2A (agent-to-agent). Our multi-agent hierarchy needs a coordination layer.
- **Priority:** HIGH — read the spec when details publish

### 4. Cloudflare Dynamic Workflows: Durable Execution Per Tenant
- **What:** @cloudflare/dynamic-workflows (MIT, 300 lines of TypeScript) lets a single Worker route durable workflow execution to different tenant code at runtime. Each tenant gets full step-level retry, hibernation, waitForEvent. Zero idle cost.
- **Source:** https://blog.cloudflare.com/dynamic-workflows/
- **Why it matters:** If we move any agent orchestration to Cloudflare, this is the durable execution primitive. Agents can write their own workflows that persist across crashes and redeploys. The "agent writes the plan, platform runs it" pattern.
- **Priority:** MEDIUM — future infra consideration

### 5. Google ReasoningBank: Agents That Learn From Failures
- **What:** Google Research published ReasoningBank (ICLR paper), a memory framework where agents distill reasoning strategies from both successes AND failures. 8.3% improvement on WebArena, 4.6% on SWE-Bench-Verified. Failed experiences produce "preventative lessons" not just positive workflows.
- **Source:** https://research.google/blog/reasoningbank-enabling-agents-to-learn-from-experience/
- **Why it matters:** Our memory system stores facts. ReasoningBank stores reasoning patterns. The insight that failures are more valuable than successes for learning mirrors how we should evolve our memory-system plugin.
- **Priority:** MEDIUM — borrow the failure-learning pattern

### 6. Karpathy Skills CLAUDE.md (104K Stars)
- **What:** forrestchang/andrej-karpathy-skills (104K stars, +23K this week) is a single CLAUDE.md file distilling Karpathy's observations on LLM coding pitfalls. The most-starred agent config file on GitHub.
- **Source:** https://github.com/forrestchang/andrej-karpathy-skills
- **Why it matters:** Confirms the CLAUDE.md / AGENTS.md / SKILL.md pattern is now mainstream. Karpathy's specific pitfalls (tool overuse, context pollution, premature optimization) are directly actionable for our prompt engineering.
- **Priority:** MEDIUM — review and incorporate relevant patterns

### 7. Matt Pocock's Skills (51.7K Stars)
- **What:** mattpocock/skills (51.7K stars, +30K this week) is a curated collection of production-grade Claude Code skills. The fastest-growing agent skill repository this week.
- **Source:** https://github.com/mattpocock/skills
- **Why it matters:** Validates the skill-based architecture we already use. Pocock's skills are battle-tested at scale. Worth studying for patterns we can adopt in our own skill authoring.
- **Priority:** MEDIUM — study skill patterns

### 8. GenericAgent: Self-Evolving Skill Trees (8.6K Stars)
- **What:** lsdefine/GenericAgent grows a skill tree from a 3.3K-line seed, achieving 6x less token consumption than standard agents. The skill tree evolves based on usage patterns.
- **Source:** https://github.com/lsdefine/GenericAgent
- **Why it matters:** The skill tree concept mirrors our skills/ directory. The 6x token reduction through skill evolution (not more agents, better skills) reinforces the "skills over agents" meta-pattern.
- **Priority:** LOW — watch, don't adopt yet

### 9. HuggingFace ML-Intern: Autonomous ML Engineer
- **What:** huggingface/ml-intern (7.8K stars, +5.6K this week) is an open-source ML engineer agent that reads papers, trains models, and ships them. Demonstrates the "agent as specialized worker" pattern.
- **Source:** https://github.com/huggingface/ml-intern
- **Why it matters:** Shows the specialization pattern maturing. Rather than general-purpose agents, the trend is toward deeply specialized agents for specific verticals. Our agent hierarchy follows this pattern.
- **Priority:** LOW — interesting reference architecture

### 10. Cloudflare AI Code Review at Scale
- **What:** Cloudflare built a CI-native AI code reviewer using OpenCode. It processes every PR with LLM-based review. Part of their internal AI engineering stack: 20M requests through AI Gateway, 241B tokens processed.
- **Source:** https://blog.cloudflare.com/ai-code-review/
- **Why it matters:** Production-scale AI code review validates the critique pattern we use. Cloudflare's internal numbers (241B tokens) show the economics of AI-assisted engineering at scale.
- **Priority:** LOW — validates our existing approach

---

## Meta-Patterns This Week

1. **Agents are becoming customers** — Cloudflare + Stripe protocol lets agents buy things. Economic agency is the new frontier.
2. **Context optimization is the hot problem** — context-mode (98% reduction), skill trees (6x less tokens), CLAUDE.md patterns all target wasted context.
3. **Learning from failures > learning from successes** — ReasoningBank proves failed trajectories produce better memory than successful ones.
4. **Skills over agents** — the three most-starred repos (Karpathy skills, Pocock skills, context-mode) all improve single-agent capability rather than adding more agents.
5. **Durable execution going dynamic** — Cloudflare Dynamic Workflows, Workflows v2 (50K concurrency). Agents that write their own durable plans.

---

## What We Should Do (Priority Order)

1. **Try context-mode** — install and benchmark against our current token usage. If 98% reduction holds, it's transformative.
2. **Study the Cloudflare + Stripe agent-as-customer protocol** — could inform how we give our agents purchasing authority (with budget caps).
3. **Read OpenAI Symphony spec** when details emerge — could define the multi-agent orchestration standard.
4. **Incorporate failure-based learning** into memory-system plugin — store why things failed, not just what succeeded.
5. **Review Karpathy + Pocock skills** for patterns applicable to our AGENTS.md and skill authoring.
6. **Keep watching Dynamic Workflows** — if we ever migrate orchestration to Cloudflare, this is the durable execution primitive.

---

## What We Should NOT Do

- Don't switch to Cloudflare Agent Memory (different infra stack, private beta)
- Don't adopt GenericAgent wholesale (interesting pattern, not production-ready)
- Don't over-index on multi-agent orchestration (the meta-pattern is "skills > agents")
- Don't chase every new model release (GPT-5.5, Grok 4.3) — our Anthropic-native stack is working

---

## Sources Consulted
- GitHub Trending (May 2026)
- Hacker News (30+ stories, including Apple CLAUDE.md leak at 301 points, Grok 4.3 at 275 points)
- Anthropic Blog (Opus 4.7, Claude Design)
- OpenAI Blog (GPT-5.5, Symphony spec, AWS partnership)
- Cloudflare Blog (Dynamic Workflows, Stripe Projects, AI Code Review, Agents Week recap)
- Google Research (ReasoningBank, ERA)
