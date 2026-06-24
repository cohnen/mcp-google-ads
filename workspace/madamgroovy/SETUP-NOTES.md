# Setup Notes — Madam Groovy OpenClaw Instance

## Status: IN PROGRESS (2026-02-28)
---

## Pending Items

### 1. WhatsApp Number
- Source: Spare SIM at Jai's farm
- Action: Activate SIM, register WhatsApp, QR scan to link to OpenClaw
- Status: PENDING

### 2. Server Provisioning
- Options: ClawHosters (~€5-8/mo) or Hetzner
- Preferred: ClawHosters (1-click OpenClaw install)
- Status: PENDING (waiting for WhatsApp number first)

### 3. OpenCodeZen Account (Big Pickle — FREE)
- Sign up at: https://opencode.ai/auth
- Add billing details (required for API key, but Big Pickle is free tier)
- Copy API key
- Status: PENDING — Jai to create account

### 4. OpenRouter Account (GPT-4o backup)
- Sign up at: https://openrouter.ai
- Add credits (~$5-10 to start)
- Model to use: openai/gpt-4o
- Status: PENDING — only if Harmony doesn't like Big Pickle

### 5. ChatGPT Data Export
- Harmony requested account download from ChatGPT
- When received: Place conversations.json + memory.json in workspace/madamgroovy/chatgpt-export/
- Process: Parse and enrich SOUL.md + MEMORY.md with her personality/knowledge

## Workspace Files (READY)
SOUL.md, Status= READY, Notes=Built from brand profile + voice guide
IDENTITY.md, Status= READY, Notes=Agent name/role
USER.md, Status= READY, Notes=About Harmony
MEMORY.md, Status= READY, Notes=Brand knowledge base
AGENTS.md, Status= READY, Notes=Workspace rules
chatgpt-export/, Status=⏳ PENDING, Notes=Will enrich SOUL.md when received

## Next Steps (In Order)
1. [ ] Jai activates spare SIM, registers WhatsApp
2. [ ] Jai creates OpenCodeZen account → sends API key
3. [ ] Provision server (Hetzner/ClawHosters)
4. [ ] Run `openclaw onboard --install-daemon` on server
5. [ ] Configure WhatsApp channel with her number
6. [ ] Copy workspace files to server
7. [ ] Configure agent with Big Pickle model
8. [ ] Generate WhatsApp pairing
9. [ ] Receive ChatGPT export → enrich SOUL.md
10. [ ] Surprise reveal

## Source Material Used
- `/Users/Shared/clawd/newsletter/brands/madamgroovy.com/content/02-strategy/influencer-outreach-toolkit.md`

*Prepared by Clawd (Chief of Staff) — 2026-02-28*