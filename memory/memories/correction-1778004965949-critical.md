---
id: correction-1778004965949-critical
category: correction
confidence: 0.8
tags: ["correction", "frustration", "overengineering", "listen-first", "emotional-detection", "nlm-wiki"]
lifecycle: active
created: 2026-05-05T18:16:05.948Z
last_accessed: 2026-05-05T18:16:05.948Z
access_count: 0
---
CRITICAL correction on emotional detection design. Jairo's actual flow: (1) NLM nightly session summarization writes to wiki — add "emotional responses" subtitle to THAT prompt. (2) Wiki accumulates emotional phrases from sessions. (3) Periodically review wiki and add phrases to emotional-triggers.json. (4) Plugin detects known phrases in conversation → writes memory with trigger + lesson. NOT: distillation in dream cycle plugin, NOT model enrichment at detection time, NOT distillEmotionalResponses function I built. I kept layering complexity instead of listening to the simple instruction.
