---
title: "Google proved AI agents learn more from failures than successes. Here's why that changes everything."
author: Jai Rod
date: 2026-05-01
category: AI Agents
tags: [memory-systems, agent-learning, google-research, reasoningbank, failure-analysis]
status: draft
kaizen-report: 2026-05-01
---

Google Research just published something that made me rethink how we store agent memory. It's called ReasoningBank, and the core insight is so obvious in hindsight that I'm annoyed I didn't think of it first.

**AI agents learn more from their failures than their successes.**

Not slightly more. Substantially more. In Google's testing, agents that learned from both successes AND failures outperformed agents that only learned from successes by a meaningful margin. On WebArena (a web browsing benchmark), the failure-aware agent was 8.3% more successful. On SWE-Bench-Verified (software engineering), it was 4.6% better.

But the number that got me: agents that learned from failures used 3 fewer steps per task. They were faster because they had already internalized what NOT to do.

## How most agent memory works today

The standard approach to agent memory is "save what worked." You run a task, it succeeds, you save the steps. Next time you see a similar task, you replay the successful steps.

This is how most memory systems work, including some patterns we've used. The problem: successful workflows are often obvious. "Click the submit button" is not an insight. "Always verify the current page before clicking submit because the page might have changed" is an insight.

The second insight only comes from failure.

Google's ReasoningBank stores structured memory items with three fields:

- **Title**: What the strategy is ("Verify page state before action")
- **Description**: When to apply it ("When dealing with dynamic web pages with AJAX loading")
- **Content**: The distilled reasoning ("Cross-reference tasks with active page filters to ensure retrieved datasets aren't paginated prematurely")

The key difference from traditional memory: ReasoningBank actively analyzes failed trajectories. When an agent fails a task, an LLM judge evaluates what went wrong and distills a "preventative lesson." This lesson goes into the memory bank alongside positive strategies.

## Why failure memory is better

Think about how you learn in real life. If I tell you "the correct way to drive to the store is turn left on Main Street," that's useful. One data point.

But if I tell you "last time I turned right on Main Street, I ended up in a construction zone and had to backtrack 20 minutes," that's also useful. Arguably more useful, because now you know two things: the correct path AND a specific failure mode to avoid.

ReasoningBank works the same way. Failed trajectories produce counterfactual signals:

- "I tried clicking the button but the page hadn't loaded yet" becomes "Always wait for page readiness before interaction."
- "I searched for the wrong keyword because the context was ambiguous" becomes "Clarify ambiguous search terms before querying."

These preventative lessons are strategic. They're not "do X then Y then Z." They're "when you encounter situation X, avoid doing Y because of Z."

## Memory-aware test-time scaling (MaTTS)

Google also introduced something called MaTTS (Memory-aware Test-Time Scaling). The idea: when you have a good memory system, you can spend more compute at inference time because the memory steers exploration toward productive paths.

Two scaling modes:

**Parallel scaling**: Generate multiple trajectories for the same query. Compare successful and failed attempts. Extract insights from the contrast. The successful path tells you what worked. The failed paths tell you what to avoid.

**Sequential scaling**: Let the agent iterate within a single trajectory. Each attempt builds on the memory from the previous one. Progressive improvement, captured as memory items.

This is interesting because it suggests a feedback loop: better memory leads to better exploration leads to better memory. The memory system improves itself through use.

## What this means for our memory system

Our memory system uses SQLite with FTS5 + embeddings. It stores facts, decisions, preferences, corrections. It's good at retrieval: "What did we decide about Qatar pricing?" gets a relevant answer.

What it doesn't do well: store reasoning patterns. Store what went wrong and why. Store "we tried X, it failed because Y, so now we do Z instead."

ReasoningBank suggests a specific improvement: when an agent task fails, automatically extract a structured lesson. Title, description, content. Store it alongside facts and decisions.

The extraction doesn't need to be perfect. Google found that ReasoningBank is "quite robust against judgment noise." Even if the LLM judge isn't 100% accurate about why something failed, the distilled lesson is still useful most of the time.

## How I'd implement this

The change to our memory system would be relatively small:

1. Add a new memory category: `lesson` (alongside fact, decision, preference, etc.)
2. When an agent task fails (non-zero exit, timeout, quality gate failure), trigger a lesson extraction
3. The extraction prompt asks: "What went wrong? What should be done differently? Write a title, description, and reasoning."
4. Store the lesson in the same SQLite database, indexed for retrieval
5. On the next similar task, the memory search retrieves relevant lessons alongside facts

The cost is minimal: one extra LLM call per failure. The benefit is compounding: every failure makes the next attempt better.

## The philosophical angle

There's something deeply satisfying about this research. We've been building AI agents that only learn from success, like students who only review the questions they got right on a test. That's not how learning works. You learn from mistakes. You build guardrails from failures. You develop intuition about what NOT to do.

Google's research formalizes this intuition. Agents that learn from failures develop what the researchers call "strategic maturity." Simple checklists evolve into compositional, preventative logic structures.

I've seen this in our own agents. When I manually correct an agent's mistake and write it down as a correction in memory, the agent rarely makes that mistake again. ReasoningBank automates this pattern at scale.

## FAQ

**Does ReasoningBank require fine-tuning the model?**
No. It's a prompting and memory architecture that works with any LLM. Google tested with Gemini-2.5-Flash.

**How much extra compute does failure analysis add?**
One additional LLM call per failed task for the lesson extraction. Google found the cost is offset by the efficiency gains (fewer steps per task on subsequent attempts).

**Can this work with any agent framework?**
Yes. The memory structure is framework-agnostic. You need a way to capture failed trajectories and a way to inject memory into future task contexts.

**What if the failure analysis is wrong?**
Google found ReasoningBank is robust to judgment noise. Even inaccurate failure analysis still produces useful guardrails most of the time.

**Where can I read the paper?**
https://arxiv.org/abs/2509.25140 and the code is at https://github.com/google-research/reasoning-bank

---

**Related reading:**
- Why AI Agent Memory Systems Keep Failing (And How to Fix Yours)
- The Self-Evolving Agent Pattern That Cuts Token Usage by 6x
- How We Built a Memory System That Actually Works for Multi-Agent Systems
