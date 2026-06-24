# Ambient — Tasks

> **Last updated**: 2026-05-13
> **Status**: Pre-build / concept validation

## 🟢 Completed

- [x] Business concept and positioning defined
- [x] Evergreen document created
- [x] Project folder structured under aiwithjai
- [x] `mktg init` — brand/ populated (56 skills, 5 agents)
- [x] Brand files filled (voice, positioning, audience, competitors, landscape, creative-kit, stack, keywords)
- [x] Routing table updated (tasks.md #14)
- [x] Competitor analysis written (Rewind, Recall, Pieces, Mem, ChatGPT Memory)
- [x] Keyword plan + content clusters defined

## 🟡 In Progress

- [ ] Validate demand — post concept thread on X/Twitter, gauge reactions
- [ ] Name + domain availability check (ambient.dev, useambient.com, getambient.com)

## 🔵 Next Up (Ordered)

- [ ] Define MVP scope (v0.1) — what ships in first extension release
- [ ] Write v0.1 spec: Chrome extension reads last 30 days of history, extracts structured context, serves via local API
- [ ] Scaffold Chrome extension (Manifest V3, TypeScript, Vite)
- [ ] Design context graph schema — entities (business, competitor, tool, topic), signals (visit frequency, time spent, search queries)
- [ ] Build context pipeline prototype — raw history → LLM categorization → structured JSON
- [ ] Build local HTTP server — extension serves context at localhost:PORT/context
- [ ] MCP server wrapper — expose localhost context to any MCP-compatible agent
- [ ] Privacy controls — domain exclusion list, time range filters, per-agent scoped access

## 📋 Backlog (Not Started)

- [ ] Landing page — copy + design (use brand/ creative-kit)
- [ ] Agent API spec — REST endpoints, auth, scoping
- [ ] Landing page deployment (Vercel or Cloudflare Pages)
- [ ] X/Twitter account setup (@ambient or @useambient)
- [ ] GitHub repo — public, open-source extension code
- [ ] Pre-launch content: 3 thought leadership articles on agent context problem
- [ ] Product Hunt launch prep
- [ ] Firefox extension port
- [ ] Team/shared context graphs design
- [ ] Enterprise tier features (SSO, audit log, self-hosted option)
- [ ] Integration with Cursor, Windsurf, Replit (MCP native)

## ❌ Blocked / Waiting

- [ ] Domain purchase (waiting on name finalization)
- [ ] X/Twitter handle (waiting on name finalization)

## Automations

| What | When | Agent |
|------|------|-------|
| Weekly competitor check | Monday 09:00 UTC | competitive-scanner |
| Landscape refresh | 1st of month | landscape-scan via mktg |
| Brand file audit | Bi-weekly | document-review via mktg |

## Decisions Log

- **2026-05-13**: Project name = "Ambient". Browser extension + API + MCP = core product. Target = founders/operators using 3+ AI tools. Pricing = Free/$19/$49. Moat = accumulation advantage.
