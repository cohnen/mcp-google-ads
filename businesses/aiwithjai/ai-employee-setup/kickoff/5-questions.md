# Kickoff Call — 5 Questions

Ask these in order. Each answer directly maps to a config field. Skip nothing.

---

## Q1: "What is the single most painful manual task this AI employee will replace?"

**Why:** Defines the agent's primary_job and success metric.
**Config field:** `primary_job`
**Follow-up if vague:** "If this agent could do one thing that would save you 10 hours/week, what is it?"
**Red flag:** "Everything" — push for the ONE task that hurts most right now.

---

## Q2: "What tools and systems does this task touch today?"

**Why:** Defines env_vars, API integrations, and data sources.
**Config field:** `deployment.env_vars`, tool permissions
**Follow-up:** "Which CRM, email, spreadsheet, or database does the data live in?"
**Red flag:** "Just ChatGPT" — they need a real system integration, not a chatbot.

---

## Q3: "What does a successful outcome look like after 14 days?"

**Why:** Defines monitoring metrics and the test-period success criteria.
**Config field:** `monitoring.metrics`, 14-day checklist acceptance criteria
**Follow-up:** "How will you measure it — time saved, tasks completed, error rate, revenue?"
**Red flag:** "We'll know it when we see it" — force a concrete metric. At least one number.

---

## Q4: "What should the agent NEVER do without asking you first?"

**Why:** Defines the kill-switch scope, auto-send permissions, and escalation triggers.
**Config field:** `crash_protection`, escalation rules, approval gates
**Follow-up:** "Can it send emails to customers? Modify CRM records? Process payments?"
**Red flag:** "Just make it work" — they need to understand the agent will act on their behalf. Get explicit permissions.

---

## Q5: "Who is the point of contact for escalations and daily summaries?"

**Why:** Defines the notification target and escalation human.
**Config field:** `ESCALATION_WEBHOOK_URL`, `NOTIFICATION_WEBHOOK_URL`, daily summary recipient
**Follow-up:** "Is there a Slack channel, email, or Discord channel for agent alerts?"
**Red flag:** "Just send it to the team inbox" — get a specific person and channel.

---

## After the Call

1. Fill out `config-sheet.template.md` with the answers.
2. Map each answer to the corresponding blueprint JSON fields.
3. Generate the customized agent definition from the blueprint.
4. Send the completed config sheet to the client for approval before building.
