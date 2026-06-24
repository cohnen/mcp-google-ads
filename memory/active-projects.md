## Active Projects & Prototypes (Feb 2026)

### Personal CRM
- **Location:** `personal-crm/`.
- **Function:** Automated contact discovery (Gmail) + health scoring (0-100).
- **Blocker:** gog OAuth setup needed.

### Business Advisory Council (BAC)
- **Location:** `skills/business-advisory-council/`.
- **Persona System:** 5 experts (Financial, Operations, Marketing, Risk, Growth).
- **Usage:** Strategic decision synthesis.

### Discord Components v2
- **Status:** Phase 1 (Muse approvals) partial. Template + handler script built at `/skills/muse/approval-templates/`. `inlineButtons` enabled on channel 1473666004570607777.
- **Blocker:** Discord `buttons` block type not supported (syntax error when sending).
- **ROI:** Estimated 60 hours/year ($1,800).

### AIwithJai AEO (Newsletter)
- **Feb 26 Status:** Discord posted , X thread partial . Platform decision pending.
- **Next:** AEO strategy (robots.txt and About page) implementation.
- **Location:** `/drafts/aiwithjai-aeo-thread.md`.
- **Related Skill (aeo-formatter):** `/Users/Shared/clawd/newsletter/.claude/skills/aeo-formatter/`

### World Pulse (X Feed)
- **Status:** Signal synthesis at 7 AM and 2 PM CST. Posts to #chief-of-staff.
- **Integration (Mar 1):** `intel-feed.json` created at `/shared-brain/` — World Pulse now writes structured signals file, Muse reads before writing posts.
- **banger-vault.json:** Created for @AIwithJai tweet performance tracking. Muse learns what resonates over time.

### Nomadix Sales Intelligence
- **Status:** Built Mar 1, 2026. Addresses Jai's "driving blind" problem.
- **Script:** `/skills/nomadix-sales-intelligence/weekly-report.sh`
- **Function:** Monday 8 AM automated report with:
 - Executive summary (pipeline value, leads, wins)
 - Pipeline breakdown by stage
 - Stalled deals (>7 days no movement)
 - Deals requiring Jai's call
 - Kareen dependency metrics (goal: <50%)
- **Status:** Script built, template ready. Needs Zoho MCP integration for live data.

---

## To Track Over Time

### Weekly/Monthly Reviews
- Review recent `memory/YYYY-MM-DD.md` files
- Update this file with distilled learnings
- Remove outdated info
- Add new patterns and preferences

### Red Flags
- If the user repeats instructions → didn't learn properly
- If I keep making the same mistake → document it here
- If something feels off → check against SOUL.md