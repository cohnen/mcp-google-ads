---
archived_at: 2026-05-18T01:07:50.593Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-02-18.md::3
original_path: /Users/clawdbot/clawd/memory/2026-02-18.md
lifecycle: archived
---
- **Name:** Muse
- **Role:** Social media manager for @LinkedGraphix & @AIwithJai
- **Model:** Gemini 2.5-pro primary, Kimi fallback
- **Tools:** read, write, edit, exec, web_search, web_fetch, message, image
- **Workspace:** `/Users/clawdbot/clawd/workspace/muse-smm`
- **Binding:** Discord #aiwithjai (1468740111528362034)

**To complete:**
Add to `~/.openclaw/openclaw.json`:
1. Insert agent into `agents.list` (after nomadix-po)
2. Insert binding before aiwithjai-ceo binding
3. Restart gateway

**Blockers:**
- `gateway.config.patch` returning "invalid config"
- May need direct file edit with jq or manual edit

**Next step:** Complete config integration when Jai wakes up.
