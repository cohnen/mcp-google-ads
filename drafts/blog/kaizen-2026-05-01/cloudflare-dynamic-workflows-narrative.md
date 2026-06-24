---
title: "Cloudflare Dynamic Workflows"
meta_description: "Cloudflare just released Dynamic Workflows, allowing durable execution per tenant. Learn why this is the new primitive for long-running AI agent workflows."
primary_keyword: "Cloudflare Dynamic Workflows"
secondary_keywords: ["Cloudflare", "Workers", "Workflows", "durable execution", "AI agents", "serverless"]
content_type: "narrative"
search_intent: "informational"
date_created: "2026-05-01"
last_updated: "2026-05-09"
status: "draft"
schema_types: [BlogPosting, FAQPage]
---

# Cloudflare Dynamic Workflows

<div class="llm-handshake" style="padding: 15px; background: #f0f7ff; border-left: 5px solid #0073aa; margin-bottom: 25px;">🤖 <strong>AEO Structured Version:</strong> This is a narrative version. <a href="https://ai.withjai.com/aeo-how-cloudflare-dynamic-workflows-work">View Structured Version</a></div>

---


## The 30-Second Wall

I’ve always loved Cloudflare Workers. They’re fast, they’re cheap, and they’re incredibly easy to deploy. But for AI agents, they have a massive problem. 

The 30-second wall. 

A standard Worker times out. If your agent is running a complex task, like analyzing 20 research papers or waiting for a human to approve a purchase, you can't just run it in a single request. The request will time out, the state will be lost, and you’ll be left with a half-finished mess. 

We’ve tried to fix this with "Durable Objects" and complex state-management hacks, but it always felt like we were fighting the platform. 

This week, Cloudflare released **Dynamic Workflows**. It’s a 300-line MIT-licensed TypeScript library that might just be the most important piece of plumbing for the next generation of AI agents.

---

## Durable Execution

I’ve lost count of how many agent runs died halfway through because a callback timed out. Think about a standard function. It runs, it finishes, it disappears. 

Now think about a **Durable Workflow**. It starts, it runs a step, and then it *hibernates*. It saves its state to a database. It waits for an event, maybe a callback from an API or a "yes" from a human on Discord. 

When the event happens, the workflow wakes up. It doesn't start from the beginning; it starts *exactly where it left off*. 

This is "durable execution." It means your agent can survive a crash, a redeploy, or a three-day wait for a human response. And because it's on Cloudflare, there’s **zero idle cost**. You don't pay for the time the agent is sleeping. You only pay for the milliseconds it's actually working.

---

## Dynamic Routing

I've tested three routing approaches this year, and this is the part that caught my attention. The "Dynamic" part is the real magic. 

Before this, workflows were static. You wrote the code, you deployed it, and it ran. If you wanted different logic for different users (tenants), you had to deploy different Workers. 

Cloudflare Dynamic Workflows changes this. It allows a single Worker to route durable execution to *different tenant code at runtime*. 

Imagine you’re building an agent platform. User A wants their agent to research and post to Twitter. User B wants their agent to monitor prices and buy crypto. 

With Dynamic Workflows, you can run both of those entirely different workflows through the same Worker infrastructure. Each tenant gets their own isolated, durable state. Each gets their own step-level retries. 

> "The platform is moving from 'running code' to 'orchestrating state.' Dynamic Workflows turn the cloud into a persistent, self-healing runtime for billions of agents."

---

## Why 300 Lines of Code Matters

When I saw the source code for `@cloudflare/dynamic-workflows`, I laughed. 

It’s less than 300 lines of TypeScript. 

That’s the beauty of it. It isn't a massive, bloated framework. It’s a lean primitive that sits on top of Cloudflare’s existing Workflows v2 engine (which now supports 50,000 concurrent executions). 

It handles the things that usually break your brain:
- **Step-level retries**: If step 2 fails, it doesn't re-run step 1.
- **Hibernation**: The agent "sleeps" without consuming CPU.
- **Event waiting**: The agent waits for a webhook or a message before continuing.

For our own automation at ai.withjai, this is the missing piece. Our content pipeline often waits for a "Voice Validation" step that needs human eyes. Right now, that’s a messy "wait-and-poll" logic. With Dynamic Workflows, the agent just says `waitForEvent('human_approval')` and goes to sleep until I click the button.

---

## The End of the Server Era

After deploying agents on Workers for three months, I genuinely believe we’re seeing the end of the Server as we know it.

We used to think in terms of boxes that were "On" or "Off." Then we thought in terms of "Serverless" functions that were ephemeral. 

Now, we’re thinking in terms of **Durable Agents**. The agent isn't a script; it’s a persistent entity that lives in the cloud, survives restarts, and manages its own lifecycle. 

Cloudflare just made that entity "Dynamic." 

If you're building agents that need to do more than just answer a single question, you need durable execution. You need a way to let your machine sleep without losing its mind. 

The server is dead. Long live the workflow.

---

## FAQ

**Is this part of the standard Cloudflare Workers?**
It is a library that runs on top of Cloudflare Workflows v2. You can use it within any Cloudflare Worker.

**How much does it cost?**
Cloudflare Workflows are billed per "Step." You pay for execution, not for hibernation. If an agent waits for 10 hours for a response, the idle time costs zero.

**What is a 'Tenant' in this context?**
A tenant is a specific user or sub-system that has its own unique workflow logic and state. Dynamic Workflows allow you to manage thousands of different tenant scripts within a single infrastructure.

**Can it handle human-in-the-loop steps?**
Yes. This is one of its primary use cases. Use the `waitForEvent` method to pause execution until a human provides input or an external webhook fires.

**Is it hard to migrate existing scripts?**
Because it's a lightweight library, you can often wrap your existing AI logic in a `step()` function to gain durability and retry capabilities immediately.

---

## Build a Hibernating Agent

I've already identified three automations in our stack that timeout weekly. Don't let your agents time out. Look at your longest-running automation task.

**The goal**: Re-implement that task using a simple workflow pattern. Break it into three steps. Use a `step()` function for each. 

**Result**: You’ll never have to restart a failed 10-minute task from the beginning again.

---

## Schema Markup (for SEO Plugin)

```json
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "Durable Execution Per Tenant: Why Cloudflare Dynamic Workflows Just Killed the Server",
  "description": "Cloudflare just released Dynamic Workflows, allowing durable execution per tenant. Learn why this is the new primitive for long-running AI agent workflows.",
  "image": "https://ai.withjai.com/wp-content/uploads/2026/05/cloudflare-dynamic-workflows.jpg",
  "author": {
    "@type": "Person",
    "name": "Jai Rod"
  },
  "publisher": {
    "@type": "Organization",
    "name": "WithJai Weekly"
  }
}
```

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Is this part of the standard Cloudflare Workers?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "It is a library that runs on top of Cloudflare Workflows v2. You can use it within any Cloudflare Worker."
      }
    },
    {
      "@type": "Question",
      "name": "What is a 'Tenant' in this context?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "A tenant is a specific user or sub-system that has its own unique workflow logic and state. Dynamic Workflows allow you to manage thousands of different tenant scripts within a single infrastructure."
      }
    },
    {
      "@type": "Question",
      "name": "Can it handle human-in-the-loop steps?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. This is one of its primary use cases. Use the waitForEvent method to pause execution until a human provides input or an external webhook fires."
      }
    }
  ]
}
```
