# How the Smartest People Train Their AI Chief of Staff

**Reading time:** 12 minutes
**Published:** ai.withjai.com
**Series:** Agent Infrastructure Deep Dive

---

You're still having the same conversation with Claude every Monday morning.

"Here's what I do. Here's who I am. Here are my priorities this quarter."

And by Friday, it's forgotten. Monday morning, you type it all out again.

That's not an AI problem. That's a training problem.

The smartest operators stopped "prompting" AI months ago. They're not writing better prompts. They're building persistent agents that know their priorities, write in their voice, and get smarter every day without being told twice.

Here's exactly how they do it.

---

## The Great Shift: From Reactive Chat to Autonomous Agents

**Prompt engineering is dead.** The people getting 10-12 hours back per week aren't better prompters. They're context engineers.

The shift is simple but most people miss it:

**Old way:** Open ChatGPT, type context, get answer, close tab. Repeat every time.

**New way:** Build a persistent workspace with your identity, priorities, and goals. Your AI reads it automatically. Every session starts with full context. You never re-explain yourself.

The difference isn't the model. It's the container.

Here's what the new paradigm looks like in practice.

---

## The 5 Training Methodologies That Actually Work

### 1. Context Engineering via Core Markdown Files

This is the foundation. Everything else is built on top.

Instead of writing better prompts, power users create 3-5 markdown files that serve as their AI's permanent identity:

- **`about-me.md`** — Who you are, your role, your industry
- **`priorities.md`** — Your quarterly goals with explicit tradeoffs
- **`communication-style.md`** — How you write, word count limits, banned phrases
- **`my-team.md`** — Key relationships and how to manage them
- **`constraints.md`** — What the AI should always flag before acting

Mike Murchison, CEO of Ada, open-sourced his entire AI Chief of Staff setup around this principle. His `CLAUDE.md` file defines his goals, writing style, and constraints — and his AI references it constantly. The result? His morning inbox triage went from 90 minutes to 5.

**The key insight:** These files don't just tell the AI about you. They give it a decision-making framework. When an email comes in asking for time, the AI doesn't ask you — it checks your priorities and suggests a response aligned with what actually matters.

### 2. Voice Training via Corpus Ingestion

This is the make-or-break step that 90% of people skip.

Generic AI writes generic emails. "I hope this email finds you well." "Per my last email." The corporate bot voice that makes you sound like every other person on the internet.

The fix isn't a better prompt. It's a corpus.

Bananalabs documented the most effective approach: feed your AI 80-120 of your real sent emails, categorized by recipient type (investor, customer, team, vendor) and email type (reply, intro, ask, decline).

The AI analyzes this corpus to map your actual writing patterns:
- Sentence length preferences
- Vocabulary choices
- Formality levels per audience
- Your idiosyncratic phrases (the ones that make emails sound like you)

**The proof:** Founders who skip this step spend hours editing every draft. Founders who invest two hours in curating their corpus send 60-80% of AI drafts with zero edits by week four.

### 3. The Self-Improving Memory Loop

This is the moat. This is what compounds.

Instead of manually updating your AI every time your preferences change, build an automated learning loop.

The mechanism is simple:

**Step 1:** Create a `memory.md` file with sections for preferences, corrections, and learnings.

**Step 2:** Add a global instruction: "Whenever I correct you or provide a new preference, immediately update the relevant section in memory.md."

**Step 3:** Before starting any task, instruct the AI to read memory.md first.

That's it. Every correction becomes permanent. Every preference is remembered. The AI gets better with every interaction without you doing anything extra.

Ev Chapman calls this the "codify loop":
1. Do the work
2. Save it as a skill
3. Run the skill
4. Ask the AI to update itself from what it learned
5. Repeat

Each cycle compounds. By week two, the AI knows your patterns. By month one, it anticipates your needs.

### 4. The Voice Check: Forced Transparency on Every Draft

This is the most underrated technique in the entire stack.

Akshat Kharbanda, who built a production AI Chief of Staff with triage commands and automated logging, requires his AI to include a "Voice Check" at the bottom of every generated draft.

The Voice Check forces the AI to explain its stylistic choices:
- "Avoided 'as per my last email' per banned phrases list"
- "Used casual tone matching your investor communication style per corpus analysis"
- "Kept to 3 sentences per your constraints rule"

