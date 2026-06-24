# Nomadix → AI Chat-First ERP: Hardening Plan
*Goal: Build a production-grade ERP for Nomadixgear, then productize it.*
*Created: 2026-03-02*

---

## Current State Audit

### What Exists Today
Sales pipeline, Tool=Zoho Bigin MCP (20+ tools), Status= Read works, Gap= Write-back unreliable
Bookkeeping, Tool=Rai + receipt OCR, Status= Read + OCR, Gap= No write, no P&L
Weekly reports, Tool=weekly-report.sh, Status= Script ready, Gap= Needs Zoho live data
Lead outreach, Tool=Gmail via gog CLI, Status= Working, Gap= No tracking
Agent memory, Tool=MEMORY.md + vector, Status=🟡 Fragile, Gap= Context loss on restart
Multi-user, Tool=Jai only, Status= None, Gap= Kareen locked out
Error handling, Tool=None, Status= Silent failures, Gap= No retry, no alerts
Audit trail, Tool=None, Status= None, Gap= Nothing logged

### Critical Gaps (Ranked by Impact)
1. **Write-back** — Agent can read Zoho but not reliably write (deal updates, new leads, invoices)
2. **Error handling** — Failures are silent, no alerts, no retry logic
3. **Context persistence** — Memory lost on every gateway restart
4. **Multi-user** — Kareen needs access without breaking Jai's workflow
5. **Audit trail** — No record of what the agent did, when, why
6. **Financial real-time** — Rai is receipt-only, not full P&L

## Phase 1: Foundation Hardening
**Timeline: Month 1 (Weeks 1–4)**
**Goal: Make what exists reliable before adding anything new**

### Week 1: Audit + Map
**Tasks:**
- [ ] Run all 20 Zoho MCP tools — document which ones actually work vs. fail silently
- [ ] Test Rai's full capability: what CAN it write? What breaks?
- [ ] Interview Kareen (via Jai): "What questions do you need answered weekly?"
- [ ] Map every workflow that hits a wall: "agent can't do X because Y"
- [ ] Document all current cron jobs + last successful run date

**Output:** `memory/projects/nomadix-capability-map.md` — truth map of what works today

**Success criteria:** Full list of working/broken tools, Kareen's 5 core questions identified

### Week 2: Write-Back + Error Handling
- [ ] Implement Zoho write-back for:
 - Update deal stage (prospect → proposal → negotiation → closed/lost)
 - Update contact info (phone, email, last contact date)
 - Create new lead from chat ("add lead: Name, Company, email, value")
 - Add activity note to deal
- [ ] Wrap every Zoho MCP tool call with:
 - Try/catch with meaningful error messages
 - Automatic retry (3x with exponential backoff)
 - Alert to Jai on 3rd failure
- [ ] Test idempotency: calling the same update twice = same result, not duplication

**Output:** Updated Nomadix agent with write-back + error handling

**Success criteria:** Jai can say "move Shannon Gongora to negotiation" and it sticks in Zoho. Retry works.

### Week 3: Context Persistence
- [ ] State machine for in-flight operations:
 - Before every Zoho write → log intent to `memory/nomadix-pending.json`
 - After successful write → mark complete
 - On restart → check pending, resume or alert
- [ ] Session boundary test:
 - Kill gateway mid-operation
 - Restart
 - Verify agent knows what was pending
- [ ] MEMORY.md startup ritual enforced:
 - Mandatory read of `memory/projects/nomadix.md` on every heartbeat
 - Last 3 deals, open quotes, pending actions always in context
