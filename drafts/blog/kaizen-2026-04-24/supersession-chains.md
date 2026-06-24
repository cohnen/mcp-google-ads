# Supersession Chains — How to Track Facts That Change Over Time

Your AI agent knows your deployment region is `us-east-1`. Then you move to `eu-west-1`. Now both facts exist in your memory store. When the agent retrieves "deployment region," it gets two conflicting answers.

This is the **stale fact problem** — and it gets worse the longer your agent runs. Every preference change, every renamed variable, every office move creates a conflict between old and new knowledge.

**Supersession chains** solve this cleanly: instead of deleting old facts, you keep them with a forward pointer to the new version. You get a linked list of fact evolution — full audit trail, no data loss, and the agent always knows which fact is current.

## The Problem With Deletion

The naive approach to stale facts is deletion. When a fact changes, delete the old one, insert the new one.

This breaks in three ways:

1. **You lose audit history.** When did the fact change? What was the old value? Gone.
2. **You break concurrent sessions.** Agent A learns the new fact. Agent B still has the old fact in context. Deleting the old record doesn't fix B's working memory.
3. **You can't undo mistakes.** If the agent "supersedes" a correct fact with a wrong one, you've destroyed the correct version.

Deletion is destructive. Supersession chains are additive.

## How Supersession Chains Work

The pattern is simple. Each memory record gets a `superseded_by` field:

```
┌──────────────────────────────────────────────────┐
│  Fact: deployment_region = "us-east-1"           │
│  Created: 2026-01-15                              │
│  Superseded by: fact_882a                         │
│  ID: fact_117b                                    │
└──────────┬───────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────┐
│  Fact: deployment_region = "eu-west-1"           │
│  Created: 2026-04-10                              │
│  Superseded by: fact_c43f                         │
│  ID: fact_882a                                    │
└──────────┬───────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────┐
│  Fact: deployment_region = "ap-southeast-1"      │
│  Created: 2026-04-20                              │
│  Superseded by: NULL  ← this is the current one  │
│  ID: fact_c43f                                    │
└──────────────────────────────────────────────────┘
```

To find the current value, follow the chain to the end (where `superseded_by` is NULL). To see the history, traverse backwards from any node.

## Origin

The supersession chain pattern was introduced by **Cloudflare's Agent Memory** system, announced during Agents Week in April 2026. Their [blog post](https://blog.cloudflare.com/introducing-agent-memory/) describes a managed memory service for AI agents that uses supersession chains as the core mechanism for fact versioning.

From their architecture:

> Facts and instructions are keyed. Each gets a normalized topic key, and when a new memory has the same key as an existing one, the old memory is superseded rather than deleted. This creates a version chain with a forward pointer from the old memory to the new memory.

Cloudflare runs this at scale using Durable Objects with SQLite storage, Vectorize for embedding search, and a multi-stage retrieval pipeline. But the pattern itself is framework-agnostic. You can implement it with any database.

## Building It With SQLite

Here's how to implement supersession chains with SQLite — the stack we use (libsql + FTS5 + embeddings).

### Schema

```sql
CREATE TABLE memories (
    id TEXT PRIMARY KEY,
    topic_key TEXT NOT NULL,
    content TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'fact',  -- fact, event, instruction, task
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    superseded_by TEXT,
    session_id TEXT,
    embedding BLOB,

    FOREIGN KEY (superseded_by) REFERENCES memories(id)
);

-- Fast lookup: find the current value for any topic
CREATE INDEX idx_memories_topic_current
    ON memories(topic_key, superseded_by)
    WHERE superseded_by IS NULL;

-- Traverse the chain backwards
CREATE INDEX idx_memories_superseded_by
    ON memories(superseded_by);
```

The key insight: `topic_key` is a normalized identifier. "Deployment Region", "deploy region", and "what region do we deploy to" all normalize to the same key (e.g., `deployment_region`). When a new fact arrives with the same topic key as an existing current fact, you supersede — don't duplicate.

### Writing a Fact

