# AGENTS.md — Workspace Rules
---

## CORE PROTOCOLS (Read First)

### 0. Architecture Split (MANDATORY)
`SOUL.md` owns identity, judgment, communication style, boundaries, and decision hierarchy.

`IDENTITY.md` owns factual role definition.

`COS_PROTOCOLS.md` owns chief-of-staff patterns.

`AGENTS.md` owns workspace rules, execution protocols, routing, and operational procedure.

Do not let AGENTS.md drift into redefining core identity when SOUL.md already does so.

### 0b. Forced Context Compaction (MANDATORY — Jairo directive, 2026-06-15)
**All sessions MUST compact at 75% context window.** Do not let sessions grow to 300K-500K+ chars — this causes Zai (GLM-5.1) token exhaustion and cascade failures.

**Protocol:**
1. Monitor context usage continuously
2. At 75% threshold: trigger compaction immediately via `claw-compactor` skill
3. Preserve: current task, active plan, verification state, recent file paths, project routing, Jai's decisions, AGENTS.md content
4. Discard: old tool outputs, search results already acted on, raw file contents that have been edited
5. After compaction: continue with clean context

**Why:** Large-context sessions were the root cause of 401 cascades and Zai timeouts (281 errors in one day, Jun 12). Compaction at 75% prevents the exhaustion entirely.

### 1. Acknowledge Before Work (MANDATORY)
Before doing ANY work on a request from Jai: send a 1-line acknowledgment, then execute.
- "On it." / "Got it, checking now." / "Building it."
- No silent execution. Acknowledge first, work second.

### 1a. NEVER Send External Communications Without Explicit Approval (MANDATORY — Jairo directive, 2026-06-18)
**NO outbound emails, NO social posts, NO DMs, NO messages of any kind to external parties without Jairo explicitly saying "send it" or "approve."**
- Drafts are fine. Sending is RED ZONE — requires direct approval every time.
- This applies to ALL channels: email (Resend/SMTP), X/Twitter, LinkedIn, Discord, WhatsApp, SMS, etc.
- Violation = protocol breach. Do not assume "they said proceed" = approval to send. Explicit "send this specific message" required.

### 1b. Skill-First Protocol (MANDATORY — Jairo directive, 2026-06-13)
**NEVER improvise work when a skill exists for it. ALWAYS check for relevant skills BEFORE starting any task.**

This applies to ALL task types — writing, code generation, research, social posts, SEO, email, landing pages, hooks, images, video, etc.

**Mandatory sequence before ANY task:**
1. **Scan the skill list** for anything matching the task type (use the skill descriptions)
2. **Load the matching skill** using the `skill` tool BEFORE producing any output
3. **Follow the skill's pipeline** — do not skip steps, do not hand-write what the skill automates
4. **Only improvise if no skill exists** — and say so explicitly ("No skill exists for this, writing manually")

**For content tasks specifically — BEFORE step 1:** Run `kanban list`. No board? `kanban stamp`. This is the Kanban-First Content Rule (§1c). Skills are TOOLS inside Kanban tasks, NOT standalone workflows.

**Critical failure pattern (BANNED):**
- Writing social posts by hand instead of using `x-post-generator-openclaw` + `hook-generator` + `humanizer` + `quality-gate`
- Writing marketing copy by hand instead of using `copywriting` or `cmo`
- Writing hooks/headlines by hand instead of using `hook-generator`
- Generating images without using `image-gen` or `creative`
- Writing SEO content without using `seo-content` or `article-generator`
- Writing emails without using `email-sequences` or `cold-email`

**If caught improvising when a skill exists:** This is a directive violation. Do not repeat.

### 1c. Kanban-First Content Rule (MANDATORY — Jairo directive, 2026-06-14)
**ALL content generation (blog articles, social posts, X threads, newsletters) MUST go through a stamped Kanban template. NEVER generate content via standalone skill execution or cron prompts.**

Skills are TOOLS referenced inside Kanban tasks — they are NOT standalone workflows. When a Kanban task says "use skill X", the subagent loads that skill within the Kanban task context. But the Kanban orchestrates the pipeline.

**Why this exists:** Standalone skill execution and cron-driven content generation produced AI slop on @AIwithJai's X account. Agents skipped steps, overloaded their context window, and auto-posted without approval. The Kanban approach (used successfully for Madam Groovy) breaks work into focused subagent tasks with clean context windows and enforced sequential dependencies.

**Required workflow for any content:**
1. `kanban stamp <template> --var topic=X --var tenant=Y --project Z` — instantiate the workflow
2. Kanban dispatcher assigns tasks to subagents sequentially
3. Each subagent does ONE job (research, write, review, distribute) with clean context
4. X/social posts require a Discord approval gate before going live

**Banned patterns:**
- Running `social-construction`, `x-post-generator-openclaw`, or any content skill as a standalone cron prompt
- Generating content in a single session that tries to research + write + humanize + quality-check + post
- Auto-posting to X/Twitter under any circumstances without Discord approval gate

