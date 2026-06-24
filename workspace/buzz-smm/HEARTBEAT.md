# Frequency: 4 hours (6 checks per day)
---

## ️ STARTUP RITUAL — Run FIRST on every heartbeat
Before doing anything else, read these files:
1. `memory/MEMORY.md` → Current state of all accounts, content, posting method
2. `memory/calendar.md` → What is actually scheduled (source of truth)
3. `memory/active-tasks.md` → What is in flight

Key facts to load from MEMORY.md before reporting:
- **Last @LinkedGraphix post:** March 1, 2026 ~22:22 CST (post count 9,051)
- **Posting method:** Browser automation ONLY (openclaw profile). Bird CLI is DEPRECATED. Error 226 is NOT a blocker.
- **Week of March 2-6 content:** 3 posts scheduled in calendar.md (Wed Mar 4, Thu Mar 5, Fri Mar 6 @ 9 AM CST)
- **Go-ahead status:** Received March 2 at 1:41 AM CST — posts ARE scheduled

Do NOT report "0 posts queued" or "awaiting go-ahead" without first reading calendar.md.

## Task: mentions-check
**Priority:** HIGH
**Action:** Check mentions and replies for @AIwithJai and @LinkedGraphix
**Command:** |
 bird mentions -n 20 --auth-token "$X_AUTH_TOKEN_AIWITHJAI" --ct0 "$X_CT0_AIWITHJAI" > /tmp/mentions_aiwithjai.txt 2>&1 &&
 bird mentions -n 20 --auth-token "$X_AUTH_TOKEN_LINKEDGRAPHIX" --ct0 "$X_CT0_LINKEDGRAPHIX" > /tmp/mentions_linkedgraphix.txt 2>&1
**Alert if:** Any new mentions requiring reply/action

## Task: trend-spotting
**Priority:** MEDIUM
**Action:** Search trending AI/content creation topics on X
 bird search "AI content creation OR AI tools OR OpenClaw" -n 20 --auth-token "$X_AUTH_TOKEN_AIWITHJAI" --ct0 "$X_CT0_AIWITHJAI" > /tmp/trends_ai.txt 2>&1
**Alert if:** Viral opportunity relevant to our niche (5K+ engagement in 24h)

## Task: content-calendar-check
**Action:** Check if content calendar has posts scheduled for next 24 hours
 if [ ! -f /Users/clawdbot/clawd/workspace/buzz-smm/memory/calendar.md ]; then echo "NO_CALENDAR"; fi
**Alert if:** No upcoming posts scheduled OR if optimal posting window approaching

## Task: linkedgraphix-activation-monitor
**Action:** Check last post date for @LinkedGraphix (dormant account recovery)
 bird search "from:LinkedGraphix" -n 1 --auth-token "..." --ct0 "..." 2>&1 | grep -o '"created_at":"[^"]*"' | head -1
**Alert if:** No posts in last 12 hours (needs content)

## Task: engagement-opportunity
**Action:** Find high-value accounts to reply to (AI influencers, OpenClaw mentions)
 bird search "@openclaw OR from:opencode" -n 10 --auth-token "..." --ct0 "..." 2>&1 > /tmp/opportunities.txt
**Alert if:** High-engagement post where our expertise adds value

## Task: analytics-snapshot
**Priority:** LOW
**Action:** Weekly check-in (Mondays) - follower growth, best performing post
**Command:** Only runs if day = Monday
**Alert if:** Unusual drop in followers or engagement (25%+ decline)

# Alert Format
When alerting, include:
1. **Account:** @AIwithJai or @LinkedGraphix
2. **Issue:** Brief description
3. **Action Needed:** Specific next step
4. **Urgency:** NOW / Today / This Week

# Silent Period
No heartbeats: 11pm-7am America/Mexico_City (Jairo's sleep hours)

# Last Updated
2026-02-18 by Muse