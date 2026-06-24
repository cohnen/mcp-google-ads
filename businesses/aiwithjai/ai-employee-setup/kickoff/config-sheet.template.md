# AI Employee Config Sheet

**Client:** [Company Name]
**Date:** [YYYY-MM-DD]
**Blueprint:** [support-agent | lead-qualifier | research-analyst | data-entry]
**Agent Name:** [Custom name, e.g. "SupportBot" or "Lead Scout"]

---

## 1. Primary Job

**Q1 Answer:** What is the single most painful manual task this AI employee will replace?

> [answer]

**Mapped fields:**
- `instructions` → customized primary_job paragraph
- `monitoring.metrics` → success metric for this task

**Success metric:** [e.g. "Resolve 70% of Tier-1 tickets without human intervention"]

---

## 2. Tool Integrations

**Q2 Answer:** What tools and systems does this task touch today?

> [answer]

**Mapped fields:**
- `deployment.env_vars` → API keys, URLs, paths
- `tools` → enabled tool list (web, file, terminal, memory)

| System | Purpose | Env Var | Status |
|--------|---------|---------|--------|
| [e.g. Zendesk] | [Ticket source] | `ZENDESK_API_KEY` | [ ] Connected |
| [e.g. HubSpot] | [CRM target] | `HUBSPOT_API_KEY` | [ ] Connected |
| [e.g. Slack] | [Escalation alerts] | `ESCALATION_WEBHOOK_URL` | [ ] Connected |

---

## 3. Success Criteria (14-Day Test)

**Q3 Answer:** What does a successful outcome look like after 14 days?

> [answer]

**Mapped fields:**
- `monitoring.daily_summary_fields` → tracked daily
- 14-day checklist acceptance criteria

| Metric | Target | Day 1 Baseline | Day 14 Actual |
|--------|--------|----------------|---------------|
| [e.g. Tickets resolved/day] | [e.g. 20] | [ ] | [ ] |
| [e.g. Avg response time] | [e.g. <5 min] | [ ] | [ ] |
| [e.g. Escalation rate] | [e.g. <30%] | [ ] | [ ] |

---

## 4. Approval Gates & Kill Switch

**Q4 Answer:** What should the agent NEVER do without asking you first?

> [answer]

**Mapped fields:**
- `crash_protection` → fallback behavior
- Auto-send permissions
- Escalation triggers

| Action | Auto-allowed | Requires approval | Kill switch |
|--------|-------------|-------------------|-------------|
| Send email to customer | [ ] yes [ ] no | [ ] | [ ] |
| Modify CRM record | [ ] yes [ ] no | [ ] | [ ] |
| Process payment/refund | [ ] yes [ ] no | [ ] | [ ] |
| Delete data | [ ] yes [ ] no | [ ] | [ ] |
| Escalate to human | [ ] yes [ ] no | [ ] | [ ] |
| Other: ___________ | [ ] yes [ ] no | [ ] | [ ] |

**Kill switch activation:** [who can activate, how (Slack command / API call / dashboard button)]

---

## 5. Escalation & Notifications

**Q5 Answer:** Who is the point of contact for escalations and daily summaries?

> [answer]

**Mapped fields:**
- `ESCALATION_WEBHOOK_URL`
- `NOTIFICATION_WEBHOOK_URL`
- Daily summary delivery channel

| Channel | Type | Recipient | Purpose |
|---------|------|-----------|---------|
| [e.g. #ai-support-alerts] | Slack | @person | Escalations |
| [e.g. jairo@company.com] | Email | Name | Daily summary |
| [e.g. #ai-ops] | Discord | @person | Kill switch alerts |

---

## Deployment Config

**Worker type:** [always-on | scheduled | on-demand]
**Schedule (if scheduled):** [cron expression]
**Min instances:** [1]
**Max instances:** [3]
**Memory:** [256MB | 512MB]
**Timeout:** [seconds]

---

## Sign-Off

- [ ] Client reviewed and approved this config sheet
- [ ] All API keys collected (stored in env, never in code)
- [ ] Escalation channels tested
- [ ] Kill switch tested
- [ ] 14-day monitoring start date set: ___________

**Client approval:** ___________________ **Date:** ___________
**Deliverer:** ___________________ **Date:** ___________