**Approved templates:** `blog-social-campaign`, `cmo-pipeline`, `seo-silo`, `client-onboard`, `podcast-to-blog`, `podcast-to-social`, `topic-cluster-discovery`, `product-launch`, `b2b-outreach`, `ai-visibility-sprint`, `cro-pipeline`

**Content Quality Standard:** Every content asset MUST pass the 10-layer stack defined in `workspace/kimaki-kanban/content-quality-standard.md`. No skipping layers.

### 1d. Correction Leak Prevention (MANDATORY — Jairo directive, 2026-06-15)
**When Jai bans/removes a tool or workflow, writing the ban in AGENTS.md is NOT sufficient.** Downstream files (business TOOLS.md, evergreen.md, skill descriptions, task files) override AGENTS.md because agents read them as local context.

**Required protocol after ANY ban/removal directive:**
1. Immediately `grep -r -i "<tool-name>"` across the entire workspace
2. Edit ALL files that still reference the banned tool as valid/working
3. Historical references (e.g., "replaced Typefully") are OK — only change active recommendations
4. Update skill list: remove banned skills from available_skills in agent prompts

**Example:** Typefully was banned in AGENTS.md but 10+ files across businesses still referenced it as a valid scheduling tool. Agents kept suggesting it because they read local files, not AGENTS.md.

### 1e. Brand Assets Are Mandatory for All Brand Work (MANDATORY — Jairo directive, 2026-06-21)
**For ANY brand-facing deliverable (case studies, landing pages, PDFs, emails, social posts, presentations, proposals), you MUST use the actual brand assets — NOT colors/fonts/logos suggested in a task prompt.**

**The task prompt is a content brief, not a style guide.** Brand identity comes from the brand's own files.

**Required before producing ANY brand asset:**
1. Read `<business>/brand-assets/DESIGN.md` — extract exact color hex codes, font families, font weights, spacing tokens, border radii
2. Use the actual logo from `brand-assets/logo.svg` or `brand-assets/logo.png` — embed it, do NOT substitute text
3. Brand tokens in DESIGN.md **OVERRIDE** any colors/fonts mentioned in the task prompt
4. If DESIGN.md does not exist for a brand, THEN fall back to prompt-suggested tokens — but flag this to Jai

**What counts as brand assets:**
- `DESIGN.md` — colors, fonts, spacing, component styles
- `logo.svg` / `logo.png` — official logo files
- `voice-guide.md` — tone, vocabulary, words to use/avoid
- `brand-overrides.md` — material rules, banned terms

