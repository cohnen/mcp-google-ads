# Kaizen Research Report — April 24, 2026

> AI Agent / Chief-of-Staff Automation Landscape
> Sources: GitHub Trending, HN, YouTube, Anthropic, OpenAI, Cloudflare, community creators

---

## Top 10 Findings (Prioritized by Actionability)

### 1. RTK — Token Reduction CLI Proxy
- **What:** Rust-based proxy that cuts LLM token consumption 60-90% on common dev commands. Single binary, zero deps. 34K+ GitHub stars.
- **Source:** https://github.com/rtk-ai/rtk
- **Why it matters:** Direct cost optimization across our entire agent fleet. Token spend is our #1 operational cost. Worth benchmarking against our current usage.
- **Priority:** TRY FIRST

### 2. Supersession Chains for Memory
- **What:** Cloudflare's Agent Memory (private beta, Apr 17) introduced supersession chains — when a fact changes, old memory gets a forward pointer to new instead of deletion. Enables fact evolution tracking.
- **Source:** https://blog.cloudflare.com/introducing-agent-memory/
- **Why it matters:** Our memory-system plugin uses FTS5 + embeddings (same pattern Cloudflare validated). Supersession chains would improve fact tracking without schema changes.
- **Priority:** HIGH — borrow this pattern

### 3. Recursive Skill Building (Community Consensus)
- **What:** Walk through workflow with agent → identify failures → fix → update skill → repeat. After 3-5 iterations, near-100% reliability. Key insight: custom skills built iteratively outperform generic downloaded ones.
- **Source:** YouTube — Greg Isenberg pod (180K views), Chase AI (114K views)
- **Why it matters:** Validates our skill architecture. The community converged on this exact pattern this month. We should formalize a skill iteration loop.
- **Priority:** HIGH — we're already doing this, formalize it

### 4. GPT-5.5 Released (Apr 23)
- **What:** State-of-the-art agentic coding (82.7% Terminal-Bench 2.0), computer use (78.7% OSWorld). $5/M input, $30/M output. 1M context window. Fewer tokens per task than GPT-5.4.
- **Source:** https://openai.com/index/introducing-gpt-5-5/
- **Why it matters:** Competitor to Claude Opus 4.7 for agentic tasks. The "fewer tokens" improvement matters for cost. Worth evaluating for specific agent tasks where Claude isn't optimal.
- **Priority:** MEDIUM — evaluate for specific use cases

### 5. Claude Opus 4.7 Released (Apr 16)
- **What:** New flagship model. 3x image resolution (3.75 megapixels). New `xhigh` effort level. Better sustained reasoning and file-based memory across sessions.
- **Source:** https://www.anthropic.com/news/claude-opus-4-7
- **Why it matters:** Takes instructions more literally (re-tune prompts). Updated tokenizer (1.0-1.35x more tokens). The `/ultrareview` slash command does automated code review.
- **Priority:** MEDIUM — already available, review prompt compatibility

### 6. Forked Subagents with Full Context Inheritance
- **What:** Anthropic introduced forked sub-agents that inherit the entire conversation history of the parent session, using the same prompt cache (cheaper). Key use cases: parallel design variations, tangent containment, verification forks.
- **Source:** YouTube — Anthropic update (Apr 23)
- **Why it matters:** Directly relevant to how kimaki spawns sub-agents. Currently our spawns use compressed summaries — full-context inheritance could improve quality for complex tasks.
- **Priority:** MEDIUM — investigate if kimaki supports this pattern

### 7. The Orchestrator Trap — Multi-Agent Failure Modes
- **What:** Distributed systems principles for multi-agent: bulkhead isolation, circuit breakers, deadline propagation, idempotent tool calls. Key stat: multi-agent delegation can consume 15x more tokens than single-agent.
- **Source:** YouTube — GilliLab (Orchestrator Trap lecture)
- **Why it matters:** Our agent precision classification is a good start. Deadline propagation (orchestrator sets one absolute deadline, passes downstream) is a concrete technique we should add.
- **Priority:** MEDIUM — add deadline propagation to orchestration

