---
id: rule-1777999765645-smm-cont
category: rule
confidence: 1
tags: ["smm", "social-media", "hook-generator", "posting", "procedure", "aiwithjai"]
lifecycle: active
created: 2026-05-05T16:49:25.645Z
last_accessed: 2026-05-05T16:49:25.645Z
access_count: 0
---
**SMM Content Drafting Procedure (Mandatory — 2026-05-05):**

1. **ALWAYS use the hook generator skill** before writing any social post draft. Load the skill, run the script. If Gemini CLI fails (no API key), fall back to loading the hook database directly and generating hooks using proven patterns from `database/twitter-hooks.json`.

2. **ALWAYS post full thread text inline in Discord.** Jairo reads every word before approving. Never just link to a file. Never just summarize. Full text, tweet by tweet.

3. **NEVER publish to @AIwithJai without explicit approval** after Jairo has read the entire post.

4. Hook database path: `/Users/clawdbot/.claude/skills/hook-generator-openclaw/database/twitter-hooks.json`
5. Hook skill path: `/Users/clawdbot/.claude/skills/hook-generator-openclaw/SKILL.md`
6. Known issue: Gemini CLI often has no API key configured. Manual pattern-based generation from the database is the working fallback.

(source: Jairo directive, 2026-05-05)