```typescript
interface Memory {
    id: string
    topicKey: string
    content: string
    type: 'fact' | 'event' | 'instruction' | 'task'
    sessionId?: string
}

async function upsertFact(memory: Memory, db: Database): Promise<void> {
    // Find the current fact for this topic
    const current = db.prepare(`
        SELECT id FROM memories
        WHERE topic_key = ?
          AND superseded_by IS NULL
          AND type = 'fact'
        LIMIT 1
    `).get(memory.topicKey)

    if (current) {
        // Supersede the old fact
        db.prepare(`
            UPDATE memories
            SET superseded_by = ?
            WHERE id = ?
        `).run(memory.id, current.id)
    }

    // Insert the new fact
    db.prepare(`
        INSERT INTO memories (id, topic_key, content, type, session_id)
        VALUES (?, ?, ?, ?, ?)
    `).run(memory.id, memory.topicKey, memory.content, memory.type, memory.sessionId)
}
```

### Reading the Current Fact

```typescript
async function getCurrentFact(topicKey: string, db: Database): Promise<Memory | null> {
    return db.prepare(`
        SELECT * FROM memories
        WHERE topic_key = ?
          AND superseded_by IS NULL
          AND type = 'fact'
        ORDER BY created_at DESC
        LIMIT 1
    `).get(topicKey)
}
```

### Traversing the History

```typescript
async function getFactHistory(topicKey: string, db: Database): Promise<Memory[]> {
    // Get the current fact
    const current = await getCurrentFact(topicKey, db)
    if (!current) return []

    // Walk the chain backwards
    const chain: Memory[] = [current]
    let nextId = current.id

    while (true) {
        const predecessor = db.prepare(`
            SELECT * FROM memories
            WHERE superseded_by = ?
            ORDER BY created_at DESC
            LIMIT 1
        `).get(nextId)

        if (!predecessor) break
        chain.push(predecessor)
        nextId = predecessor.id
    }

    return chain.reverse() // oldest → newest
}
```

### Combined With Vector Search

Supersession chains don't replace vector search — they layer on top of it. When retrieving memories via embedding similarity:

```typescript
async function searchMemories(query: string, db: Database): Promise<Memory[]> {
    // 1. Get candidates from vector/FTS search
    const candidates = await vectorSearch(query, { limit: 20 })

    // 2. For each candidate, check if it's been superseded
    const current = candidates.filter(m => m.superseded_by === null)

    // 3. For superseded results, follow the chain to the current version
    const resolved = await Promise.all(
        candidates
            .filter(m => m.superseded_by !== null)
            .map(m => followChain(m.superseded_by, db))
    )

    // 4. Merge, deduplicate, and return
    return deduplicate([...current, ...resolved.flat()])
}
```

This is the key retrieval pattern: when a vector search surfaces an old fact, you follow the chain forward to find the current version. The embedding might match the old phrasing better, but you always return the current truth.

## Why This Matters for Wiki Memory

We're building [Hermes](https://github.com/nousresearch/hermes-agent) — an agent framework with wiki-style memory. Each wiki entry is a living document that agents can read and update.

Supersession chains map perfectly to this model:

- **Wiki page = topic key.** Each page has a canonical subject.
- **Page revision = chain node.** Each edit creates a new node, superseding the previous.
- **Page history = the chain itself.** Full revision log, traversable in both directions.

The wiki metaphor makes supersession chains intuitive even for non-technical users. "Show me how this page changed over time" is just "walk the chain."

## When to Use Supersession Chains

Use them for:

- **Facts that change:** preferences, configuration, team members, deployment targets
- **Instructions that evolve:** coding standards, workflow procedures, review criteria
- **Anything auditable:** compliance requirements, decision logs, incident timelines

Don't use them for:

- **Events:** "deployed v2.3 on April 10" is immutable — it happened, it doesn't get superseded
- **Tasks:** ephemeral by nature, just expire them
- **Raw conversation:** too noisy, extract the facts first

## The Bigger Picture

Supersession chains are part of a broader shift in how we think about agent memory. The old model was "remember everything, search with embeddings." The new model is structured: classify memories by type, key them by topic, and handle versioning explicitly.

Cloudflare's Agent Memory does this with a four-type taxonomy (facts, events, instructions, tasks) and automatic supersession for facts and instructions. It's the right abstraction. Facts change — your memory system should track how they change, not just overwrite the old version.

The implementation is straightforward. The schema fits in a single SQLite table. The query patterns are simple joins. The hard part isn't the code — it's deciding what counts as a "fact" vs an "event," and normalizing topic keys consistently. Get those right and the chains take care of themselves.

**Sources:**
- [Cloudflare Agent Memory blog post](https://blog.cloudflare.com/introducing-agent-memory/)
- [Hermes Agent Framework](https://github.com/nousresearch/hermes-agent)
