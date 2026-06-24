# TOOLS.md - Local Notes

## Kimaki Kanban — Multi-Agent Workflow Templates

Kanban is a SQLite-backed task board for orchestrating multi-step workflows via Kimaki agents. It supports **brand-agnostic workflow templates** — YAML DAGs with `{{variable}}` interpolation that you stamp per tenant.

```
Location: /Users/clawdbot/clawd/workspace/kimaki-kanban/
Commands:  bun /Users/clawdbot/clawd/workspace/kimaki-kanban/src/cli.mjs
Dispatcher: bun /Users/clawdbot/clawd/workspace/kimaki-kanban/src/dispatcher.mjs
Dashboard:  bun /Users/clawdbot/clawd/workspace/kimaki-kanban/src/server.mjs
Templates:  /Users/clawdbot/clawd/workspace/kimaki-kanban/templates/
Skill:      /Users/clawdbot/clawd/workspace/kimaki-kanban/skills/kanban/SKILL.md
```

### Quick Reference

| Command | Purpose |
|---------|---------|
| `kanban init` | Initialize the kanban SQLite DB |
| `kanban templates --details` | List available workflow templates with variables + tasks |
| `kanban stamp <name> --var k=v` | Instantiate a template for a tenant (creates task DAG) |
| `kanban list --tenant X` | See all tasks for a tenant |
| `kanban show <id>` | Inspect a task (deps, events, runs, parent results) |
| `kanban complete <id> --summary "..."` | Mark done (auto-promotes children) |
| `kanban block <id> --reason "..."` | Block — needs human input |
| `kanban stamp-help` | Full agent guide for building templates |

### Available Templates

| Template | Tasks | Flow |
|----------|-------|------|
| `blog-social-campaign` | 3 | research (keywords + Reddit pain + PAA) → AEO triplet publish → multi-platform distribution |
| `ai-visibility-sprint` | 6 | AI citation audit → gap analysis → content overhaul → review site claiming → distribute → weekly tracking setup |
| `product-launch` | 4 | positioning → assets → directory listing + social announcement |
| `b2b-outreach` | 4 | scrape → deep research → email crafting → send (human gate) |
| `seo-silo` | 4 | keyword silo → hub pages → spoke pages → off-page |

### When to Use Which Template

| Situation | Template | Stamp Example |
|-----------|----------|---------------|
| Publishing a new article/topic | `blog-social-campaign` | `--var topic="solar chargers" --var tenant=nomadixgear` |
| AI search visibility audit or "are we showing up in AI?" | `ai-visibility-sprint` | `--var brand=aiwithjai --var tenant=aiwithjai` |
| Launching a new product/feature | `product-launch` | `--var product="HyperFrames" --var tenant=aiwithjai` |
| Cold outreach to new vertical | `b2b-outreach` | `--var vertical=resorts --var tenant=nomadixgear` |
| Building organic traffic in a category | `seo-silo` | `--var seed_keyword="solar chargers" --var tenant=nomadixgear` |

### Stamping Examples

```bash
# Blog campaign for a tenant
bun /Users/clawdbot/clawd/workspace/kimaki-kanban/src/cli.mjs stamp blog-social-campaign \
  --var topic="solar chargers" \
  --var tenant=nomadixgear \
  --var audience=campers

# Product launch
bun workspace/kimaki-kanban/src/cli.mjs stamp product-launch \
  --var product="HyperFrames" \
  --var tenant=aiwithjai

# B2B outreach
bun workspace/kimaki-kanban/src/cli.mjs stamp b2b-outreach \
  --var vertical=resorts \
  --var tenant=nomadixgear \
  --var region=Caribbean
```

### Starting the Dispatcher

```bash
bun /Users/clawdbot/clawd/workspace/kimaki-kanban/src/dispatcher.mjs \
  --interval 30 \
  --workdir /path/to/project \
  --channel <discord-channel-id> \
  --agent general
```

The dispatcher polls `ready` tasks and spawns Kimaki worker threads. Complete a task and its children auto-promote.

### Worker Skill