### 8. Hermes Agent — Self-Evolving Skills
- **What:** NousResearch released hermes-agent — an agent that grows skills via self-updating. 114K+ GitHub stars, #1 trending. Skills evolve based on usage patterns.
- **Source:** https://github.com/NousResearch/hermes-agent
- **Why it matters:** Self-updating skill systems could inform our skill architecture. The "seed-and-grow" pattern (GenericAgent repo, 6.7K stars) achieves 6x less token consumption.
- **Priority:** LOW — watch, don't adopt yet

### 9. Cross-Model Review Pattern
- **What:** Using OpenAI Codex to adversarially review code produced by Claude Code. LLMs "look favorably on their own code" — an outside model catches issues the producing model misses.
- **Source:** YouTube — Chase AI "Top 10 Claude Code Skills" (114K views)
- **Why it matters:** Practical quality gate for our high-precision agents (Rai, Paco). Could integrate into our security review workflow.
- **Priority:** LOW — interesting but not critical

### 10. Cloudflare Agents Week — Full Stack Agent Infrastructure
- **What:** Cloudflare launched: Agent Memory (supersession chains), Workflows v2 (50K concurrency), Browser Run (managed Playwright), Sandboxes GA (persistent isolated environments), Enterprise MCP architecture.
- **Source:** https://blog.cloudflare.com/introducing-agent-memory/ and related posts
- **Why it matters:** If we ever migrate off local infra, Cloudflare has the full agent stack. Browser Run could replace self-hosted Playwright. Sandboxes could replace worktrees for isolation.
- **Priority:** LOW — future option, not needed now

---

## Meta-Patterns This Month

1. **Token cost is THE concern** — RTK (60-90% reduction), GenericAgent (6x less), multi-agent tax (15x more). Everyone is optimizing tokens.
2. **Skills > agents for most workflows** — Community consensus: start with one agent, build skills iteratively, add sub-agents only when needed.
3. **Memory is converging on FTS + embeddings** — Cloudflare, MemPalace, and our system all use the same hybrid pattern. Validated approach.
4. **Distributed systems patterns entering agent architecture** — Bulkheads, circuit breakers, deadline propagation, immutable state snapshots.
5. **MCP + A2A becoming the standard protocol stack** — MCP = agent-to-tools, A2A = agent-to-agent. Google launched A2A with 50+ partners.

---

## What We Should Do (Priority Order)

1. **Benchmark RTK** against our current token usage — could be immediate cost savings
2. **Add supersession chains** to memory-system plugin for better fact evolution tracking
3. **Formalize recursive skill building** — document the iteration loop as a standard practice
4. **Add deadline propagation** to sub-agent orchestration (absolute deadline passed downstream)
5. **Review Opus 4.7 prompt compatibility** — literal instruction interpretation may need prompt tuning
6. **Watch forked subagents** — investigate if kimaki can support full-context inheritance

---

## What We Should NOT Do

- Don't adopt Cloudflare Agent Memory (private beta, different infra)
- Don't switch to GPT-5.5 (our stack is Anthropic-native)
- Don't install Hermes/GenericAgent (interesting patterns, not production-ready for our use)
- Don't over-engineer multi-agent — the 15x token tax warning is real

---

## Sources Consulted
- GitHub Trending (April 2026)
- Hacker News (30+ stories)
- YouTube: Chase AI, Greg Isenberg, AI Engineer, TechWhistle, GilliLab, ByteMonk
- Anthropic blog (Opus 4.7, Claude Design)
- OpenAI blog (GPT-5.5, Workspace Agents, Codex enterprise)
- Cloudflare blog (Agents Week: Memory, Workflows v2, Browser Run, Sandboxes, MCP)
- Google Cloud Next '26 (Agent Platform, A2A protocol)
