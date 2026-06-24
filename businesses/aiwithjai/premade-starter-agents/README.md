# Ai With Jai Premade Starter Agents

Installable AI employees for Discord, built around **Kimaki remote gateway** and **Inkstone memory**.

This is not a prompt bundle. The customer gets a runnable starter workspace with:

- 5 prebuilt AI employee definitions
- Discord channel map
- Kimaki gateway onboarding checklist
- `opencode.json` template with safe placeholders
- Workspace bootstrap files (`AGENTS.md`, `MEMORY.md`, task board)
- Inkstone seed memory JSONL
- Install script that copies the pack into a customer project

## Included employees

1. **Sales Follow-Up Employee** -- prevents leads from dying after first contact.
2. **Inbox Triage Employee** -- surfaces important inbound messages and drafts replies.
3. **Research Brief Employee** -- produces sourced decision briefs.
4. **Content Repurposing Employee** -- turns raw proof/notes into drafts.
5. **Ops Coordinator Employee** -- keeps recurring work, handoffs, and checklists moving.

## Runtime model

```text
Customer Discord server
  |
Kimaki remote gateway for Discord
  |
Customer project workspace
  |
Agent definitions + channel defaults
  |
Inkstone memory seeds + customer context
```

## Quick install

```bash
cd premade-starter-agents
./scripts/install.sh ~/aiwithjai-starter-agents
```

Then run Kimaki in gateway mode from the target workspace:

```bash
cd ~/aiwithjai-starter-agents
kimaki --gateway
```

During Discord onboarding, create or map these channels:

- `#ai-sales-followup`
- `#ai-inbox-triage`
- `#ai-research-briefs`
- `#ai-content-repurpose`
- `#ai-ops-coordinator`

After Kimaki is connected, use `/agent` inside each channel and select the matching employee.

## Important

This package intentionally does not include API keys, Discord credentials, private customer data, or Jai's local memory. It ships placeholders and safe seed files only.
