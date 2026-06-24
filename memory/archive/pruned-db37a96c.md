---
archived_at: 2026-05-19T00:42:50.090Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-02-02-aiwithjai-moltbot-research-guide.md::1
original_path: /Users/clawdbot/clawd/memory/2026-02-02-aiwithjai-moltbot-research-guide.md
lifecycle: archived
---
#### **3. Performance vs Quality Trade-off** (MEDIUM)
- **Problem:** "OpenClaw requires so much context and small models intelligence degrades"
- **Finding:** 8b models are 3-5x faster but lose context with 40 tool schemas
- **Verdict:** 14b+ models for quality, but 60-150s response time
- **Implication:** Need better performance optimization strategies

#### **4. Use Case Discovery Gap** (MEDIUM)
- **Problem:** "I simply can't find anything that I need to automate"
- **Reality:** Many people struggle to identify practical uses
- **Opportunity:** Share real automation examples to inspire adoption

#### **5. Moltbook/Ecosystem Confusion** (MEDIUM)
- **Problem:** Many think it's "bots controlling themselves"
- **Reality:** Humans prompting bots to post — 100% human-initiated
- **Educational Gap:** Clear explanation of how the ecosystem works

## Deep Dive: What Moltbot Actually Is

### **The Evolution Journey**
**January 2025:** Released as **Claudebot**
- Named for Claude models (Anthropic trademark concern)
- Positioned as "Claude with hands" — agentic AI

**Early 2025:** Rebranded to **Moltbot**
- Trademark forced name change
- Maintained core functionality as open-source harness

**Current (2026):** **OpenClaw** ecosystem
- Model-agnostic: Claude, OpenAI, Gemini, or local models
- Community-driven: Molt Hub with 200+ pre-built skills
- Developer-focused: Skills as "cheat sheets" for LLMs

### **Core Identity System**
Moltbot isn't just another chat interface — it has a **personality** and **long-term memory**:

#### **The "Soul" (soul.md)**
- Values, temperament, operational instructions
- Set during onboarding: "sharp-witted," "calm," "passive"
- Acts as the agent's moral compass and behavior guide

