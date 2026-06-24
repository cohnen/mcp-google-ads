# Personal CRM - Automated Relationship Health Tracking

## Overview
Automated system to track relationship health for all contacts using Gmail + Calendar data.

**Features:**
- Contact discovery from Gmail (last N days)
- Health scoring (0-100) based on recency, frequency, reciprocity, and value tags
- Weekly reports: "Keep It Up" + "Reach Out This Week" + "Partners to Check"
- Discord delivery (chief-of-staff channel)

**Scoring Algorithm:**
- **Recency (30%):** Days since last contact (0-7 days = 100, 90+ days = 0)
- **Frequency (30%):** Emails per month (10+ = 100, 0 = 0)
- **Reciprocity (20%):** Reply rate (50%+ = 100, 0% = 0)
- **Value (20%):** Manual tags (partners/customers = 100, personal = 50)

---

## Setup

### 1. Authenticate Google Workspace (gog CLI)
```bash

# First-time setup
gog auth credentials /path/to/client_secret.json
gog auth add your@email.com --services gmail,calendar,drive,docs,sheets,contacts
gog auth list

# Set default account (optional)
export GOG_ACCOUNT=your@email.com

# Test Gmail access
gog gmail search "after:2026/02/01" --max 10 --json
```

**Note:** You need OAuth client credentials from Google Cloud Console.

# Python 3.10+ required
python3 -m venv personal-crm/venv
source personal-crm/venv/bin/activate
pip install -r requirements.txt # (if needed)

### 3. Create Memory Directory
mkdir -p memory/contacts

# Extract last 7 days
python3 personal-crm/extract-emails.py --days 7 --output memory/contacts/email-contacts.json

# Extract last 30 days
python3 personal-crm/extract-emails.py --days 30 --output memory/contacts/email-contacts.json

**Output:** `memory/contacts/email-contacts.json` - List of contacts with interaction history.

# Score contacts (default: last 30 days)
python3 personal-crm/score-contacts.py \
 --input memory/contacts/email-contacts.json \
 --output memory/contacts/relationship-health.json

**Output:** `memory/contacts/relationship-health.json` - Contacts with health scores (0-100).

### Manual Tagging
Edit `memory/contacts/relationship-health.json` to add tags:

```json
{
 "email@example.com": {
 "tags": ["partner", "strategic-partner"],
 "health_score": 92.5,
 ...
 }

**Available tags:**
- `partner`, `strategic-partner` (score: 100)
- `customer`, `client`, `key-account` (score: 100)
- `team`, `employee`, `contractor` (score: 80)
- `prospect`, `lead` (score: 60)
- `personal`, `friend`, `family` (score: 50)
- `vendor`, `supplier` (score: 40)

## Automation

### Cron Jobs (Daily + Weekly)
Add to crontab:

# Daily at 6 AM - Incremental update (last 7 days)
0 6 * * * cd /Users/clawdbot/clawd && python3 personal-crm/extract-emails.py --days 7 && python3 personal-crm/score-contacts.py

# Monday at 6 AM - Full weekly report (last 30 days)
0 6 * * 1 cd /Users/clawdbot/clawd && python3 personal-crm/extract-emails.py --days 30 && python3 personal-crm/generate-weekly-report.py | message send --channel discord --to 1472707282780426300

### Discord Delivery
Create `generate-weekly-report.py` to format report for Discord:

```python
import json

with open('memory/contacts/relationship-health.json') as f:
 contacts = json.load(f)

# Sort by health score
top_keep = sorted(contacts.values(), key=lambda x: x['health_score'], reverse=True)[:10]
top_reach = sorted(contacts.values(), key=lambda x: x['days_since_contact'], reverse=True)[:10]

# Generate Discord message
report = """**Personal CRM Weekly Report** — {date}

**KEEP IT UP (Top 10 strengthening relationships):**
{keep_up}

**REACH OUT THIS WEEK (At-risk relationships):**
{reach_out}
"""

print(report)

## File Structure
personal-crm/
├── extract-emails.py # Gmail extraction (gog CLI wrapper)
├── score-contacts.py # Health scoring algorithm
├── generate-weekly-report.py # Discord report formatting
├── config.json # Tag mappings, score weights (optional)
└── README.md # This file

memory/contacts/
├── relationship-health.json # Current scores (canonical source)
├── email-contacts.json # Raw extracted contacts
└── trends.json # Historical data (month over month)

## Example Output
**Personal CRM Weekly Report** — Feb 26, 2026

**KEEP IT UP (Top 5 strengthening relationships):**
• Steve Conley (SylvanSport) — Score: 92 | Last contact: 2 days ago
• Patrick Kennedy (SylvanSport Ops) — Score: 88 | Last contact: 5 days ago
• [Partner] — Score: 85 | Last contact: 7 days ago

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

## Development Status

### Day 1 (Feb 26, 2026)
- [x] Created extract-emails.py
- [x] Created score-contacts.py
- [x] Tested script structure
- [ ] ️ **BLOCKED:** gog CLI needs OAuth authentication
- [ ] Create sample test data to demonstrate scoring

### Day 2-4 (Planned)
- [ ] Authenticate gog CLI
- [ ] Test with real Gmail data
- [ ] Tune scoring weights based on feedback
- [ ] Create generate-weekly-report.py
- [ ] Set up cron jobs
- [ ] Test Discord delivery

### Day 5-7 (Planned)
- [ ] Calendar integration (meeting dates affect score)
- [ ] Monthly trends report
- [ ] Auto-tagging based on email domains
- [ ] Create skill for other users

## Next Steps
1. **Immediate:** Authenticate gog CLI with Google Workspace OAuth
2. **Then:** Run full extraction (last 30 days) to generate initial scores
3. **Review:** Check if scoring feels accurate, adjust weights if needed
4. **Automate:** Set up cron jobs for daily/weekly execution
5. **Deliver:** Post weekly reports to Discord chief-of-staff channel

## Questions?
- **Tagging:** Manual tagging or auto-categorization by email domain?
- **Frequency:** Weekly reports on Mondays OK?
- **Scope:** Start with 30 days or go back 90 days for more history?
- **Value:** Is this useful, or should we prioritize Discord Components v2 instead?

*Created: 2026-02-26 05:30 CST*
*Author: Clawd (Chief of Staff)*