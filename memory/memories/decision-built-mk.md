---
id: decision-1778626597824-built-mk
category: decision
confidence: 0.8
tags: ["marketing", "mktg-cli", "orchestration", "skills", "cmo"]
lifecycle: active
created: 2026-05-12T22:56:37.824Z
last_accessed: 2026-05-12T22:56:37.824Z
access_count: 0
---
Built mktg-orchestrator skill at ~/.claude/skills/mktg-orchestrator/SKILL.md. Thin wrapper that delegates marketing tasks to `mktg cmo` CLI for full 57-skill orchestration. Three modes: full orchestration (mktg cmo), task queue (mktg plan), single skill (mktg run). Key insight: agents weren't using the mktg CLI because nothing told them to — the orchestration layer existed but wasn't wired into agent behavior. Also discovered brand files are missing (mktg doctor shows 10/10 missing), needs `mktg init`. Updated AGENTS.md with mandatory marketing delegation rule. (source: session ses_1e22dd077ffeVVrSag65IqY1mE, 2026-05-12)
