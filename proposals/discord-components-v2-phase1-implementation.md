# Discord Components v2 — Phase 1 Implementation Plan
**Phase:** Muse Post Approval Buttons
**Duration:** 2 days
**Benefit:** 2.6 hours/month saved (~30 hours/year)
**Status:** Ready to start (awaiting final confirmation)

---

## Implementation Steps

### Day 1: Configuration + Button UI
**Step 1.1: Enable Discord execApprovals (15 min)**
```json
{
 channels: {
 discord: {
 execApprovals: {
 enabled: true,
 approvers: ["USER_ID_JAI"], // Replace with Jai's Discord user ID
 target: "channel" // Show buttons in originating channel
 }
```

**Step 1.2: Test basic button creation (30 min)**
- Use `message` tool with button component
- Test in Muse channel
- Verify click handlers work

**Step 1.3: Create Muse approval template (1 hour)**
```markdown
**Muse: Post Draft Ready for Review**

**Platform:** Twitter/X
**Hook:** [hook text]

**Full Post:**
[post content...]

**[ Approve & Post]** **[ Request Changes]** **[ Reject]**

_Buttons expire in 24h._

### Day 2: Integration + Testing
**Step 2.1: Approve button handler (2 hours)**
- Trigger: User clicks "Approve & Post"
- Action: Call `bird post` command with post content
- Post result back to Discord
- Update status: "Posted"

**Step 2.2: Request Changes button handler (1 hour)**
- Trigger: User clicks "Request Changes"
- Action: Ask for specific changes needed
- Update draft with revisions
- Re-post approval buttons

**Step 2.3: Reject button handler (30 min)**
- Trigger: User clicks "Reject"
- Action: Ask for reason (optional)
- Archive draft
- Log rejection for learning

**Step 2.4: End-to-end testing (1 hour)**
- Create test post draft
- Click "Approve & Post"
- Verify post appears on X
- Verify status update in Discord
- Test "Request Changes" workflow
- Test "Reject" workflow

### Day 3 (Optional): Refinement
**If testing reveals issues:**
- Fix button handlers
- Adjust template format
- Add error handling for failed posts
- Add post scheduling (if needed)

## Configuration Updates Required
**1. Discord Bot Permissions**
Verify bot has these permissions:
- Send Messages, Embed Links, Attach Files, Read Message History
- Use External Emojis (for buttons)

**2. Muse Agent Skills**
Muse agent will need:
- `message` tool (already has)
- `exec` tool (for `bird post` command)
- Button component handling (OpenClaw handles this)

**3. Bird CLI Configuration**
Verify bird CLI is configured for @AIwithJai account:
- `X_AUTH_TOKEN_AIWITHJAI` env var set
- Can successfully run `bird whoami`

## Files to Create/Modify
**New files:**
- `/skills/muse/approval-templates/` — Post approval templates
- `/skills/muse/handlers/approve-post.sh` — Approve button handler
- `/skills/muse/handlers/request-changes.sh` — Request changes handler

**Modified files:**
- AGENTS.md (Muse agent) — Add approval workflow documentation
- `/memory/projects/aiwithjai.md` — Track feature usage

## Testing Checklist
**Before going live:**
- [ ] Discord execApprovals enabled
- [ ] Bird CLI configured and tested
- [ ] Approve button posts to X successfully
- [ ] Request Changes loop works correctly
- [ ] Reject workflow archives draft
- [ ] Error handling for failed posts
- [ ] Status updates appear in Discord

**After live:**
- [ ] Track time saved per post
- [ ] Monitor for button click issues
- [ ] Collect user feedback
- [ ] Iterate on template design

## Rollback Plan
If issues arise:
1. Disable Discord execApprovals (config toggle)
2. Fall back to manual "Post it" messages
3. Fix issues, re-enable when ready

## Success Metrics
**Quantitative:**
- Time saved per post: 5-10 minutes
- Posts per week: 5 (average)
- Monthly time saved: 2.5 hours

**Qualitative:**
- Faster post approval workflow
- Better tracking of approval decisions
- Improved consistency in posting

## Dependencies
**Required:**
- OpenClaw 2026.2.15+ (running)
- Discord bot configured (already configured)
- Bird CLI installed (installed)
- @AIwithJai X credentials configured (in env vars)

**Optional:**
- Post scheduling (add after Phase 1 works)
- Multi-platform posting (LinkedIn, Instagram) — add after Phase 2

## Risks & Mitigations
Button click fails, Likelihood=Low, Impact=Low, Mitigation=Add error handling, retry button
Post fails to X, Likelihood=Medium, Impact=Medium, Mitigation=Log error, notify user, manual retry
Wrong post content, Likelihood=Low, Impact=High, Mitigation=Preview before posting, confirm button
Discord API issues, Likelihood=Low, Impact=Medium, Mitigation=Fallback to manual workflow

**Status:** Implementation plan complete
**Ready to start:** Awaiting final confirmation
**Start trigger:** User says "START PHASE 1" or "A" (or I proceed at 4 PM if no response)

*Created: 2026-02-26 15:23 CST*