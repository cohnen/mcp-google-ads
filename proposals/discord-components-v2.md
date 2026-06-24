# Discord Components v2 Implementation Proposal
**Purpose:** Streamline Muse and Nomadix workflows with native Discord interactive UI (buttons, select menus, modals).

---

## What is Discord Components v2?
**OpenClaw 2026.2.15 Feature:**
- Native Discord UI components: buttons, select menus, modals, attachment-backed file blocks
- No workarounds needed — agents deliver native interactive prompts
- **Key capability:** Button-based exec approvals + cross-context markers

**What this enables:**
- One-click approve/reject for Muse social media posts
- Inline lead actions for Nomadix (call, email, update status)
- Modal forms for complex data entry
- Select menus for quick categorization

## Use Case 1: Muse Post Approval Buttons
**Current workflow (manual):**
1. Muse drafts post → posts in Discord channel
2. Jai reviews → "Post it" message
3. Someone manually posts to X/LinkedIn/Instagram
4. Reply: "Done" or "Make changes"

**Proposed workflow (Components v2):**
```
Muse: Post draft ready for review

 Preview post text...

[Approve & Post] [Request Changes] [Reject]

**Benefits:**
- One-click approval → auto-posts to platform
- No manual "Post it" messages
- Track approval decisions
- Faster turnaround time

## Use Case 2: Nomadix Lead Cards
1. New lead in Zoho → Jai sees in report
2. Jai: "Call this person" → manual call
3. Jai: "Update status" → manual Zoho update
4. No visual status in Discord

 Lead: Steve Conley (SylvanSport)

Status: Warm | Last contact: 2 days ago

[ Call Now] [️ Email] [ Update Status] [ Add Note]

- One-click actions → executes via nomadixgear-project agent
- Real-time status display
- Quick CRM updates without leaving Discord
- Visual lead management

## Technical Implementation

### Config Setup
**Enable Discord Components v2:**
```json
{
 channels: {
 discord: {
 enabled: true,
 execApprovals: {
 approvers: ["USER_ID_JAI"],
 target: "channel" // Show buttons in originating channel
 }

### Muse Post Approval Implementation
**Agent changes required:**
1. **Muse agent** → Generate post draft + approval buttons
2. **Button action** → Trigger platform-specific post tool
3. **Update** → Mark as posted in tracking

**Example Muse output:**
 Draft ready for review: Twitter/X

**Hook:** The secret to tent camping isn't the tent...
**Post:** Full post with CTAs, hashtags, @mentions

[ Approve & Post] [ Request Changes] [ Reject]

_Reply within 24h to approve or request changes_

### Nomadix Lead Cards Implementation
1. **Nomadix agent** → Generate lead card with buttons
2. **Button actions** → Trigger Zoho MCP tools
3. **Update** → Refresh card status

**Example Nomadix output:**
 Lead Card: Steve Conley

**Email:** steve@sylvansport.com
**Company:** SylvanSport
**Status:** Warm (score: 92/100)
**Last contact:** 2 days ago

[ Call via Mobile] [️ Send Email] [ Update Status: Hot] [ Add Note]

## Implementation Steps

### Phase 1: Muse Post Approvals (1-2 days)
**Day 1:**
1. Enable Discord execApprovals in config
2. Test button creation in Muse channel
3. Verify button click → agent trigger

**Day 2:**
4. Implement "Approve & Post" workflow (auto-post to platform)
5. Implement "Request Changes" workflow (edit draft)
6. Test end-to-end: Draft → Approve → Posted

### Phase 2: Nomadix Lead Cards (2-3 days)
**Day 3-4:**
1. Create lead card template
2. Implement "Call via Mobile" button (phone integration)
3. Implement "Send Email" button (Zoho MCP)
4. Test button actions → Zoho updates

**Day 5:**
5. Implement "Update Status" button (dropdown: Hot/Warm/Cold)
6. Implement "Add Note" modal (form entry)
7. Test end-to-end: Lead → Button → CRM update

### Phase 3: Refinement (1 day)
**Day 6:**
1. Gather feedback from Jai
2. Tune button layouts + styling
3. Add emoji indicators for visual clarity
4. Document usage in agent skills

## Cost/Benefit Analysis

### Costs
**Development time:** 6 days total (3 days Muse, 3 days Nomadix)
**Tech requirements:**
- OpenClaw 2026.2.15+ Already running
- Discord bot with Message Content Intent Already configured
- No additional costs

### Benefits
**Muse workflow:**
- Time saved per post: 5-10 minutes (no manual "Post it" messages)
- Improved tracking: Approval decisions logged automatically
- Faster turnaround: One-click vs multi-message back-and-forth

**Nomadix workflow:**
- Time saved per lead action: 2-5 minutes (no CRM context switching)
- Better visibility: Lead status visible in Discord
- Improved follow-up: One-click actions reduce friction

**Quantified impact (conservative estimate):**
- Muse: 5 posts/week × 7.5 min saved = 37.5 min/week = 2.6 hours/month
- Nomadix: 10 lead actions/week × 3.5 min saved = 35 min/week = 2.4 hours/month
- **Total: ~5 hours/month saved = 60 hours/year**

## Risk Assessment
**Low Risk:**
- Uses existing OpenClaw feature (no custom development)
- Discord Components v2 is stable (released 2 weeks ago)
- Can revert to manual workflow if issues arise

**Potential issues:**
- Button click latency (network-dependent)
- Discord rate limits (unlikely with low volume)
- UX complexity (needs testing with real data)

## Alternatives Considered

### Option A: Keep Manual Workflow
**Pros:** No development time
**Cons:** Ongoing friction, no tracking, slower

### Option B: External Dashboard (e.g., Airtable)
**Pros:** Rich UI, full CRM features
**Cons:** Outside Discord, separate app, higher learning curve

### Option C: Discord Components v2 (RECOMMENDED)
**Pros:** Native Discord UX, no context switching, fast to implement
**Cons:** Requires 6 days development

## Decision Needed
**Do you want me to proceed with:**

**Option A:** Phase 1 only (Muse post approvals) — 2 days
**Option B:** Phase 2 only (Nomadix lead cards) — 3 days
**Option C:** Both phases (Muse + Nomadix) — 6 days
**Option D:** Skip this feature (not priority right now)

## Example Output (Muse Approval)
**Muse: Post Draft Ready for Review**

**Platform:** Twitter/X
**Hook:** The secret to tent camping isn't the tent... (85/100)

**Full Post:**
The secret to tent camping isn't the tent. It's the story.

I've tested tents from $100 to $2,000 in 15 countries.
The best ones all have one thing in common:
They're built by people who actually camp.

Not committees. Not MBA types.
People who wake up sweating on a mountain.

Here's what I learned:

[Full post content...]

 **Stats:**
- Estimated reach: 2,500-5,000
- Engagement prediction: 3.2%
- Best time: Thu 8 AM CST

**[ Approve & Post to X]** **[ Request Changes]** **[ Reject]**

_Buttons expire in 24h. Approve to auto-post to X._

## Example Output (Nomadix Lead Card)
** Lead Card: Steve Conley**

**Role:** Founder

** Relationship Health:**
Status: Warm (92/100)
Last contact: 2 days ago
Total interactions: 8
Email frequency: 2.4/month

** Recent Context:**
- Feb 24: Partnership discussion (fabric sourcing)
- Feb 22: Team email (Patrick Kennedy, ops)
- Feb 20: Initial outreach

**Actions:**
**[ Call via Mobile]** **[️ Send Email]** **[ Update Status]** **[ Add Note]**

_Update Status Options: [ Hot] [ Warm] [️ Cold] [ Lost]_

**Status:** Proposal ready. Awaiting decision to proceed.

*Prepared by: Clawd (Chief of Staff)*
*Created: 2026-02-26 06:45 CST*