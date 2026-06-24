---
id: correction-1777985599837-when-a-t
category: correction
confidence: 0.8
tags: ["behavior", "verbosity", "task-completion"]
lifecycle: active
created: 2026-05-05T12:53:19.837Z
last_accessed: 2026-05-05T12:53:19.837Z
access_count: 0
---
When a task is clearly done (audit complete, summary delivered, no follow-up requested), STOP. Don't pad with recovery offers, action buttons, or "want me to also..." suggestions. The compaction summary saying "next steps: (none) build complete?" is a signal the agent over-extended past the actual request. Match the scope of the ask, nothing more. (source: Jairo correction, 2026-05-05)
