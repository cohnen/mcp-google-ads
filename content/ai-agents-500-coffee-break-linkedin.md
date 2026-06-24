My coffee break cost $472 and my AI agent was still running

I pulled up the API dashboard and there it was.

$472.18 charged in 9 minutes and 43 seconds. 847 API calls.

The little spinner in the terminal was still going. My agent was still running, still spending, still doing whatever it was doing.

I had no idea what that was.

I'd walked away for coffee.

I'd given it a simple task. "Research the competitive landscape for AI agent tools." Ten minutes earlier that sounded harmless.

The agent was supposed to:
- Search a few sources
- Compile findings
- Write a summary

Instead it hit a gap in its logic. Couldn't decide which sources were credible.

So it did what agents do.

It spawned a sub-agent to evaluate credibility. That sub-agent wasn't sure about the evaluation criteria, so it spawned another sub-agent to define them. Then another to cross-reference. And another.

None of them broke. None of them errored out.

They were all working exactly as designed, talking to each other at high API rates, solving nothing, burning my credits like kindling.

I sat there watching the call count climb and realized this wasn't a bug. This was the default.

---

Here's the thing nobody tells you about AI agents.

They don't think in lines. They think in loops.

You give a chatbot a prompt, it gives you an answer, done.

You give an agent a goal, it reasons, acts, observes the result, and reasons again.

That loop is what makes agents powerful. It's also what makes them dangerous to your budget.

The "Reason + Act" pattern (ReAct, if you've seen the term) is the industry standard for building agents. Every major platform uses it.

The problem is that when an agent can't solve something, it doesn't stop. It loops.

And in a multi-agent setup, when one agent loops, it drags others into the loop with it. You don't get one expensive mistake. You get a chain reaction.

Most people building agents right now are focused on making them smarter:
- Better prompts
- More tools
- Bigger context windows

Almost nobody is building cost controls. I wasn't.

I'd given my agent access to 30 tools. Web search, file system, code execution, database queries. I wanted it to be capable.

But a generalist agent with 30 tools spends most of its context window maintaining awareness of tools it doesn't need for the current task. It gets distracted. It wastes tokens.

And when it fails, it has 30 different directions to spiral.

The $472 wasn't caused by one bad decision. It was caused by a structural problem I'd built into the system from the start.

---

I tore the whole thing down and rebuilt it around one rule.

My agents have to be cheaper to run than the value they create.

Sounds obvious. Wasn't obvious when I was building.

**The architecture change.**

Instead of one generalist agent with 30 tools, I built a parent agent that does nothing but route tasks to specialists.

The parent can't write code. Can't search the web. Can't touch the database.

It can only look at an incoming task and decide which specialist handles it.

Each specialist gets 3-5 tools max:
- The email specialist gets email tools
- The research specialist gets search tools
- When the task is done, the specialist is destroyed

Specialists are faster, more accurate, and dramatically cheaper because they're not carrying 25 irrelevant tools in their context.

**The model tiering.**

I stopped using my most expensive model for everything.

I'd been running Claude Opus on every step. Routing, classification, data extraction, final writing. That's like paying a senior engineer to sort your mail.

Now 90% of the work runs on Flash-tier models. Simple classification, data extraction, routing decisions, all cheap.

The expensive model only wakes up for the final output. The complex refactor. The decision that actually requires deep reasoning.

My API costs dropped by 70% and the output quality didn't change, because the expensive model was never adding value on the simple tasks anyway.

**The hard cap.**

This was the hardest to learn.

My agents are now limited to 10 loops. If they haven't solved the problem in 10 attempts, they stop and notify me.

No infinite loops. No chain reactions. No $472 surprises.

I also set a dollar limit. $40 per sub-agent per task. If a specialist hits $40, it's done, regardless of whether it finished.

My agents still do everything they did before.

They just can't do it forever.

Go check your agent settings right now. If there's no max_iterations cap, you're one ambiguous prompt away from learning this lesson the expensive way.