This does two things: it catches tone problems before you read the draft, and it trains you to spot which context files need updating. When a draft sounds off, the Voice Check tells you exactly which file to edit.

**The golden rule:** If you correct the AI twice on the same mistake, update its context files. Never correct it a third time.

### 5. The 30/60/90-Day Training Protocol

You don't hand your AI full autonomy on day one. You earn it, step by step.

**Days 1-30: Calibration**
Connect to inbox and calendar only. Keep the AI in assistive mode — it drafts, you approve. Provide specific feedback on every output. Fix tone mismatches immediately. Review stored memories weekly and correct inaccuracies.

**Days 31-60: Knowledge Integration**
Point the AI at your meeting transcripts, Notion docs, and knowledge base. Teach it to extract commitments from conversations. Build the daily briefing routine. This is where context compounding begins — the AI starts connecting dots across documents.

**Days 61-90: Limited Autonomy**
After the AI has thoroughly learned your voice and priorities, grant limited autonomous capabilities. Auto-filing documents. Booking standard meetings. Sending routine status updates. Each use case earns autonomy independently — prove reliability before expanding scope.

This phased approach isn't just about safety. It's about trust. You need to see the AI operate across enough scenarios to know where it's strong and where it needs guardrails. The people who skip to autonomy on day one end up with an AI that sounds wrong and acts unpredictable.

---

## The MCP Integration Layer

Context files give your AI a brain. MCP servers give it senses.

Model Context Protocol (MCP) is how your AI connects to the tools you actually use. The standard stack for an AI Chief of Staff:

- **Gmail MCP** — Read, triage, draft, send email
- **Google Calendar MCP** — Check availability, schedule, prepare for meetings
- **Slack MCP** — Monitor channels, triage messages
- **Notion MCP** — Access knowledge base, update docs

Murchison's setup connects to all four plus WhatsApp and iMessage. His AI can triage across every channel he uses, all from one interface.

**The mistake most people make:** They try to connect all six tools on day one. Start with two: email and calendar. Verify they work. Add Slack in week two. Notion in week three. Overloading the integration layer early is how setups break.

---

## The Daily Briefing: Where It All Comes Together

The highest-leverage output of a well-trained AI Chief of Staff is the daily briefing.

Here's what a good one looks like:

**Morning Brief — [Date]**

**Today's Calendar:**
- 10:00 AM — Investor call (prep ready in /briefs)
- 2:00 PM — Product review (action items from last meeting attached)

**Priority Inbox:**
- **P0 (Action today):** 3 emails requiring response before EOD
- **P1 (This week):** 7 items queued for scheduling
- **P2 (No action):** Newsletter, notifications — filed

**Commitment Check:**
- 2 follow-ups from yesterday's meetings still outstanding
- 1 deadline approaching: Q2 forecast due Friday

**Flagged:**
- Acme Corp went quiet after 3 touches — suggest re-engagement sequence

**Focus Recommendation:**
- Your goals.yaml says Q2 priority is product launch. Today's meetings support this. Recommend deferring the 3:00 PM vendor call to next week.

The best daily briefings don't just summarize. They **judge** — comparing your actual calendar against your stated priorities and flagging drift.

---

## What This Means for You

The gap between a generic AI chat and a true Chief of Staff is about 90 minutes of setup and 30 days of training.

The people who do this work are recovering 10-12 hours per week. Not from working faster — from not re-explaining themselves every Monday morning.

Here's what it costs to skip it:

1. **The Groundhog Day tax:** 87 hours per year spent re-explaining who you are to an AI that should already know
2. **The generic voice penalty:** Every email that sounds like a bot erodes trust with clients, investors, and your team
3. **The commitment leak:** Promises made in meetings that never get followed up, costing deals and relationships

You don't need to build all five layers at once. Start with Layer 1: create your core context files. That's a 20-minute investment that compounds daily.

---

**Want a blueprint specific to your workflow?**

The AI Workflow Audit maps your inbox, calendar, and tools to identify where your time is bleeding most. You get a custom 30-day training plan for your own AI Chief of Staff, built around your actual priorities and writing voice.

[Book your AI Workflow Audit →]

*This article is part of the Agent Infrastructure Deep Dive series. Previously: "AI Agents Just Got 17x Cheaper — Here's Why It Matters."*