When a kanban worker session starts, it loads `skills/kanban/SKILL.md` which provides the complete loop for completing/blocking tasks and stamping templates.

## Project Locations

### Newsletter
**Path:** `/Users/Shared/clawd/newsletter`

## X/Twitter Accounts

### @AIwithJai (30160358)
**POSTING METHOD: `twitter-api-v2` npm package (OAuth 1.0a)**
- Credentials: `/Users/Shared/clawd/newsletter/.env` (TWITTER_API_KEY, TWITTER_API_SECRET, TWITTER_ACCESS_TOKEN, TWITTER_ACCESS_TOKEN_SECRET)
- Post threads: `client.v2.tweetThread([...])` — handles IDs, chaining, timing automatically
- NEVER ask Jai for tokens. Method is established.

### @LinkedGraphix (1597076852451037184)
- Uses env vars: `$X_AUTH_TOKEN_LINKEDGRAPHIX`, `$X_CT0_LINKEDGRAPHIX`

### bird CLI (read-only + @LinkedGraphix posting)
- Read-only for @AIwithJai (tweet reads, search, mentions)
- Cookie auth stored in `~/.config/bird/auth.env`
- bird CLI (GraphQL) gets error 344 "daily limit" for @AIwithJai posting — DO NOT use bird to post as @AIwithJai

# List recent files
gog drive search "*" --max 20

# Search for specific files
gog drive search "nomadix" --max 50

# Get sheet metadata
gog sheets metadata <sheetId> --json

# Read a range
gog sheets get <sheetId> "Sheet1!A1:Z100" --json

# Update cells
gog sheets update <sheetId> "Sheet1!A1:B2" --values-json '[["A","B"],["1","2"]]' --input USER_ENTERED

# Append rows
gog sheets append <sheetId> "Sheet1!A:C" --values-json '[["x","y","z"]]' --insert INSERT_ROWS

# Clear a range
gog sheets clear <sheetId> "Sheet1!A2:Z"

# First-time setup
gog auth credentials /path/to/client_secret.json
gog auth add <email> --services gmail,calendar,drive,docs,sheets,contacts
gog auth list

# Set default account (optional)
export GOG_ACCOUNT=your@email.com

## Sending Messages to Archie
**Working pattern (use session key directly):**
sessions_send(sessionKey="agent:archie:discord:channel:1472707282780426300", message="...")

**Note:** `sessions_send(label="archie")` requires a `main` session which only exists after Archie's keepalive cron runs with `sessionTarget: main`. Until that's stable, use the session key above.

## Perplexity Deep Research (Local Skill)
Location: `/Users/clawdbot/clawd/skills/perplexity-research/`

### Quick Search
/Users/clawdbot/clawd/skills/perplexity-research/perplexity-research.sh \
 --query "your search query" \
 --mode quick

### Deep Research
--query "your complex research question" \
 --mode deep

### Models
- `perplexity/sonar-deep-research` (deep mode)

Both models are free via OpenRouter. Uses `OPENROUTER_API_KEY` from env.

## X Research (Local Skill)
Location: `/Users/clawdbot/clawd/skills/x-research/`

X/Twitter research agent modeled after Claude Code's native research.

/Users/clawdbot/clawd/skills/x-research/x-research.sh \
 --query "OpenClaw skills" \
 --time 24h

### Options
- `--query`: Search query (required)
- `--time`: Time filter (`1h`, `24h`, `today`, `7d`, `30d`)
- `--analyze`: Enable AI synthesis/analysis

# Find trending topics
x-research --query "AI agents" --time 24h

# Search specific user
x-research --query "from:@elonmusk AI" --time 7d

# Deep research with analysis
x-research --query "what are people saying about NVDA" --time today --analyze

Uses AIwithJai credentials from env. Returns tweets with engagement metrics and links.

# Using LinkedGraphix account
bird whoami --auth-token "$X_AUTH_TOKEN_LINKEDGRAPHIX" --ct0 "$X_CT0_LINKEDGRAPHIX"

# Search examples (either account)
bird search "LinkedIn infographics" -n 20
bird user-tweets @handle -n 10