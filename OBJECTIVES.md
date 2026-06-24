# OBJECTIVES.md — Strategic Priorities
*Read this every heartbeat. These are the goals that must relentlessly advance.*

---

## Active Objectives

### OBJ-1: Nomadix → AI Chat-First ERP
**Why:** Build the product we sell to LatAm businesses. Nomadix is the proof of concept.
**Plan:** `drafts/nomadix-erp-hardening-plan.md`
**Current phase:** Phase 1 — Foundation
**Next milestone:** Bigin MCP configured → test all Zoho tools → write-back working
**Blocked by:** Zoho Bigin MCP not configured (need Archie to set up)
**Cadence:** Weekly progress check every Monday 9 AM
**Owner:** clawd + nomadix agent
**Target:** Productize as Tektiqua ERP (Month 4+)

*Progress log:*
- 2026-03-02: Zoho audit complete. Bigin MCP missing. Books MCP configured but untested. Archie request drafted.
- 2026-03-02 15:00: Tested Books MCP endpoint (Rai's URL: `https://clawver-897673316.zohomcp.com/mcp/message`). All tool calls returned "Error while executing tool" — likely authentication issue, expired key, or organization ID mismatch. Books MCP not functional. Need fresh credentials or different endpoint.

### OBJ-2: AEO/GEO Content Engine (ai.withjai.com)
**Why:** Own AI search for OpenClaw + AI agents topics. Long-term distribution moat.
**Plan:** `drafts/notebooklm-aeo-geo-workflow.md`
**Integration:** `skills/aeo-content-engine/` (from newsletter project scripts)
**Current phase:** Pipeline integration
**Next milestone:** 3 pilot AEO posts from OpenClaw NotebookLM → live on ai.withjai.com
**Blocked by:** Need NotebookLM URL for OpenClaw notebook (from Jai)
**Cadence:** 2-3 posts/week when operational
**Owner:** clawd + aiwithjai-ceo agent
**Target:** ai.withjai.com = authoritative source cited by AI engines

- 2026-03-02: Full pipeline mapped. Newsletter project has all scripts (Playwright mindmap extractor, Q&A extractor, AEO 9-phase pipeline, WordPress publisher). Integration plan ready. Need NotebookLM URL.
- 2026-03-02 14:00: NotebookLM URL provided: `https://notebooklm.google.com/notebook/1a02c99d-4ac1-4f15-8cbe-c65a70dd75b5?authuser=3`. First extraction test: no nodes file generated (script likely hit auth or browser issue). Need Chrome CDP debugging port active (9222).
- 2026-03-02 14:45: Attempted autonomous Chrome CDP launch. Script ran but waited for manual auth (headless Chrome can't authenticate).
- 2026-03-02 14:55: Copied chrome-bridge skill from newsletter project to clawd. This script connects to YOUR existing authenticated Chrome (port 9222) and preserves sessions. Solution: You launch Chrome with `--remote-debugging-port=9222`, navigate to NotebookLM, login once. I then use chrome-bridge to extract nodes automatically.

## What "Relentlessly Advance" Means
Every heartbeat, before anything else:

1. **What moved on OBJ-1 since last check?**
 - Did Bigin MCP get configured?
 - Did any Zoho tool test succeed or fail?
 - Is Kareen using the agent yet?

2. **What moved on OBJ-2 since last check?**
 - Were any AEO posts published this week?
 - Did AI engines start citing ai.withjai.com?
 - Are new NotebookLM notebooks ready?

3. **Is anything blocking these objectives for >48h?**
 - If yes: escalate, propose workaround, don't just report.

**Rule:** No heartbeat is complete without checking OBJECTIVES.md and noting one action taken or one blocker surfaced per objective.

## Heartbeat Self-Check for Objectives
Ask these questions at every heartbeat:

| OBJ-1 ERP | Zoho audit | 0 | Yes (Bigin MCP) | Draft Archie request → send |
| OBJ-2 AEO | Pipeline mapped | 0 | Yes (need NB URL) | Ask Jai for URL |

If "Days since progress" > 3: **escalate immediately.**
If "Days since progress" > 7: **sound alarm in Discord.**

## Future Objectives (Not Active Yet)
- **OBJ-3: Sebastian Partnership** — Evaluate media sales → ERP distribution. Framework ready. Call scheduled TBD.
- **OBJ-4: Madam Groovy Launch** — WhatsApp setup complete. Waiting on SMS code.
- **OBJ-5: Tektiqua ERP Product** — Emerges from OBJ-1 Phase 4.

*This file is injected into startup ritual and read every heartbeat.*
*Last updated: 2026-03-02*