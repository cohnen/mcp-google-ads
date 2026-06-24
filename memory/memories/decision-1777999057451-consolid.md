---
id: decision-1777999057451-consolid
category: decision
confidence: 0.8
tags: ["skills", "infrastructure", "workspaces", "agents"]
lifecycle: active
created: 2026-05-05T16:37:37.450Z
last_accessed: 2026-05-05T16:37:37.450Z
access_count: 0
---
Consolidated all skills into ~/.claude/skills/ (42 skills, one source of truth). Symlinked into every workspace's .agents/skills/ so all agents see all skills and can write without permission prompts. Old project-local dirs backed up as .bak. Root cause: skills were fragmented across ~/.claude/skills/ (write-blocked), project/.claude/skills/, and project/.agents/skills/ — agents in other workspaces had zero access to project-specific skills. (source: Jai directive, 2026-05-05)
