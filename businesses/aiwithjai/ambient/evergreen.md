last_verified: 2026-05-19
# Evergreen Document: Ambient

> **Last updated**: 2026-05-13
> **Updated by**: Kestrel (session ses_1dcbc5f3bffew0OxJHdc91opMu)
> **Project status**: concept — pre-build, business intelligence phase

## What Is This Project?

**Ambient** — Turn your browser history into agent context. Zero onboarding, instant expertise.

Your browser history is the most valuable training data you own. Every site you visit, product you research, competitor you study, pricing page you screenshot — that behavioral data, structured and fed to an agent, makes it understand your business better than any onboarding call.

Ambient is a browser extension + API layer that captures browsing behavior passively, structures it into a semantic "context graph," and feeds that context to any AI agent via API or MCP integration. The longer you use it, the richer your agent context becomes.

## The Insight

Every AI tool asks the same 20 questions. Every agent starts from zero. Every onboarding flow is friction. Your browsing behavior already contains all the answers — it just needs structure.

Browser history reveals:
- What you're researching (competitors, markets, tools)
- What you're comparing (pricing pages, alternatives)
- What you're building (docs, Stack Overflow, GitHub)
- Who you're talking to (email, Slack, Discord)
- What you're buying (e-commerce, SaaS signups)

## Product Architecture

```
Browser Extension → Context Pipeline → Context Graph → Agent API
                       ↓
                  [Ambient Graph]
                  - Business profile
                  - Competitive intel
                  - Tool stack map
                  - Buying signals
                  - Expertise map
                  - Research history
                       ↓
              Any agent queries your graph
              instead of asking you questions
```

### Components
1. **Browser Extension** (Chromium + Firefox) — captures behavior passively
2. **Context Pipeline** — LLM-powered categorization (entities, topics, intent signals)
3. **Context Graph** — Vector store + knowledge graph hybrid
4. **Agent API** — REST + MCP server, `GET /context?domain=business` returns structured agent context
5. **Privacy Layer** — Local processing first, PII stripping, granular permissions per agent

## Target Market

### Wedge
Founders, operators, and power users already using 3+ AI tools daily.

### Expand
- Teams (shared context graphs)
- Agencies (client intelligence)
- Sales teams (prospect research history)

### Scale
B2B SaaS — every AI product onboards faster with Ambient context.

## Business Model

- **Free tier**: Personal context graph, up to 30 days of history, 3 agent connections
- **Pro ($19/mo)**: Unlimited history, unlimited agents, advanced context categories, API access
- **Team ($49/user/mo)**: Shared context graphs, team intelligence, admin controls
- **Enterprise**: Custom, self-hosted option, compliance, SSO, audit logs

## The Moat

1. **Accumulation advantage**: 6 months of browsing data > any onboarding form. Can't be recreated. Can't be imported. Only compounds.
2. **Network effects**: More users → better context categorization → better structured output → better agent results
3. **Switching cost**: Leaving means losing accumulated context. Your agent literally knows less without it.
4. **Distribution**: Agent platforms integrate Ambient as a context source. Once integrated, removal degrades their experience.

## Go-To-Market

1. **Phase 1 — Extension launch**: Chrome extension, individual users, "connect your browsing to your agents"
2. **Phase 2 — MCP integration**: Become a context source for Claude, ChatGPT, Cursor, Copilot. One API call, agents know you.
3. **Phase 3 — Agent platforms**: AI companies white-label Ambient as their onboarding. "Skip setup — connect Ambient"
4. **Phase 4 — Team intelligence**: Shared graphs, org-wide context, new hires get context from day one

## Why Now

- Agent ecosystem exploding (Claude, ChatGPT, Cursor, Copilot, Windsurf, Replit)
- Every agent has the same cold-start problem
- MCP protocol makes context injection standardized
- Browser extensions have matured enough for real-time processing
- Users are already comfortable with "personalization" (Spotify, TikTok algorithm)

## Privacy (Feature, Not Afterthought)

- All processing happens locally first
- User sees exactly what enters their context graph
- Granular controls: exclude domains, time ranges, private browsing
- Each agent gets scoped access
- Zero-knowledge proof architecture for enterprise
- "Your browser history is yours. You choose who sees what."

## Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Privacy perception ("spyware") | High | Local-first, transparent, user-controlled |
| Browser API limitations (MV3) | Medium | Workarounds exist, Chromium dominance helps |
| Cold start (empty graph day 1) | Medium | Import existing history, quick wins |
| Browser companies build native | Low | Not their business model |
| "Creepy factor" | High | Exceptional UX + trust-building from day one |

## Current State

- **Phase**: Concept / pre-build
- **Next**: Validate demand, define MVP scope, start building extension

## File Locations

| What | Path |
|------|------|
| Project root | `/Users/clawdbot/clawd/businesses/aiwithjai/ambient/` |
| Brand assets | `/Users/clawdbot/clawd/businesses/aiwithjai/ambient/brand/` |
| This evergreen | `/Users/clawdbot/clawd/businesses/aiwithjai/ambient/evergreen.md` |

## Next Session Start Here

1. Run `mktg init` to populate brand/ directory
2. Define MVP scope (what ships in v0.1)
3. Start Chrome extension scaffolding
4. Design context graph schema

## Additional Context (2026-05-19)
Automated browser interaction is paused due to repeated failures and irrelevant content being returned. Manual confirmation of the next step is required to proceed with any task.
