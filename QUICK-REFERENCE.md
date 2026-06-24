# Quick Reference: Nomadixgear Multi-Agent System

## How to Use

### Personal Assistant (clawd / main)
**Just talk to me in Telegram DM** - I'm your chief of staff.
```
"Schedule a meeting for Tuesday"
"What's on my calendar?"
"Help me with a personal task"

---

### Nomadixgear Business (nomadix)
**Go to the Nomadixgear Telegram group** and mention @nomadix.

#### Lead Management
@nomadix New lead from Juan Pablo (jmondragon@originamx.com)
@nomadix Qualify recent leads from trade show
@nomadix Follow up with Qatar lead
@nomadix Update lead status: Juan Pablo moved to Proposal stage

#### Proposal Generation
@nomadix Generate proposal for Juan Pablo
@nomadix Custom proposal: 160m² forest glamping project, turnkey
@nomadix Generate proposal for Qatar client
@nomadix Update Juan Pablo proposal with new pricing

#### CRM Operations
@nomadix Create contact: Jane Smith (jane@example.com)
@nomadix What's the status of the Qatar deal?
@nomadix Update deal stage: Juan Pablo → Proposal
@nomadix Get deal statistics for this quarter

#### Research
@nomadix Research glamping market in Qatar
@nomadix Analyze Crossover Lodge offerings
@nomadix Research Originamx (Juan Pablo's company)
@nomadix Find competitors in Mexico glamping market

#### Content & Email
@nomadix Draft follow-up email for trade show lead
@nomadix Improve email template: postcards_AegeanRoots_475702
@nomadix Create product description for Octagome
@nomadix Review this email for honesty rules

## What Happens Behind the Scenes
When you ask `@nomadix` for something:

1. **nomadix (orchestrator)** receives your request
2. **Determines which sub-agent(s) to spawn**
3. **Spawns specialized sub-agent(s)** with task context
4. **Sub-agent(s) do the work** in their domain
5. **Results come back to nomadix**
6. **nomadix synthesizes and responds** to you

You don't need to know which sub-agent does what - just ask @nomadix!

## Quick Commands Reference
Process new lead, Command=`@nomadix New lead: [name, email]`, Agent(s) Involved=leads → crm → content
Generate proposal, Command=`@nomadix Generate proposal for [client]`, Agent(s) Involved=proposals → crm → research
Check deal status, Command=`@nomadix What's the status of [deal]?`, Agent(s) Involved=sales → crm
Research client, Command=`@nomadix Research [company name]`, Agent(s) Involved=research → leads
Draft email, Command=`@nomadix Draft email for [client]`, Agent(s) Involved=content → research → leads
Create contact, Command=`@nomadix Create contact: [details]`, Agent(s) Involved=crm
Update deal, Command=`@nomadix Update deal: [changes]`, Agent(s) Involved=crm → sales

## Key Terms to Remember
- **clawd / main** = Chief of Staff (personal)
- **nomadix** = Nomadixgear Orchestrator (business)
- **@nomadix** = How to address the business in Telegram group

## Common Workflows

### Workflow 1: New Lead from Website
1. Lead comes in from Google Ads → Website → Zoho Bigin
2. You notice or system notifies you
3. @nomadix New lead: [name, email, details]
4. nomadix spawns leads agent
5. leads agent qualifies and researches
6. content agent drafts honest follow-up
7. You review and send

### Workflow 2: Generate Proposal
1. @nomadix Generate proposal for [client]
2. nomadix spawns:
 - crm agent: fetch client data
 - research agent: regional context
 - proposals agent: generate proposal
3. All work in parallel
4. nomadix synthesizes results
5. You review and deliver

### Workflow 3: Deal Follow-up
1. @nomadix What's the status of [deal]?
2. nomadix spawns sales agent
3. sales agent checks crm agent
4. Returns status + next steps
5. nomadix suggests action

## When to Use Which Agent
Personal stuff, Go to=clawd (DM), Example="Schedule meeting with dentist"
Nomadixgear business, Go to=Nomadixgear group, Example="Generate proposal for Juan Pablo"
Cross-project, Go to=clawd (DM), Example="Compare sales across all projects"
System admin, Go to=clawd (DM), Example="Add a new project agent"

## Troubleshooting

### "No response from @nomadix"
- Check you're in the right Telegram group
- Make sure you mentioned @nomadix
- Try: `@nomadix are you working?`

### "Wrong agent responded"
- Are you in the Nomadixgear group? (Not DM)
- Check the binding in config
- Try: `@clawd route to nomadix: [request]`

### "Sub-agent not working"
- Check logs: `tail -f ~/.clawdbot/logs/gateway.log`
- Restart gateway: `clawdbot gateway restart`
- Contact admin for help

## Next Steps
1. **Set up Telegram group** for Nomadixgear operations
2. **Get the group ID** (forward message to @RawDataBot)
3. **Update config** with group ID
4. **Apply config**: `clawdbot gateway config.apply --config /Users/clawdbot/clawd/multi-agent-config.json`
5. **Test it**: Go to group and try `@nomadix are you working?`

*For full details, see `MULTI-AGENT-SYSTEM.md`*