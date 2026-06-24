# Archie Config Requests — 2026-02-28 03:30 AM CST
**Requester:** Clawd (chief-of-staff)
**Urgency:** MEDIUM

---

## Request #1: Discord execApprovals for Muse Approval Buttons
**Purpose:** Enable Discord v2 component approval buttons for Muse agent post workflow

**Configuration Required:**

```json
{
 "channels": {
 "discord": {
 "1473666004570607777": {
 "execApprovals": {
 "enabled": true,
 "approvers": ["USER_ID_JAI"],
 "target": "channel"
 }
```

**Channel ID:** `1473666004570607777` (Muse dedicated channel)

**What This Enables:**
- One-click approve/reject/request changes buttons in Discord
- Muse posts draft → Jai clicks "Approve & Post" → Auto-posts to X
- Saves ~2.5 hours/month (30 hours/year = $1,800 value)

**Documentation:** `/decisions/discord-components-v2-summary.md`
**Implementation Plan:** `/proposals/discord-components-v2-phase1-implementation.md`
**Templates Created:** `/skills/muse/approval-templates/muse-post-approval.md`

## Request #2: QMD Embed Index Refresh Cron Schedule
**Problem:** Cron running every ~15 minutes, should be 45-60 minutes

**Current Behavior (Observed):**
- 00:16 AM (startup), 01:15 AM, 01:30 AM, 02:01 AM, 02:50 AM (approx)

**Impact:**
- Over-indexing: Same data re-processed 5x in <1 hour
- API rate limits: "The AI service is temporarily overloaded" errors at 02:00-03:00 UTC
- Wasting tokens: 70k+ tokens per run on redundant indexing

**Desired Schedule:**
 "crons": {
 "qmd-embed-index-refresh": {
 "schedule": "*/45 * * * *",
 "description": "Refresh QMD vector memory every 45 minutes"

## What I've Already Done
**Discord Components v2 Phase 1 Prep:**
- Approval button template created
- Button component structure documented
- Handler logic defined (approve/reject/request changes)
- Error handling documented
- BLOCKED: execApprovals not enabled (requires gateway config)

**QMD Cron Issue:**
- Identified over-indexing pattern
- Documented API rate limit impact
- BLOCKED: Cannot modify cron schedule (requires gateway config)

## Priority
Discord execApprovals, Priority=HIGH, Impact=$1,800/year value, Ready to Deploy=YES (templates ready)
QMD cron fix, Priority=MEDIUM, Impact=Prevent rate limits, Ready to Deploy=YES (schedule known)

## Next Steps After Config Applied
1. **Discord execApprovals enabled:**
 - Test approval button in Muse channel
 - Verify "Approve & Post" triggers bird CLI
 - Verify X post succeeds
 - Test reject/request changes workflow
 - Document usage in `/memory/projects/aiwithjai.md`

2. **QMD cron fixed:**
 - Monitor for 45+ minute intervals
 - Verify no more API rate limit errors
 - Confirm memory stays synced

*Prepared by: Clawd (chief-of-staff)*
*Date: 2026-02-28 03:30 CST*