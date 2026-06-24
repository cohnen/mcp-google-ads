# Personal CRM MVP Proposal
**Goal:** Automated relationship health tracking + follow-up recommendations using existing Google Workspace tools.

---

## Problem Being Solved
**Current state:**
- Jai has 100+ contacts across Nomadix, AIwithJai, partnerships, personal
- Relationship health is intuition-based (no data)
- Important relationships drift without follow-up
- "Who should I reach out to this week?" requires manual memory

**Desired state:**
- Automated health scoring for all contacts
- Weekly "reach out to these 10 people" list
- Relationship trends (strengthening vs weakening)
- Priority-based attention (high-value relationships surface automatically)

## MVP Approach (Day 1 Prototype)

### What It Does
**Step 1: Contact Discovery**
- Scan last 30 days of Gmail
- Extract all unique email addresses
- Identify sender/receiver patterns
- Classify: Partners, Customers, Team, Personal

**Step 2: Health Scoring (0-100)**
Each contact gets a score based on:
- **Recency (30%):** Days since last contact (0-30 days = 100, 90+ days = 0)
- **Frequency (30%):** Emails/month (10+ = 100, 1-2 = 50, 0 = 0)
- **Reciprocity (20%):** Reply rate (they reply to X% of your emails)
- **Value (20%):** Manual tag (partners, key accounts = 100, general = 50)

**Step 3: Weekly Follow-Up List**
- Sort by: Health score descending, last contact ascending
- Top 10: "Strengthening relationship - keep it up"
- Bottom 10: "At-risk relationship - reach out this week"
- Tag-based: All partners not contacted in 30 days

**Step 4: Discord Delivery**
- Every Monday at 6 AM CST
- Post to #chief-of-staff channel
- Format: 3 sections (Keep It Up, Reach Out This Week, Partners to Check)

## Technical Implementation

### Stack
- **Data access:** `gog` CLI (already authenticated for Gmail + Contacts + Calendar)
- **Processing:** Python script (`personal-crm/score-contacts.py`)
- **Storage:** JSON (`memory/contacts/relationship-health.json`)
- **Delivery:** Cron job → Discord message

### Data Flow
```
gog gmail search (last 30 days)
 → Python extracts emails + contacts
 → Calculate health scores
 → Store in JSON
 → Generate weekly report
 → Post to Discord

### Cron Schedule
- **Daily 6 AM:** Scan last 7 days (incremental update)
- **Monday 6 AM:** Full report (top 10 to keep, top 10 to reach out)
- **Monthly 1st:** Relationship trends report (strengthening vs weakening top 20)

## Example Output
**Personal CRM Weekly Report** — Feb 26, 2026

**KEEP IT UP (Top 5 strengthening relationships):**
• Steve Conley (SylvanSport) — Score: 92 | Last contact: 2 days ago
• Patrick Kennedy (SylvanSport Ops) — Score: 88 | Last contact: 5 days ago
• [Partner] — Score: 85 | Last contact: 7 days ago

**REACH OUT THIS WEEK (At-risk relationships):**
• [Customer] — Score: 45 | Last contact: 42 days ago | Action: Check in
• [Partner] — Score: 52 | Last contact: 35 days ago | Action: Update on project
• [Personal contact] — Score: 38 | Last contact: 60 days ago | Action: Coffee catchup

**PARTNERS TO CHECK (Not contacted in 30 days):**
• [Partner 1] — Last contact: 45 days ago
• [Partner 2] — Last contact: 38 days ago

**RELATIONSHIP TRENDS (Month over month):**
• Strengthening: 12 contacts
• Weakening: 8 contacts
• New contacts: 5

## File Structure
personal-crm/
├── score-contacts.py # Main script (health scoring)
├── extract-emails.py # Gmail extraction (gog CLI wrapper)
├── config.json # Tag mappings, score weights
└── README.md # Usage instructions

memory/contacts/
├── relationship-health.json # Current scores (canonical source)
├── email-contacts.json # Raw extracted contacts
└── trends.json # Historical data (month over month)

## Development Timeline

### Day 1 (Today)
- [ ] Create `extract-emails.py` — wrapper around `gog gmail search`
- [ ] Test extraction: Pull last 30 days of emails
- [ ] Create `score-contacts.py` — implement health scoring algorithm
- [ ] Test scoring: Generate sample scores for 10 contacts
- [ ] Create JSON storage structure
- [ ] Verify data persistence

### Day 2 (Tomorrow)
- [ ] Run full scan: Last 30 days of Gmail
- [ ] Generate first weekly report manually
- [ ] Review output with Jai: "Is this useful?"
- [ ] Tune scoring weights based on feedback

### Day 3-4
- [ ] Set up cron job: Daily 6 AM incremental
- [ ] Set up cron job: Monday 6 AM weekly report
- [ ] Test Discord delivery
- [ ] Create tag mapping system (partners, customers, team, personal)

### Day 5-7
- [ ] Monthly trends report
- [ ] Add calendar integration (last meeting date affects score)
- [ ] Document usage
- [ ] Create skill for other users

## Questions for Jai
1. **Tagging:** Do you want to manually tag contacts (partner, customer, team) or should I auto-categorize based on email domains/patterns?
2. **Frequency:** Weekly reports on Mondays OK? Or prefer different day?
3. **Scope:** Start with last 30 days? Or go back 90 days for more history?
4. **Value:** Is this useful for you, or should I prioritize Discord Components v2 instead?

## Cost Estimate
- **Time:** 5-7 hours total development
- **Compute:** $0 (uses existing gog CLI + Python)
- **Maintenance:** 1 hour/week (tuning scoring based on feedback)

## Risk Assessment
**Low Risk:**
- Read-only access to Gmail (no data modification)
- Local JSON storage (no database required)
- Can turn off cron jobs if not useful

**Unknowns:**
- Gmail API rate limits (gog CLI may handle this)
- Contact volume (if 1000+ contacts, processing time increases)
- Tag accuracy (auto-categorization may need manual correction)

**Status:** Ready to build prototype. Awaiting:
1. Approval to proceed (Day 1 work)
2. Answers to 4 questions above
3. Decision: This or Discord Components v2 first?

*Prepared by: Clawd (Chief of Staff)*
*Created: 2026-02-26 04:30 CST*