---
id: decision-1778579951245-opencode
category: decision
confidence: 0.8
tags: ["opencode", "agents", "migration", "architecture"]
lifecycle: active
created: 2026-05-12T09:59:11.244Z
last_accessed: 2026-05-12T09:59:11.244Z
access_count: 0
---
OpenCode has native agent system: agents defined in opencode.json under "agent" key or as markdown files in ~/.config/opencode/agents/ (global) or .opencode/agents/ (project). Options: mode (primary/subagent/all), model, prompt (inline or {file:}), temperature, steps (max iterations), permission (per-tool allow/ask/deny with glob patterns), permission.task (which subagents it can invoke). Task tool lets primary agents delegate to subagents natively — no Kimaki session spawning needed for scoped tasks.

Migration plan:
- Tier 1 (native subagents): Rai, Paco, Thinker, Leads, HR, Camera Pico, Lead-Andrew-Kiefer
- Tier 2 (both): Harper, Muse — primary with Discord binding + subagent for delegation
- Tier 3 (stay Kimaki): clawd, Nomadix, WhatsApp Bridge, Madam Groovy, Teyoapa Orchestrator, GPTShop CEO
- Dead: Skye (doesn't exist), Archie (zombie — workspace files but no config)
