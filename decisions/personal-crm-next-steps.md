# Personal CRM — Next Steps (OAuth Setup)
**Date:** Feb 27, 2026
**Status:** Prototype complete, waiting for OAuth setup

---

## WHAT'S READY
**extract-emails.py** — Scans Gmail, extracts contacts, filters no-reply
 **score-contacts.py** — Health scoring (0-100) based on recency, frequency, reciprocity, value
 **README.md** — Complete setup and usage documentation
 **Test verified** — 5 test contacts scored with realistic results

**Files location:** `/personal-crm/`

## WHAT'S BLOCKING
️ **gog CLI needs Google Workspace OAuth authentication**

The `gog` CLI requires OAuth credentials to access Gmail and Calendar.

## 3-MINUTE SETUP (JAI)
```bash

# Step 2: Authenticate gog CLI
gog auth credentials /path/to/client_secret.json
gog auth add <your-email@gmail.com> --services gmail,calendar,drive,contacts

# Step 3: Verify
gog auth list

# Step 4: Run extraction (last 30 days)
cd /Users/clawdbot/clawd
python3 personal-crm/extract-emails.py --days 30

# Step 5: Score contacts
python3 personal-crm/score-contacts.py

# Step 6: Review results
cat memory/contacts/relationship-health.json
```

## WHAT HAPPENS AFTER OAUTH SETUP
**Day 1 (Testing):**
- Extract last 30 days of Gmail
- Score contacts
- Review results, add manual tags if needed

**Day 2-3 (Refinement):**
- Tune scoring algorithm based on real data
- Test weekly report format
- Verify contact categories

**Day 4-5 (Automation):**
- Set up cron job (daily incremental + Monday full report)
- Discord delivery to #chief-of-staff
- Full production roll-out

## OUTPUT FORMAT
**Weekly Monday report (example):**

 Relationship Health — [Date]

⬆️ KEEP IT UP (90-100 score)
• Steve Conley — 96/100 (partner, last: 2 days)
• Patrick Kennedy — 87/100 (team, last: 5 days)

 REACH OUT THIS WEEK (50-69 score)
• John Smith — 59/100 (customer, last: 37 days, no replies)
• Jane Doe — 49/100 (prospect, last: 25 days)

 PARTNERS TO CHECK (high value, lower recency)
• Partner A — 72/100 (last: 18 days)
• Partner B — 68/100 (last: 25 days)

## COSTS
**Token usage:** ~10K tokens/week
**API costs:** $0 (Gmail/Calendar APIs free)
**Model costs:** ~$0.05/week = $2.60/year
**Time saved:** ~2 hours/week = 100 hours/year

**Files for reference:**
- README: `/personal-crm/README.md`, Extraction script: `/personal-crm/extract-emails.py`, Scoring script: `/personal-crm/score-contacts.py`, Proposal: `/proposals/personal-crm-mvp.md`

**What I need from you:**
1. Set up Google Cloud OAuth credentials
2. Run `gog auth add` to authenticate
3. Tell me when ready, and I'll run the full extraction and set up automation.

*Prepared by: Clawd (Chief of Staff)*