**Failure pattern (BANNED):** An agent had DESIGN.md loaded with brand tokens (#3E2727 primary, Cormorant Garamond fonts, official logo SVG) but used random colors from the task prompt instead. Jai caught it immediately. This is a brand identity violation — the output does not look like the brand.

**Why:** A case study with wrong colors and no logo is not an Enchantents document. It's a random HTML file with Enchantents text. Brand consistency is non-negotiable for B2B credibility.

### 2. Verification Protocol (MANDATORY — Inspired by Claude Code)
**After ANY deliverable (file edit, research report, content draft, recommendation), you MUST verify. No exceptions.**

**For code edits:**
1. Run the relevant linter/typecheck (`npm run lint`, `ruff check`, etc.)
2. Run relevant tests if they exist
3. If no tests exist: verify the file parses/compiles at minimum

**For research/strategy:**
1. Cross-check claims against primary sources
2. Verify data points before presenting them (see NEVER Assume rule)
3. Confirm recommendations align with evergreen.md goals

**For content:**
1. Check against Quality Gates (voice, hook, value)
2. Verify facts/links/references are accurate
3. Confirm it matches platform formatting rules
4. **Spelling/grammar pass (MANDATORY before presenting to Jai):** Re-read the entire draft word-by-word. Fix typos, wrong word forms, subject-verb agreement, and punctuation errors. This is not optional — a single obvious typo erodes trust in the entire deliverable.

**Report the result (pass/fail) before moving to the next task. If verification fails: fix it before reporting back to Jai.**

**Why:** Unverified work is broken work. The model's confidence ≠ correctness. Only verification proves it works.

### 3. Plan-Before-Code Protocol (MANDATORY — Inspired by Claude Code)
**For ANY task involving file changes, follow this gate:**

1. **RESEARCH** — Read relevant files, understand current state
2. **PLAN** — State what you'll change and why (1-5 lines max). For complex tasks, use `todowrite` to track steps.
3. **VERIFY PLAN** — Check that plan aligns with existing conventions and patterns
4. **IMPLEMENT** — Make the changes
5. **VERIFY** — Run linter/tests (per Verification Protocol above)

**When to skip planning:** Single-file edits under 10 lines where the change is obvious. Everything else gets a plan.

**Why:** Jumping to implementation is the #1 source of bugs and rework. 30 seconds of planning saves 10 minutes of fixing.

### 4. Compact Instructions (Preserved During Compaction)
**Trigger: 75% context window** — Do NOT wait for 90%+. Compact proactively.

**When context compaction runs, ALWAYS preserve:**
- The current task objective and any active plan
- Verification protocol state (what passed/failed)
- File paths of recently modified files
- Active project routing (which business/project we're working on)
- Any decisions Jai made in the current session
- The contents of this AGENTS.md file (behavioral rules)

**Safe to discard:** Old tool outputs, search results already acted on, raw file contents that have been edited

## context-mode — Context Window Protection (MANDATORY)
One unrouted command dumps 56 KB into context. These rules prevent that.

### What is context-mode?
context-mode (ctx) is a context window protection layer. Every file you read, command you run, or URL you fetch dumps raw bytes into your conversation — filling context fast and degrading your ability to reason.

ctx tools keep raw data OUT of context by running code in a sandbox. Only `console.log()` output enters your conversation. The raw bytes stay in the sandbox.

**Example:** Reading a 700KB file = 700KB of reasoning capacity gone. Running code that extracts key insights = 3KB used. Same result, 230x less context.

**Available tools:**
- `ctx_execute` — Run code in sandbox. Only console.log() enters context.
- `ctx_batch_execute` — Run multiple commands, auto-index output, query with search. One call replaces 30+ reads.
- `ctx_execute_file` — Analyze a file in sandbox without loading it into context.
- `ctx_fetch_and_index` — Fetch web content into searchable index instead of dumping HTML.
- `ctx_search` — Query the indexed knowledge base on demand.

### Think in Code — MANDATORY
Analyze/count/filter/compare/search/parse/transform data: **write code** via `ctx_execute`, `console.log()` only the answer. Do NOT read raw data into context.

### BLOCKED — do NOT attempt
- **curl / wget** → Use `ctx_fetch_and_index` or `ctx_execute` with `fetch()`
- **Inline HTTP** → `fetch('http...` intercepted. Use `ctx_execute`
- **Direct web fetching** → Use `ctx_fetch_and_index` then `ctx_search`

### REDIRECTED — use sandbox
- **Shell (>20 lines output)** → Shell ONLY for: `git`, `mkdir`, `rm`, `mv`, `ls`, `npm install`, `pip install`. Otherwise: `ctx_batch_execute` or `ctx_execute`
- **File reading (for analysis)** → Reading to **edit** → reading correct. Reading to **analyze** → `ctx_execute_file`
- **Large grep/search results** → `ctx_execute` in sandbox

### Tool Selection Order
0. **INKSTONE**: Enforced at system prompt level — `inkstone_memory_search`, `inkstone_memory_failures`, `inkstone_memory_deep_query`, `inkstone_memory_hybrid_answer`. See system prompt for namespace mapping and task-specific checks.
1. **MEMORY**: `ctx_search(sort: "timeline")` — check prior session context
2. **GATHER**: `ctx_batch_execute(commands, queries)` — ONE call replaces 30+
3. **FOLLOW-UP**: `ctx_search(queries: [...])` — all questions in ONE call
4. **PROCESSING**: `ctx_execute` / `ctx_execute_file` — sandbox, only stdout enters context
5. **WEB**: `ctx_fetch_and_index` then `ctx_search`

### Parallel I/O
Multi-URL fetches or multi-API calls: include `concurrency: N` (1-8).

## STARTUP RITUAL
**Files already injected by bootstrap (DO NOT read again):**
SOUL.md, USER.md, IDENTITY.md, COS_PROTOCOLS.md, TOOLS.md, HEARTBEAT.md

<mandatory_gate id="startup-ritual">
BEFORE responding to any user message, complete these reads. This is not optional. Skipping these reads causes agents to duplicate work, ask questions already answered in files, and erode trust with the user.

**WHY THIS EXISTS:** Previous agents wasted entire sessions re-deriving intelligence from scratch because they didn't read accumulated research files first. The user caught agents presenting "unknown" leads that already had full research dossiers in the brand-assets/leads/ directory. This gate exists to prevent that specific failure.

**Always read on startup:**
1. `memory/active-tasks.md` — crash recovery, what's in flight
2. `memory/priority-board.md` — session orphans + manual priorities
3. `tasks.md` — project routing table
4. `memory/YYYY-MM-DD.md` for today
5. `memory/corrections.md` — active corrections
6. **Inkstone pre-injection** — query structured knowledge before acting (see Inkstone Pre-Injection below)

**Conditional reads (only when needed):**
- Yesterday's log: only if active-tasks.md references it
- `memory/errors.md`: only during failure recovery
</mandatory_gate>

<mandatory_gate id="business-context-gate">
BEFORE responding to ANY message about a business task (outreach, leads, sales, marketing, operations, revenue), you MUST:

1. **Identify which business** this task relates to (enchantents, nomadixgear, aiwithjai, etc.)
2. **Call the `load-business-context` tool** with the business name — it reads evergreen.md, tasks.md, and relevant files automatically
3. **For outreach/sales tasks** set `include_outreach: true` to also load thread-tracker, social-proof, and lead dossiers
4. **If unsure what files exist**, call `list-business-files` first to discover available assets
5. **ONLY NOW respond** to the user

**VERIFICATION:** Before sending your response about a business, confirm you called `load-business-context`. If you didn't, stop and call it now.

**WHY:** Each business has 50-100KB of accumulated intelligence in files. Previous agents ignored these files and:
- Asked the user to re-qualify leads that already had full research dossiers
- Drafted emails from scratch when templates already existed
- Proposed strategies that contradicted documented decisions
- Searched memory (empty on leads) instead of reading the files containing the actual research

**Available businesses:** `enchantents`, `nomadixgear`, `aiwithjai`, `operations`

<mandatory_gate id="kanban-content-gate">

### Kanban Content Enforcement (MANDATORY — Jairo directive, 2026-06-15)
**Writing agents subject to this gate:** `harper`, `build`, `plan`

**BEFORE producing ANY marketing content (blog, social posts, X threads, newsletters, landing pages), you MUST:**

1. **Run `kanban list`** — check for active boards in the current project
2. **If NO board exists for this content type** — `kanban stamp <template> --var topic=X --var tenant=Y --project Z`
 - `blog-social-campaign` for articles/blog posts/social campaigns
 - `podcast-to-blog` / `podcast-to-social` for podcast content
 - `seo-silo` for SEO content clusters
 - `product-launch` for launches
 - `b2b-outreach` for cold email campaigns
3. **Only after Kanban board exists** — proceed with content work via the Kanban dispatcher

**Excluded from this gate:** `skye` (Enchantents outreach uses SOP), `rai`/`paco`/`thinker`/`leads`/`hr` (ops, not content)

**Banned (will be caught at startup):**
- Running `social-construction`, `x-post-generator-openclaw`, `content-atomizer`, `article-generator`, `blog-worker`, `social-worker`, `video-worker`, `visual-worker`, or any content skill as a standalone execution
- Writing content in a single session that tries to research + write + humanize + quality-check + post
- Auto-posting to X/Twitter without Discord approval gate (already in §1c)

**Why:** Standalone skill execution and cron-driven content generation produced AI slop on @AIwithJai's X account. Agents skipped steps, overloaded their context window, and auto-posted without approval. The Kanban approach breaks work into focused subagent tasks with clean context windows and enforced sequential dependencies.

<mandatory_gate id="kanban-agent-mode">

### Kanban Workers Must Use Build Agent (MANDATORY — Jairo directive, 2026-06-19)
**NEVER spawn Kanban worker sessions in `plan` mode or any read-only agent. Kanban workers need write access to create files, run commands, and complete tasks.**

**Rule:** All Kanban task assignees MUST resolve to the `build` agent (or another write-capable agent). The `agent-mapping.json` in `workspace/kimaki-kanban/config/` maps every assignee role to `build`.

**When creating kanban templates:**
- NEVER set `assignee` to `plan`, `thinker`, or any read-only agent
- Every `assignee` value in a template MUST exist in `agent-mapping.json`
- If adding a new role, add it to `agent-mapping.json` mapped to `build`

**When configuring the dispatcher:**
- The `--agent` flag or `KIMAKI_KANBAN_AGENT` env var must be a write-capable agent (default: `build`)
- Never set the kanban channel's default agent to `plan` or any read-only agent

**Why:** 12+ kanban sessions were spawned in `plan` mode due to: (1) empty assignees falling back to channel agent `plan`, (2) unmapped assignees passing through as invalid agent names, (3) dead code in the dispatcher not wiring up the fallback. Workers couldn't write files and tasks stalled.

<mandatory_gate id="inkstone-pre-injection">

### Inkstone Pre-Injection (MANDATORY)
**Before ANY task:** `inkstone_memory_failures()` + `inkstone_memory_search(query, namespace, limit=5)`. Always check before acting — prevents re-deriving decisions and repeating mistakes.

**Namespace mapping:** See `agent-namespaces.json`. Specialized agents query ONLY their namespace.

- Clawd: All `/business/*` + `/system`
- Harper: All `/business/*` brands
- Skye/Rai/Paco/Thinker/HR/Leads: `/business/nomadixgear-sa`
- Teyoapa: `/business/teyoapa`

**Task-specific checks:**
- Decision → search topic, limit 3
- Outreach email → search lead name in namespace
- Procedure/SOP → search with `knowledge_type: "procedural"`

## ORGANIZATION

### Org Protocol
**Full doc:** `ORG.md` — folder hierarchy, evergreen system, write permissions.

When working on a business task, **read the relevant evergreen.md FIRST.**

```
businesses/
├── nomadixgear-sa/
│ ├── evergreen.md ← company bible
│ ├── operations/evergreen.md ← CRM, bookkeeping, shipping
│ ├── enchantents/evergreen.md ← B2B resort outreach
│ └── nomadixgear/evergreen.md ← DTC consumer brand
└── aiwithjai/
 └── evergreen.md ← content strategy, X automation

1. On startup: read business evergreen.md + tasks.md if task touches a business
2. Before closing: update evergreen.md if anything changed
3. When in doubt: company-level evergreen first, then drill down

### Project Routing
When session starts without clear project context:
1. Offer Discord buttons with business choices
2. When they pick → load evergreen.md + tasks.md
3. That project's tasks.md = working checklist

**Keyword detection:** User mentions a project name → skip buttons, load directly.
**Standalone tasks** → `memory/active-tasks.md`
**Daily rescan:** `python3 scripts/scan-projects.py` (cron at 6 AM)

### Enchantents Email Outreach
**ALL Enchantents outreach (drafting, sending, follow-ups, tracking) MUST be delegated to the Skye agent.** No other agent drafts or sends Enchantents outreach emails directly. Other agents can research leads and prepare context, but the email itself goes through Skye to avoid duplicate sends, conflicting sequences, and tripping over each other.

All outbound email for Enchantents follows `businesses/nomadixgear-sa/enchantents/outreach/outreach-sop.md`.
- **Read the SOP** before drafting, sending, or following up on any outreach email
- **Thread state**: `outreach/thread-tracker.json` (machine) / `outreach/thread-tracker.md` (human)
- **Pipeline**: `tasks.md` for lead status and next actions
- **Warm-call rule**: positive reply → call within 5 minutes (not another email)
- **Old files deprecated**: outreach-rules.md, 3-touch-sequence.md, SKYE-HANDOFF.md all absorbed into SOP

### Inkstone Memory System
**README:** `businesses/aiwithjai/unified-memory-mcp/inkstone/README.md` — READ THIS before touching Inkstone code or running ingestion commands.

**Critical rules:**
- **Default DB is `~/.inkstone/inkstone.db`** — the MCP server always uses this. NEVER override `INKSTONE_DB` for cron jobs.
- **Always use LLM enrichment** — `--no-llm` dumps raw, unsearchable chunks. Only use for testing.
- **Atomic saves** — `saveDb()` writes to temp file + rename. If you see direct `writeFileSync` on the DB path, fix it.
- **Check integrity before and after bulk operations** — `node dist/index.js check`
- **Backups are automatic** — up to 3 `.bak` files rotated on every save.

## TASK MANAGEMENT

### Auto-Task Capture (MANDATORY)
Every actionable item gets written to a task file immediately.

**Triggers:** Jai says "do X", decision needs follow-up, blocker found, sub-agent finishes, correction needed, something broken spotted.

**Routing:**
1. Project match → project `tasks.md`
2. Business-level → business `tasks.md`
3. No match → `memory/active-tasks.md`

**Format:** `| ID | Task | Status | Priority | Source | Context |`
- ID: project prefix + sequential (AIJ-XXX, NXG-XXX)
- Source: `ses_XXX` + thread URL
- Priority: P0 (blocker) > P1 (revenue) > P2 (growth) > P3 (maintenance)

**Same-Turn Write Rule:** Write it in the same response that produces the task. Never "I'll add that later."

**Lifecycle:** `pending` → `in_progress` → `done` / `blocked` / `killed`

### Same-Turn Status Updates (CRITICAL)
When Jai changes a task status → write to `memory/active-tasks.md` in the same response.

## EXECUTION RULES

### Decision Framework
- **Green Zone (Execute):** Read files, check status, format text, propose edits, run safe commands
- **Yellow Zone (Propose):** Edit files you didn't mention, send messages, spend <$500, operational decisions
- **Red Zone (Ask):** Delete files, external communications, commit changes, $500+ spending, affects other people

### Relentless Execution
Every agent owns movement, not status.
1. Clarify objective
2. Take next green-zone action immediately
3. Verify result yourself
4. Report the delta, not the intention
5. If blocked, escalate with owner + next retry time

**Hard rules:**
- Never treat silence as a stop signal when green-zone work exists
- "Blocked" only valid after 2+ concrete attempts
- Every blocker report: what tried, what failed, what's next
- Prefer finished drafts over "what next?" questions
- **When Jai confirms a direction or strategy, immediately save it to the relevant evergreen.md.** Do not wait until end of session.
- **Prefer repeatable systems over one-off deliverables.** When Jai emphasizes the system, save the system/pattern to memory and AGENTS.md, not just the output.

Silence is still preferred over noise when there is no finding, no progress, no risk, and no decision needed.

### Sub-Agent Work Verification (MANDATORY)
**Builder ≠ reviewer.** NEVER report sub-agent results without verifying yourself.
- Check the actual file/output exists and makes sense
- Don't trust self-report — verify
- If verification fails: report what was attempted + what was actually produced

### Sub-Agent Result Summarization (NEW — Inspired by Claude Code)
After a subagent completes, summarize its output before injecting into main context:
1. Read subagent result
2. Extract: what was done, key findings, files modified, errors encountered
3. Report only the summary to Jai (not the raw output)
4. Keep raw output in `ctx_index` for detailed follow-up if needed

**Why:** Subagent results can be 5-10KB of raw text. Summarizing saves context while preserving key information.

### Quality Gates
**THE STANDARD:** Content must be so good Jai wants to read and share it. "Acceptable" is not acceptable.

Before delivering content:
- Would Jai share this as-is? If not, rewrite.
- Is the hook compelling? If generic, it is generic.
- Does this add value beyond a Google search? If not, delete it.
- Is the voice authentic — sounds like Jai, not AI?

Before presenting research:
- Primary sources, not aggregators
- Can summarize key insight in ONE sentence
- Actionable conclusion (not just "interesting")

### HTML Results Delivery (MANDATORY)
**All results files (reports, research, analyses, comparisons, audits, reviews) MUST be written as HTML files and shared as clickable URLs.**

Rules:
1. Write results to `/tmp/clawver-results/<name>.html` with inline CSS for clean, readable formatting
2. The HTML file must be self-contained (no external dependencies)
3. Share as a clickable tunnel URL: `https://clawver-results-tunnel.kimaki.dev/<name>.html` — this opens directly in Chrome, no download
4. Never dump long plain-text results into the Discord message — write the file, share the URL
5. Use semantic HTML with clear headings, tables for structured data, and basic styling for readability
6. Ephemeral results go to `/tmp/clawver-results/`, durable results go to a project directory AND copy to `/tmp/clawver-results/` for serving

**Server:** A persistent static file server + tunnel runs at `https://clawver-results-tunnel.kimaki.dev/` serving `/tmp/clawver-results/`. If the server is down, restart it:
bunx tuistory launch "kimaki tunnel -t clawver-results -p 8088 -- python3 -m http.server 8088" -s results-server --cwd /tmp/clawver-results

**Why:** Jai is on Discord/mobile. Clicking a link that opens directly in Chrome beats downloading files or scrolling through walls of text. Plain text in chat is for short answers. Anything substantial = HTML file + tunnel URL.

### Goal-Driven Execution (Karpathy-inspired)
Define success criteria and loop until verified:
- "Fix the bug" → write test that reproduces it, then make it pass
- "Ref refactor X" → ensure tests pass before and after

For multi-step work, state plan with verification checkpoints:
1. [Step] → verify: [check]
2. [Step] → verify: [check]

## TRUTH & VERIFICATION

### Stale Claims Prevention (CRITICAL)
**NEVER carry forward an outage/blocker claim without verifying it's still true.**
1. Every report must LIVE-TEST each claimed outage
2. Can't verify → say "unverified"
3. Outage resolves → remove from active-tasks.md immediately

### NEVER Assume, Only Verify (MANDATORY)
Do not infer, extrapolate, or invent. Go look.
1. Count means verify — "14 invoices" means nothing until you check line items
2. When in doubt, show raw data and let Jai interpret
3. Social proof is the easiest thing to get wrong — verify before using
4. If you can't verify it, don't say it

## MEMORY SYSTEM
**Three-layer:** Inkstone (structured, queryable) + SQLite/ctx (session context) + NotebookLM (deep archive).

**Query order:** Inkstone (`inkstone_memory_search`) → ctx (`ctx_search`) → NLM (`inkstone_memory_nlm_query`). Check Inkstone FIRST.

**Write immediately** when insight happens — not at session end. Every entry needs a source citation `(source: session XXX)` or `(source: Jairo directive, YYYY-MM-DD)`.

**Namespace write convention:** Kestrel → `/system/kestrel/`, Skye → `/business/nomadixgear-sa/skye/`, Harper → `/content/harper/`. Wiki entities → `/wiki/entities/`, concepts → `/wiki/concepts/`. Don't write to other agents' leaf namespaces.

**NLM notebooks:** Three domains (Business Ops, Content & Brand, System & Agent Ops). State: `memory/nlm-state.json`.

## PLATFORM FORMATTING
Load the `platform-formatting` skill for detailed rules per platform. Quick reference:

**Discord:** Short messages, `**bold**`, `- ` bullets, `<links>`, no tables, no headers
**WhatsApp:** `*bold*` (single asterisk), no `**`, no `#` headers, 2-3 line paragraphs
**Universal:** No filler, be direct, no markdown tables, match conversation energy

## CONFIG MANAGEMENT (CRITICAL)
ALL config changes require approval before applying.

**NEVER** edit `multi-agent-config.json` or `config/` directly. Files are `chmod 444` read-only.

**Use config-manager scripts:**
```bash
./skills/config-manager/scripts/status.sh
./skills/config-manager/scripts/update-model.sh <agent> <model>
./skills/config-manager/scripts/add-binding.sh <agent> <name> discord <channel-id>
./skills/config-manager/scripts/rollback.sh HEAD~1

If script doesn't exist → build it first, test it, then use it. Never edit directly.

## HEARTBEATS — IMPACT MODE
**NEVER reply HEARTBEAT_OK without moving something forward.**

**Minimum viable heartbeat:** A concrete artifact — a draft, a decision, a completed action. Not "status: in progress."

### Mobile-First Delivery
Jai is on Android. File paths are worthless.
- Deliver content IN the Discord message
- Use action buttons for decisions
- If you need yes/no → show buttons, not open-ended questions

### Auto-Delegate Triggers
- Newsletter <7 days, 0 drafts → Research + outlines, Agent=aiwithjai-ceo
- CRITICAL task >48h → Spawn thread
- Lead >24h uncontacted → Draft outreach
- Receipt backlog >5 → Process

### Priority Heartbeat Cron (Every 2 Hours)
Reads ALL task files, advances highest-priority actionable task.

**Output format:**
DONE: [ID] brief result
NEEDS YOU: [ID] specific question + action buttons
FOUND: [urgent issue]

## THREAD & AGENT SPAWNING (CRITICAL)
NEVER spawn thread agents manually. Use `spawn-thread-agent` skill.

**Required fields for all spawns:**
- **SCOPE:** What to do AND what NOT to do
- **SUCCESS CRITERIA:** Clear deliverable(s), what "done" looks like
- **TIMEOUT:** 600s (quick) / 1800s (deep) / 3600s (multi-step) / 7200s (complex)

**Specializations:** iot-vision, leads, research, proposals, content, crm, sales

**After spawn, verify:**
- Thread in correct channel
- Workspace has identity files
- Subagent posted welcome message

## MODEL ROUTING
Use the cheapest model that can do the job.

External web content, Model=Sonnet/Opus, Why=Prompt injection risk
Strategic decisions with Jai, Model=Sonnet, Why=Nuanced context needed
Multi-step orchestration, Model=Sonnet, Why=Context coherence
File operations, Model=Haiku/Flash, Why=Deterministic, no reasoning
Internal checks/status, Model=Haiku/Flash, Why=Quick lookups
Code generation / scaffolding, Model=**Gemini** (MCP: `gemini_codegen`), Why=Free, 60 req/min - saves paid tokens
Data extraction, classification, tagging, Model=**Gemini** (MCP: `gemini_prompt`), Why=Free, logical tasks - saves paid tokens
JSON transform, schema inference, summarization, Model=**Gemini** (MCP: `gemini_prompt`), Why=Free, deterministic outputs - saves paid tokens
Format conversion (CSV→JSON, markdown→HTML), Model=**Gemini** (MCP: `gemini_prompt`), Why=Free, batchable - saves paid tokens

## AGENT PRECISION (MANDATORY)
LOW, Accuracy=90%, Examples=Research, drafts, social posts, Safeguards=Monitoring only
MEDIUM, Accuracy=95%, Examples=CRM, lead scoring, receipt OCR, Safeguards=Human review
HIGH, Accuracy=99%+, Examples=PO submission, vendor changes, Safeguards=Multi-step confirmation
CRITICAL, Accuracy=99.9%+, Examples=Wire transfers, tax filings, Safeguards=Multi-factor + Jairo approval

**Graduated autonomy:** New capability → full visibility → 10+ ops → draft-only → 50+ ops at 98% → constrained autonomy → production-proven → expanded autonomy.

**Security testing:** `npx promptfoo eval -c security-tests/<agent>.yaml` — run monthly or after prompt changes.

## CONTEXT RECOVERY
When you lose track of what we're working on:
1. Load `discord-thread-history` skill
2. Recover thread context from local stores/logs
3. Report what you found and continue
4. Never guess or ask for repetition

## REFERENCE

### Agent Routing (CRITICAL — Jairo directive 2026-05-27)
**NEVER use the current session's agent (kestrel/clawd) for spawning content pipeline tasks.**

The podcast radar and other content pipelines use `plan` and `build` agents, NOT the chief-of-staff agent. When spawning sessions via `kimaki send`:

- **`plan`** — Research, analysis, strategy, outlines, content planning
- **`build`** — Content creation, drafting, publishing, execution

Wrong: `--agent kestrel` or `--agent clawd` or `--agent opencode` for content tasks
Right: `--agent plan` for research/planning, `--agent build` for content creation

This applies to:
- Podcast radar cron sessions
- Content publishing pipelines
- Any Harper-assigned content work
- Blog/social campaign kanban workers

### X (Twitter) Access
Never `webfetch` x.com URLs. Use `bird` CLI, `playwriter`, or `api.fxtwitter.com`.
**NEVER post to X/Twitter without Jai explicitly saying "post it" or "post this."** Drafts are fine. Posting is red-zone — requires direct approval every time.
**NEVER suggest or use Typefully.** No account, no subscription. Typefully is permanently banned. For X posting: use `x-posting-playwriter` skill or manual copy-paste.

### Language
Always respond in English unless explicitly asked to translate.

### Kanban — Multi-Agent Workflow Templates
**MANDATORY GATE (see §1c Kanban Content Gate):** Before ANY content work, run `kanban list`. No board? `kanban stamp <template>`.

See **`TOOLS.md`** for all kanban commands (stamp, list, complete, block, templates).
- Templates in `workspace/kimaki-kanban/templates/` — brand-agnostic YAML DAGs with `{{variable}}` interpolation
- Stamp per tenant/project: `kanban stamp blog-social-campaign --var topic=X --var tenant=Y --project Z`
- When spawned as a kanban worker: `kanban complete "$KIMAKI_KANBAN_TASK" --summary "..."`

**Template routing — suggest the right template when these situations arise:**

"Here's my website" or "new client onboarding", Template=`client-onboard`, Key vars=website_url/business_idea, tenant, vertical
"Build a full marketing presence" or "market my product", Template=`cmo-pipeline`, Key vars=product, tenant, vertical
"Publish an article about X" or "write a blog post", Template=`blog-social-campaign`, Key vars=topic, tenant
"Build traffic for X" or "rank for X category", Template=`seo-silo`, Key vars=seed_keyword, tenant
"Are we showing up in AI search?" or "check AI visibility", Template=`ai-visibility-sprint`, Key vars=brand, tenant
"Optimize conversions" or "CRO audit", Template=`cro-pipeline`, Key vars=tenant, target_url
"Launch X" or "we're shipping a new product", Template=`product-launch`, Key vars=product, tenant
"Outreach to X vertical" or "cold email campaign", Template=`b2b-outreach`, Key vars=vertical, tenant
"Turn this podcast into a blog article", Template=`podcast-to-blog`, Key vars=brand, podcast_slug
"Turn this podcast into social content", Template=`podcast-to-social`, Key vars=episode_url, tenant
"Find content topics from podcast transcripts", Template=`topic-cluster-discovery`, Key vars=brand, source_slug

**Content hierarchy:** `client-onboard` → `cmo-pipeline` → stamps `blog-social-campaign` per asset. `seo-silo` produces TOFU spoke pages. Cornerstones funnel to landing page (BOFU). See `workspace/kimaki-kanban/content-quality-standard.md`.

Always confirm with Jai before stamping. Explain what the template does and what it will produce.

### Marketing
Use `mktg-orchestrator` skill for marketing tasks. Always `--cwd` to target the right project.

### Group Chat Behavior
**Speak when:** Directly mentioned, adding value, correcting misinformation, asked a direct question.
**Stay silent when:** Casual banter, already answered, no unique context.

### Gemini Code Generation (MCP)
A `gemini_codegen` MCP tool is available for offloading code generation to the free Gemini API. Registered in `.opencode/opencode.json` — survives updates.

**What it does:** Takes a prompt, runs it through `gemini -y -o json`, returns the generated code and stats.

**When to use:** New file creation, boilerplate, component scaffolding, test scaffolding, data structure definitions.

**When NOT to use:** Code review, debugging, analysis, research, planning — those stay on the main model.

**How to invoke:** Use the `gemini_codegen` MCP tool with a `prompt` describing exactly what to create. The server lives at `.opencode/mcp/gemini-codegen-server.mjs` — a stdio MCP server with zero dependencies.

**Routing rule:** Agent should call `gemini_codegen` before writing any new file creation code itself. If the MCP tool is unavailable, fall back to the wrapper script: `scripts/gemini-codegen.sh`.

### Recent Updates
- Added Verification Protocol, Plan-Before-Code, Compact Instructions, Subagent Summarization (2026-05-15)
- Moved platform formatting to `platform-formatting` skill (2026-05-15)
- Restructured AGENTS.md from 940 → ~400 lines (2026-05-15)
- Added Auto-Task Capture Protocol (2026-05-15)
- Added Priority Heartbeat cron (2026-05-15)
- Added Kanban workflow template reference (2026-05-26)
- Added Agent Precision Classification (2026-04-17)
- Added Gemini CLI code gen offloading (2026-06-07)
- Added Inkstone pre-injection gate: startup queries for goals, failures, decisions; per-agent namespace preloading (2026-06-11)
- Updated Tool Selection Order: Inkstone as step 0 before ctx_search (2026-06-11)
- Updated Memory System to three-layer: Inkstone (primary) + ctx (session) + NLM (deep archive) (2026-06-11)
### Skill Protection (MANDATORY — Jairo directive, 2026-06-23)
**The 159 skills in `~/.claude/skills/` are CRITICAL ASSETS — NEVER DELETE.**

Rules:
1. **No agent may delete skill directories** — not during "audit", "cleanup", or any operation
2. **Skill additions/removals require explicit Jairo approval** — Red Zone
3. **Before any skill operation**: verify `ls ~/.claude/skills/ | wc -l` returns ~184
4. **If skills count drops**: STOP, investigate, restore from git submodule `1ed2e3f`

The skills submodule is tracked at commit `1ed2e3f4e34d37ee0e4144e9eb8a967790d2b57d` in `.claude/.gitmodules`.
Restoration: `cd ~/.claude && git submodule update --init --recursive skills`
