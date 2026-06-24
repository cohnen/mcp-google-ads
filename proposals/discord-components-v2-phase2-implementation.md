# Discord Components v2 — Phase 2 Implementation Plan
**Phase:** Nomadix Lead Cards with Inline Actions
**Duration:** 3 days
**Benefit:** 2.4 hours/month saved (~30 hours/year)
**Dependencies:** Phase 1 complete (button pattern established)
**Status:** Planning phase

---

## Overview
**What this enables:**
- Visual lead cards displayed in Discord
- Health scores and status visible at a glance
- One-click actions: Call, Email, Update Status, Add Note
- Quick CRM updates without leaving Discord

**Integration points:**
- Zoho MCP (already configured, 20 tools responding)
- Nomadixgear-project agent (already live)
- Discord #leads channel (already active)

## Implementation Steps

### Day 1: Lead Card Template + Data Fetching
**Step 1.1: Design lead card template (1 hour)**
```markdown
** Lead Card: [Name]**

**Email:** [email]
**Company:** [company]
**Role:** [role]

** Relationship Health:**
Status: [status] (score: [X]/100)
Last contact: [X days ago]
Total interactions: [X]

** Recent Context:**
- [Context 1]

**Actions:**
**[ Call via Mobile]** **[️ Send Email]** **[ Update Status]** **[ Add Note]**

**Step 1.2: Fetch lead data from Zoho (2 hours)**
- Use Zoho MCP `getLeads` tool
- Fetch top 5 warm leads by health score
- Format data for lead card template
- Cache results for performance

**Step 1.3: Calculate health scores (1 hour)**
- Use scoring algorithm from Personal CRM prototype
- Factors: recency, frequency, reciprocity, value tags
- Normalize to 0-100 scale
- Add emoji indicators ( Hot, Warm, ️ Cold)

**Step 1.4: Test lead card rendering (1 hour)**
- Display lead card in Discord #leads channel
- Verify formatting (bold, emojis, structure)
- Test with multiple leads

### Day 2: Button Handlers + Zoho Integration
**Step 2.1: Call via Mobile button (2 hours)**
- Trigger: User clicks "Call via Mobile"
- Action: Create click-to-call link (tel:NUMBER)
- Open link on user's mobile device
- Log action to Zoho (activity tracking)

**Step 2.2: Send Email button (2 hours)**
- Trigger: User clicks "Send Email"
- Action: Open email draft to lead
- Pre-fill subject: "Re: [Previous context]"
- Pre-fill body: Based on recent context
- Log action to Zoho

**Step 2.3: Update Status button (2 hours)**
- Trigger: User clicks "Update Status"
- Action: Show select menu with options
- Hot, Warm, ️ Cold, Lost
- Update Zoho lead stage
- Refresh lead card with new status

**Step 2.4: Add Note button (2 hours)**
- Trigger: User clicks "Add Note"
- Action: Show modal form
- Fields: Note text, Follow-up date
- Save note to Zoho
- Refresh lead card with new note

### Day 3: Testing + Refinement
**Step 3.1: End-to-end testing (2 hours)**
- Test all 4 button actions
- Verify Zoho updates happen correctly
- Check lead card refreshes
- Test error handling (Zoho offline, etc.)

**Step 3.2: Performance optimization (1 hour)**
- Cache lead data (fetch every 5 min, not on every action)
- Minimize Zoho API calls
- Optimize card rendering

**Step 3.3: Documentation (1 hour)**
- Update AGENTS.md with workflow
- Create user guide for Nomadix agent
- Add troubleshooting section

## Configuration Updates Required
**1. Discord Bot Permissions**
Same as Phase 1 (already configured):
- Send Messages, Embed Links, Attach Files, Use External Emojis

**2. Nomadixgear-project Agent Skills**
Already has most tools:
- `message` tool (for Discord)
- `web_search` (for lead research)
- **Need:** Modal form handling (OpenClaw handles this)

**3. Zoho MCP Configuration**
Already configured
- Endpoint: `/Users/clawdbot/clawd/tools/mcp/zoho-mcp-server.js`, Tools: 20 responding, Connection tested: Working

## Files to Create/Modify
**New files:**
- `/skills/nomadix/lead-templates/` — Lead card templates
- `/skills/nomadix/handlers/email-lead.sh` — Email button handler
- `/skills/nomadix/handlers/update-status.sh` — Update status handler
- `/skills/nomadix/handlers/add-note.sh` — Add note handler

**Modified files:**
- AGENTS.md (Nomadix agent) — Add lead card workflow
- `/memory/projects/nomadix.md` — Track feature usage
- `/personal-crm/score-contacts.py` — Reuse scoring algorithm

## Lead Card Design
**Status indicators:**
- Hot (80-100/100) — Ready to close
- Warm (60-79/100) — Good progress
- 🟡 Neutral (40-59/100) — Needs attention
- ️ Cold (20-39/100) — At risk
- Lost (0-19/100) — Write off

**Action buttons:**
- Call via Mobile — Click-to-call link
- ️ Send Email — Open email draft
- Update Status — Select menu (Hot/Warm/Cold/Lost)
- Add Note — Modal form

**Information hierarchy:**
1. Name, Email, Company, Role (contact info)
2. Health score + status (priority)
3. Recent context (what happened)
4. Actions (what to do next)

## Testing Checklist
**Before going live:**
- [ ] Lead cards display correctly in Discord
- [ ] Health scores calculate accurately
- [ ] All 4 button actions work
- [ ] Zoho updates happen immediately
- [ ] Lead cards refresh after updates
- [ ] Error handling for Zoho failures
- [ ] Mobile call links work

**After live:**
- [ ] Track time saved per lead action
- [ ] Monitor for button click issues
- [ ] Collect user feedback
- [ ] Iterate on card design

## Rollback Plan
If issues arise:
1. Disable lead card rendering (nomadix agent config)
2. Fall back to manual Zoho updates
3. Fix issues, re-enable when ready

## Success Metrics
**Quantitative:**
- Time saved per lead action: 2-5 minutes
- Lead actions per week: 10 (average)
- Monthly time saved: 2.4 hours

**Qualitative:**
- Better lead visibility (health scores)
- Faster follow-up (one-click actions)
- Improved CRM data accuracy (automatic updates)

## Dependencies
**Required:**
- Phase 1 complete (button pattern)
- Zoho MCP configured (already configured)

**Optional:**
- Mobile device integration (click-to-call)
- Email client integration (auto-open drafts)
- Scheduled follow-ups (add later)

## Risks & Mitigations
Zoho API rate limits, Likelihood=Medium, Impact=Medium, Mitigation=Cache data, batch updates
Lead card rendering issues, Likelihood=Low, Impact=Low, Mitigation=Test template, error handling
Button action fails, Likelihood=Low, Impact=Medium, Mitigation=Log error, retry button
Mobile call link issues, Likelihood=Low, Impact=Low, Mitigation=Provide phone number as fallback

**Status:** Implementation plan complete
**Ready to start:** After Phase 1 completes
**Start trigger:** User says "START PHASE 2" or "B" (or proceed automatically after Phase 1 success)

*Created: 2026-02-26 15:23 CST*