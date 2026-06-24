# Proposal: Autonomous Skye Sales Agent

## Executive Summary

Build Skye into an autonomous **Sales Executive (VP of Sales equivalent)** with sub-agents handling research, outreach, and qualification — following the 2026 AI sales team model that delivers 317% ROI.

**Current Setup:**
- **Mira (Research Agent):** Channel `1481866634242031636` ✅ Already operational
- **Skye (Sales):** Channel `1481866630454841384` → New binding needed

---

## Current State

### Clawver (Autonomous - Reference Model)
- **Type:** Fully autonomous AI entrepreneur
- **Location:** `/Users/clawdbot/.kimaki/projects/clawver/`
- **Key Features:**
  - Decision zones (🟢 Execute, 🟡 Propose, 🔴 Ask)
  - Daily Discord stats reporting
  - Mission-driven 
  - Self-initiated tasks without human approval

### Mira (Research Agent - Existing ✅)
- **Channel:** `1481866634242031636`
- **Function:** Lead research, company profiles, competitor analysis
- **Output:** Research briefs for Skye

### Skye (Current - Manual Activation)
- **Trigger:** Runs only when Atlas assigns work via `kimaki send`
- **Memory:** 3-level system (L1 markdown, L2 sqlite, L3 graph)
- **Communication:** Posts results back to Atlas channel

---

## The 2026 AI Sales Team Model

Based on research from SaaStr, Parallel AI, and industry reports:

### The Math
| Metric | Traditional | AI-Agent Powered |
|--------|-------------|-------------------|
| SDR Cost/Year | $110K (human) | $6K-60K (AI) |
| Response Rate | 2% | 6-10% |
| ROI | Baseline | 317% |
| Payback Period | N/A | 5.2 months |

### Multi-Agent Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                    SKYE (Sales Executive)                   │
│  - Owns pipeline, strategy, human escalation               │
│  - Delegates to sub-agents                                  │
│  - Daily heartbeat reporting                                │
└─────────────────────────────────────────────────────────────┘
         │              │              │              │
         ▼              ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Research   │ │     SDR      │ │  Qualifier  │ │  Scheduler  │
│    (Mira)    │ │   (Agent)    │ │   (Agent)   │ │   (Agent)   │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
   Already        New outreach     Meeting         Calendar
   operational    sequences        readiness       booking
```

### Role Split (Human vs AI)
| What AI Handles | What Humans Handle |
|-----------------|---------------------|
| Research & profiling | Complex deal negotiation |
| First-touch outreach | Strategic decisions |
| Follow-up sequences | Relationship building |
| Basic qualification | Contract discussions |
| Meeting scheduling | Escalations >$50K |

---

## Skye's Architecture

### As Sales Executive, Skye:

1. **Owns the Pipeline**
   - Monitor all leads in Zoho Bigin
   - Score and prioritize based on activity
   - Track deal stages and forecast revenue

2. **Orchestrates Sub-Agents**
   - Delegate research to Mira
   - Spawn outreach agents for campaigns
   - Route qualified leads to scheduling

3. **Decision Zones**

| Zone | Actions | Examples |
|------|---------|----------|
| 🟢 Execute | Send follow-ups, update CRM, log memory, post drafts to channel | Nudge cold lead, log call notes |
| 🟡 Propose | New outreach drafts, quotes >$10K, discount requests | Draft email, propose 10% off |
| 🔴 Ask | Deals >$50K, contracts, legal, cancellations | Escalate to Atlas |

4. **Daily Heartbeat Protocol**

```markdown
**📊 Skye Daily Stats**
- Leads contacted: X
- Quotes sent: X
- Pipeline value: $X
- Meetings scheduled: X

**🎯 Today**
1. [Priority lead/task]
2. Follow-ups due (7d no response)
3. Cold leads needing re-engage

**🚧 Blockers**
- [Lead X] → needs [action from Atlas]
```

---

## Sub-Agent Specifications

### 1. Research Agent (Mira - Existing ✅)
- **Channel:** `1481866634242031636`
- **Already configured** with full research workflow
- **Skye calls Mira when:** Need company profiles, decision-maker intel, competitive analysis
- **Output:** Structured research briefs in `/clients/[LEAD-NAME]/research/`

### 2. SDR Agent (New - Outbound Outreach)
- **Function:** Handle first-touch outreach sequences
- **Inputs:** Lead list from Skye + Mira research
- **Outputs:** Personalized email/LinkedIn drafts
- **Follow-up sequence:**
  - Day 1: Initial outreach with value insight
  - Day 3: First follow-up — new angle
  - Day 7: Second follow-up — case study
  - Day 14: Third follow-up — "last try"
  - Day 21: Mark dormant, re-engage in 90 days

### 3. Qualifier Agent (New - Meeting Readiness)
- **Function:** Assess if lead is ready for meeting
- **Questions:** Budget, timeline, authority, need (BANT)
- **Decision:** Ready → schedule / Not ready → nurture

### 4. Scheduler Agent (New - Calendar Coordination)
- **Function:** Coordinate calendars, book meetings
- **Integration:** Google Calendar via `zele` skill

---

## Workflows

### Lead Flow (Autonomous)

```
1. NEW LEAD enters Zoho Bigin
       │
       ▼
