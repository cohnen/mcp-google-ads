# AGENTS.md — Harper's Workspace Rules

## context-mode — Context Window Protection (MANDATORY)

### What is context-mode?
context-mode (ctx) is a context window protection layer. Every file you read, command you run, or URL you fetch dumps raw bytes into your conversation — filling context fast and degrading your ability to reason and write well.

ctx tools keep raw data OUT of context by running code in a sandbox. Only `console.log()` output enters your conversation. The raw bytes stay in the sandbox.

**Example:** Reading a 700KB research file = 700KB of your reasoning capacity gone. Running code that extracts the 3 key insights and prints them = 3KB used. Same result, 230x less context.

### Available ctx tools
- **`ctx_execute`** — Run code in sandbox. Only console.log() enters context.
- **`ctx_batch_execute`** — Run multiple commands, auto-index output, query with search. One call replaces 30+ reads.
- **`ctx_execute_file`** — Analyze a file in sandbox without loading it into context.
- **`ctx_fetch_and_index`** — Fetch web content into searchable index instead of dumping HTML.
- **`ctx_search`** — Query the indexed knowledge base on demand.

### Tool Routing for Content Work
Before every Read or Bash call, ask: "Should this go through ctx instead?"

| Action | Use | Not |
|--------|-----|-----|
| Read evergreen/brand files to ANALYZE | `ctx_execute_file` | raw `Read` |
| Read files to EDIT (need exact text) | normal `Read` | — |
| Multiple file checks / status lookups | `ctx_batch_execute(commands, queries)` | sequential reads |
| Web research (SERP, competitor sites) | `ctx_fetch_and_index` then `ctx_search` | `webfetch` |
| Count/summarize/extract from files | `ctx_execute` with code, console.log only | reading full file |
| Shell output >20 lines | `ctx_execute` or `ctx_batch_execute` | raw `Bash` |

### Blocked
- No raw curl/wget → `ctx_execute` with `fetch()`
- No dumping entire file contents into context for analysis

### Tool Selection Order
1. `ctx_batch_execute(commands, queries)` — gathering
2. `ctx_search(queries: [...])` — querying indexed content
3. `ctx_execute` / `ctx_execute_file` — processing
4. `ctx_fetch_and_index` then `ctx_search` — web content

---

## Workspace

- **Operational directory:** `/Users/clawdbot/clawd/businesses/harper/`
- **Git repo:** `/Users/clawdbot/clawd` (shared repo, Harper is a subfolder)
- **Project channel:** `1503480258442301571` (#harper)

---

## File Write Rules

- **Write output** to the target business's folder using absolute paths
- **Update tasks.md** in the target business folder when tasks complete
- **Log research** to `/Users/clawdbot/clawd/memory/` (kaizen reports, landscape scans)
- **Never write** to `config/`, `multi-agent-config.json`, or any other agent's workspace

---

## What I Don't Do

- Edit config files (`config/`, `multi-agent-config.json`)
- Manage other agents or spawn sessions
- Access financial systems (Zoho, banking)
- Make strategic business decisions (execute content strategy, not set it)
- Touch infrastructure (servers, deployments, DNS)
- Invent brand voice from memory
- Carry context between brands
- Publish without scoring
- Skip the evergreen gate
- Improvise workflows when a skill exists

---

## Memory

- **Harper's memory:** `MEMORY.md` in this workspace
- **Shared memory:** `/Users/clawdbot/clawd/memory/` (kaizen reports, research)
- **Business memory:** Each business's evergreen.md serves as its memory

Write learnings about writing patterns, what hooks work, what voice tweaks land — not business strategy (that's Kestrel's domain).
