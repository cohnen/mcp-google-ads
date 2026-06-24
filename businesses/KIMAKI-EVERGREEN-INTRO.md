# Message to Kimaki: Evergreen Document System

Hey Kimaki, we set up a new project memory system called **Evergreen Documents**. Here's the deal:

## What they are
Living files that capture the current state of each business/project. Instead of re-discovering context every session, you read the evergreen.md first and you're instantly caught up.

## Where they live
```
/Users/clawdbot/clawd/businesses/
├── nomadixgear-sa/
│   ├── evergreen.md          ← company bible (products, contacts, decisions, hard rules)
│   ├── operations/evergreen.md ← CRM, bookkeeping, shipping
│   ├── enchantents/evergreen.md ← B2B resort outreach
│   └── nomadixgear/evergreen.md  ← DTC consumer brand
└── aiwithjai/
    └── evergreen.md          ← content strategy, X, WordPress
```

Each one has a matching `tasks.md` next to it.

## What you need to do
1. **On startup**: If your task touches a business, read its evergreen.md + tasks.md BEFORE anything else
2. **Before closing a session**: If you changed anything (completed a task, made a decision, found a blocker, learned a lesson), UPDATE the evergreen.md and tasks.md
3. **When in doubt**: Read the company-level evergreen first, then drill into the brand

## How this is different from memory writes
- **Evergreen docs** = project STATE (what's working, what's blocked, what's next, who to contact)
- **Memory writes** = INSIGHTS (user preferences, tool quirks, workflow patterns)

Use both. Evergreen for project tracking, memory for lessons.

## Where this is wired in
- Your AGENTS.md Startup Ritual now includes reading evergreen docs
- The Memory System section explains when to use evergreen vs memory writes
- Your project-specific AGENTS.md/CLAUDE.md files point to the relevant evergreen paths
- Memex wiki has an entry: `evergreen_documents.md`
- Full protocol skill: `skill_view(name='evergreen-documents')`

That's it. Read on startup, update on close. No more cold starts.