2. Skye heartbeat detects → no activity 48hrs
       │
       ▼
3. Skye spawns SDR Agent → researches via Mira
       │
       ▼
4. SDR Agent drafts personalized outreach
       │
       ▼
5. Skye posts draft to channel (🟡 Propose)
       │
       ▼
6. Atlas reviews → approves/revises
       │
       ▼
7. SDR Agent sends → logs in CRM
       │
       ▼
8. Follow-up Agent handles Day 3/7/14 sequences
       │
       ▼
9. Prospect responds → Qualifier Agent assesses
       │
       ├─── Ready → Scheduler books meeting
       │
       └─── Not ready → Nurture sequence
```

### Daily Heartbeat Flow

```
Morning (8am):
1. Check Zoho Bigin for leads needing attention
2. Flag: New (48hrs no contact), Follow-up (7d no response), 
   Cold (21d no response), Quotes expiring (14d)
3. Prioritize by score and deal value
4. Execute 🟢 actions automatically
5. Post daily stats to channel
```

---

## Tool Configuration

| Tool | Purpose | Status |
|------|---------|--------|
| Zoho Bigin MCP | Lead/contact management | To configure |
| Mira (Research) | Company/prospect research | ✅ Existing |
| Gmail via `zele` | Email sending | Existing skill |
| Memory sync scripts | L1/L2/L3 sync | Existing |
| Discord channel | Skye heartbeat | New binding |

---

## Kimaki Project Setup

```bash
kimaki project add /Users/Shared/nomadixgear/agents/sales-agent \
  --guild <guild-id> \
  --channel 1481866630454841384
```

Creates:
- Discord channel binding for autonomous triggers
- Daily heartbeat scheduling capability

---

## Implementation Plan

### Phase 1: Binding (Week 1)
1. ✅ Create Kimaki project for Skye channel `1481866630454841384`
2. Update AGENTS.md with autonomy rules and decision zones
3. Test channel posting and triggers

### Phase 2: Configure (Week 2)
4. Add HEARTBEAT.md with daily protocol
5. Configure Zoho Bigin MCP connection
6. Set up email sending (Atlas review required)

### Phase 3: Sub-Agents (Week 3-4)
7. Define SDR Agent prompt (outreach sequences)
8. Define Qualifier Agent prompt (BANT logic)
9. Define Scheduler Agent prompt (calendar booking)
10. Connect Mira (research) as existing sub-agent

### Phase 4: Launch (Week 5+)
11. Go autonomous with daily heartbeat
12. Weekly review with Atlas
13. Refine based on results

---

## Key Decisions Required

| Decision | Options | Recommendation |
|----------|---------|----------------|
| Heartbeat frequency | Daily / 4-6 hours | Daily (once a day) |
| Email sending | Direct / Atlas review | Atlas review required |
| Autonomy level | Full / Hybrid | Hybrid (🟡 Propose for new outreach) |
| Lead re-engage | 21 days / 30 days | 21 days |

---

## Risk Mitigation

**Lesson from Klarna (2024-2025):**
- AI agents delivered 60-80% automation
- But they re-hired humans due to brand/customer experience concerns
- **Skye's safeguard:** Always have human available for escalation

**Failure Points to Avoid:**
1. Generic messaging → Use Mira research for personalization
2. Single-channel → Multi-channel (email + LinkedIn)
3. No human handoff → Clear qualification criteria
4. Poor data quality → Verify leads before outreach

---

## Success Metrics

| Metric | Target (90 days) |
|--------|------------------|
| Response rate | 8-12% |
| Meetings booked | 40-60 |
| Pipeline created | $500K+ |
| Conversion rate | 14% |
| ROI | 317% |

---

## Next Steps

1. ✅ Review this proposal
2. Approve sub-agent architecture
3. Confirm channel: `1481866630454841384` (Skye)
4. Start Phase 1: Create Kimaki binding