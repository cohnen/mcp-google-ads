# Skills Audit (2026-04-20)
*Conducted by Clawver — 9:00 AM CST*

## PROBLEM STATEMENT
Skills got "reorganized" and now agents can't find them. This is the TOP PRIORITY issue.

## CURRENT SKILLS DIRECTORIES

### 1. Main Skills (Standard OpenClaw Skills)
**Location:** `~/openclaw-install/node_modules/openclaw/skills/`
**Status:** ✅ Exists, contains standard skills
**Contents (sample):**
- 1password
- coding-agent
- discord
- gemini
- gh-issues
- github
- gog
- healthcheck
- nano-banana-pro
- nano-pdf
- openai-image-gen
- openai-whisper-api
- session-logs
- skill-creator
- video-frames
- weather
- ... (54 total skills)

### 2. Custom Skills (Hyperframes-related)
**Location:** `/Users/clawdbot/clawd/.agents/skills/`
**Status:** ✅ Exists, contains custom project skills
**Contents:**
- gsap
- hyperframes
- hyperframes-cli
- hyperframes-registry
- website-to-hyperframes

### 3. Symlinked Custom Skills
**Location:** `/Users/clawdbot/clawd/.claude/skills/`
**Status:** ⚠️ Contains symlinks to `.agents/skills/`
**Contents (all symlinks):**
- gsap -> ../../.agents/skills/gsap
- hyperframes -> ../../.agents/skills/hyperframes
- hyperframes-cli -> ../../.agents/skills/hyperframes-cli
- hyperframes-registry -> ../../.agents/skills/hyperframes-registry
- website-to-hyperframes -> ../../.agents/skills/website-to-hyperframes

## ROOT CAUSE IDENTIFIED ⚠️

**The "reorganization" left 152 files UNCOMMITTED in `.agents/skills/`!**

Git status shows:
```
152 total uncommitted changes
All in: .agents/skills/ (hyperframes-related custom skills)
```

**The reorganization staged changes but never committed them:**
- gsap skills
- hyperframes skills (55 files)
- hyperframes-cli skills
- hyperframes-registry skills
- website-to-hyperframes skills

**Why this breaks agents:**
1. Uncommitted files may not be visible to all processes
2. Git operations might be treating them differently
3. Symlinks in `.claude/skills/` point to uncommitted files
4. Agents expecting committed skill files can't find them

## HYPOTHESIS: WHAT'S BROKEN?

The "reorganization" likely created a situation where:
1. ✅ Skills were added to `.agents/skills/`
2. ✅ Changes were staged but NEVER committed
3. ✅ Symlinks created in `.claude/skills/` pointing to uncommitted files
4. ❌ Agents can't find uncommitted skills
5. ❌ Skill loading fails because files aren't "real" (uncommitted)

## PROPOSED FIX

**Option A (Quick Fix):**
1. Commit the 152 uncommitted changes
   ```bash
   git add .agents/skills/
   git commit -m "Add hyperframes-related skills"
   ```
2. Test if agents can find skills after commit

**Option B (Safer Fix):**
1. Create backup branch
2. Commit changes to backup branch first
3. Test in isolated environment
4. Merge to main if working

**Option C (Investigate First):**
1. Run `openclaw doctor` on Mac Mini to see exact error
2. Check which specific skills agents can't find
3. Verify if ALL skills are affected or just custom ones
4. Then decide on fix

## NEXT STEPS
1. **Jairo must run `openclaw doctor`** — Get exact error messages
2. **Decide on fix approach** — Quick commit vs safer investigation
3. **Test after fix** — Verify agents can find skills
4. **Monitor for issues** — Watch for regeneration of problem

## QUESTIONS
- When did the "reorganization" happen? (April 17 based on directory timestamps)
- Which agents are reporting skills not found?
- Are ALL agents affected or just some?
- Is it standard skills or custom skills that are missing?

---

*Updated: 2026-04-20 9:05 AM CST — ROOT CAUSE IDENTIFIED*

---

*Created: 2026-04-20 9:00 AM CST*