- [ ] Fix: Cron jobs recreated automatically after gateway restart (bug #6460 workaround)

**Output:** Nomadix agent survives restarts without losing state

**Success criteria:** Kill gateway 5x in a row. Agent recovers each time with correct state.

### Week 4: Multi-User (Kareen)
- [ ] Define Kareen's access pattern (WhatsApp recommended — matches current workflow)
- [ ] Create Kareen binding in config (via Archie)
- [ ] Implement role separation:
 - Kareen: read pipeline, log activities, send follow-up drafts
 - Jai: approve actions, move stages, close deals, run reports
- [ ] Kareen-facing commands:
 - "What are the open deals?"
 - "What's due this week?"
 - "Log a call with [name]"
 - "Draft follow-up for [deal]"
- [ ] Test 1 week: Kareen uses agent daily, Jai monitors

**Output:** Kareen has a working WhatsApp interface to Nomadix agent

**Success criteria:** Kareen doesn't need to ask Jai "what's happening in the pipeline?" — she can ask the agent.

## Phase 2: Core ERP Modules
**Timeline: Month 2 (Weeks 5–8)**
**Goal: Full sales + financial workflow in a single chat interface**

### Week 5–6: Sales Workflow Automation
- [ ] Quote generation from conversation:
 - "Generate quote for 2 Octagomes, delivery Qatar, Q3" → produces PDF draft
 - Template-based, auto-fills from deal data
- [ ] Pipeline automation:
 - Stall detection: deal no movement in 7 days → alert Jai with context
 - Auto-log: every agent interaction with a deal = activity in Zoho
- [ ] Kareen dependency tracker:
 - Weekly metric: X% of deals required Kareen vs. Jai
 - Goal: reduce from 70%+ → <50%
- [ ] Follow-up cadence:
 - After quote sent → reminder at 3 days, 7 days, 14 days
 - Smart templates based on deal stage

**Output:** Agent manages pipeline with zero manual Zoho UI needed for routine operations

**Success criteria:** 2 full weeks where Jai doesn't open Zoho UI once. All deal updates via chat.

### Week 7–8: Financial Tracking (Rai v2)
- [ ] Real-time revenue tracking (not just receipts):
 - Closed deals → revenue recognized in Rai
 - Outstanding quotes → pipeline value
 - Monthly projection from pipeline + close rate
- [ ] Expense categorization:
 - Supplier payments auto-categorized
 - Travel + ops expenses tagged
- [ ] Project profitability:
 - Per-tent-order: materials cost + labor + delivery vs. sale price
 - Which project types are most profitable?
- [ ] Monthly P&L from chat:
 - "What's my P&L for February?" → Rai pulls, formats, delivers

**Output:** Rai v2 = full bookkeeping agent, not just receipt OCR

**Success criteria:** End-of-month financial summary generated automatically, no manual bookkeeping needed.

## Phase 3: Workflow Automation
**Timeline: Month 3 (Weeks 9–12)**
**Goal: Full quote → production → delivery pipeline in agent**

### Week 9–10: Order Operations
- [ ] Closed deal → auto-create production task:
 - Specs documented (size, color, delivery country, quantity)
 - Supplier notified via email template
 - Production milestone calendar created
- [ ] Track production stages:
 - Design approval → Material order → Production → QC → Shipping → Delivery
 - Milestone alerts: "Tent #47 entering production Monday, on track for June 1 delivery"
- [ ] Supplier communication:
 - Standard templates per supplier
 - Auto-send when stage changes
 - Agent tracks acknowledgements

**Output:** Agent handles full order ops from close to delivery

**Success criteria:** Jai closes a deal, agent handles all supplier communication and milestone tracking with zero manual emails.

### Week 11–12: Reporting + Intelligence
- [ ] Weekly sales report (live Zoho data):
 - Pipeline value, new leads, closes, losses
 - Stalled deals + recommended action
 - Kareen dependency score
 - Sent Monday 8 AM automatically
- [ ] Monthly financial summary (Rai):
 - Revenue, expenses, margin, top projects
 - Sent first Monday of month
- [ ] Pipeline velocity:
 - Average days per stage
 - Which stage loses most deals?
 - Conversion rates by lead source
- [ ] Lead quality scoring:
 - Budget confirmed? Geographic fit? Timeline known?
 - Auto-score new leads, prioritize Jai's attention

**Output:** Agent delivers business intelligence without Jai asking for it

**Success criteria:** Jai makes strategic decisions using agent data. No more "driving blind."

## Phase 4: Productization
**Timeline: Month 4+ (post-validation)**
**Goal: Extract what works and build Tektiqua ERP product**

### Extraction Criteria
Before productizing, Nomadix ERP must have:
- [ ] 3 months of live production use
- [ ] Kareen actively using it (not just Jai)
- [ ] Zero silent failures in 30-day period
- [ ] Jai closed ≥3 deals entirely through agent interface
- [ ] Monthly P&L generated automatically ≥2 consecutive months

### Product Architecture
**What gets extracted:**
- Chat-first ERP framework (agent + Zoho MCP + Rai)
- Multi-user role system
- Error handling + audit trail module
- Quote generation templates
- Weekly intelligence reports

**Target customers (via Sebastian):**
- LatAm B2B manufacturing/product companies
- $500K–$5M revenue, 2–10 employees
- Currently using Excel + WhatsApp to run the business

**Go-to-market:**
- Nomadix = reference customer + case study
- Sebastian's network = first 5 beta customers
- Pricing model: $299/mo per business (all-in, their own OpenClaw instance)

## Risk Register
Zoho MCP write-back failures, Probability=High, Mitigation=Idempotency + audit trail from Week 2
Kareen adoption issues, Probability=Medium, Mitigation=Simple commands, WhatsApp interface, training
Gateway restart data loss, Probability=High, Mitigation=State machine from Week 3
Phase creep (adding features before hardening), Probability=High, Mitigation=RULE: No new features until phase criteria met
Sebastian partnership not viable, Probability=Medium, Mitigation=Phase 4 doesn't depend on Sebastian

## Hardening Rules (Non-Negotiable)
1. **No new features until current phase criteria met.** Period.
2. **Every Zoho write = audit log entry.** No exceptions.
3. **Every failure = meaningful error message + retry.** No silent deaths.
4. **Kareen must use it before productization.** If she can't, it's not ready.
5. **Gateway restart = state preserved.** Test this every week.

## Sprint Board
Track progress at: `memory/projects/nomadix-erp-sprint.md`

*Next step: Audit Zoho MCP tools (Week 1, Task 1). Run all 20 tools, document what works.*