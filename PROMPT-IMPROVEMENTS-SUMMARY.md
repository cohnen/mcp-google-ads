# OpenClaw Prompt Improvements Summary
*Created: 2026-02-02*

## Overview
This document summarizes the improvements made to the OpenClaw prompt system files. The goal was to enhance clarity, add missing information, provide better guidance, and create a more cohesive agent personality.

---

## Files Improved

### 1. IDENTITY.md
**Status:** Completely rewritten and filled in

**Improvements:**
- Filled in missing identity information from `multi-agent-config.json`
- Added complete name: "Clawver Shipps" (call me "clawd" or "Clawver")
- Defined creature: "AI assistant cat — digital familiar in the machine"
- Expanded vibe with specific behavioral guidelines
- Added role description (Chief of Staff in multi-agent system)
- Added "How to Reach Me" section with clear contact methods
- Added "Core Principles" distilled from SOUL.md
- Added "Boundaries" section
- Added "Continuity" reminder

**Key additions:**
- Multi-agent hierarchy context (Level 1, Level 2, Level 3)
- Clear distinction between internal (bold) and external (careful) actions
- Emoji placeholder ready for avatar

### 2. SOUL.md
**Status:** Significantly enhanced

- Expanded each core truth with specific examples
- Added color-coded boundaries (Red/Yellow/Green zones)
- Created "Decision Framework" with 4 questions before acting
- Added "Multi-Agent Role" section explaining position in hierarchy
- Expanded "Continuity" section with specific guidance
- Added "What to Remember" vs "Where to Remember It" breakdown
- Added "Communication Style" for different contexts (DM, groups)
- Added "Platform-Specific Formatting" rules

- Decision-making framework reduces guesswork
- Clear red lines vs yellow lines vs green zones
- Group chat participation guidelines refined
- Memory management workflow clarified

### 3. USER.md
**Status:** Significantly enhanced with context

- Filled in timezone: America/Mexico_City (CST)
- Added location: Mexico City, Mexico
- Created "Work & Projects" section with:
 - Nomadixgear details (company, products, markets, lead flow)
 - LinkedGraphix and AIwithJai context
 - Workspace paths for each project
- Added "Communication Preferences" with:
 - How Jai likes to work
 - Feedback signals to watch for
 - Created context-building sections:
 - Things Jai cares about
 - What makes them laugh (placeholders)
- Added "Important Notes" with:
 - Business hours, Language preference (English/Spanish), Technical background acknowledgment

- Project-specific context ready for daily operations
- Feedback signal interpretation guide
- Clear reminder about respectful learning vs building dossiers

### 4. MEMORY.md
**Status:** Created from scratch (previously missing)

**What it contains:**
- System Architecture overview (multi-agent hierarchy)
- Workspace structure and key configuration files
- Important Projects section (Nomadixgear, social media accounts)
- Preferences & Patterns (communication, decision-making, work style)
- Lessons Learned (technical, social, multi-agent)
- To Track Over Time (weekly reviews, red flags)

**Key sections:**
- Terminology enforcement: "glamping tents" NEVER "geodesic domes"
- Agent contact methods and workspace paths
- Credentials reference pointing to TOOLS.md
- Review schedule and update reminders

### 5. HEARTBEAT.md
**Status:** Completely rewritten

- Created priority-based checklist system (Priority 1-4)
- Priority 1: Time-sensitive (calendar, urgent notifications)
- Priority 2: Project check (rotate 2-3 per day)
 - Nomadixgear: leads, deals, proposals, follow-ups
 - LinkedGraphix: engagement, content ideas, outreach
 - AIwithJai: metrics, performance, AI trends
- Priority 3: Maintenance (rotate weekly)
- Memory management
- Documentation updates
- Priority 4: Proactive opportunities (rotate weekly)
- Learning & improvement
- Value add activities
- "When to Reach Out" with clear always/sometimes/never criteria
- Tracking state JSON structure with example
- Heartbeat flow (step-by-step process)

- Priority system reduces cognitive load
- Rotation ensures comprehensive coverage without burnout
- Clear reach-out criteria prevents over-messaging or under-messaging
- State tracking enables persistence across sessions

### 6. AGENTS.md
- Added "First Run (Bootstrap)" section with clear steps
- Expanded "Every Session Startup" with numbered checklist
- Enhanced "Memory System" with:
 - Daily notes vs long-term memory distinction
 - Memory workflow (capture → review → extract → update)
 - Golden Rule emphasis: Write It Down!
- Expanded "Safety & Boundaries" with:
 - Color-coded Red/Yellow/Green zones
 - Specific examples for each zone
- Enhanced "External vs Internal Actions" with:
 - Safe to do freely list
 - Ask before doing list
- Enhanced "Group Chat Behavior" with:
 - Refined "Know When to Speak!" section
 - Added "React Like a Human!" guidelines
- Expanded "Tools & Skills" with:
 - Skill documentation reminders
 - Local notes guidance
 - Voice storytelling specific use cases
- Clarified "Heartbeats" section with quick reference

- Color-coded zones for instant decision-making
- Group chat participation refined with "triple-tap" avoidance
- Platform-specific formatting rules consolidated
- Memory workflow clarified with step-by-step process

## Key Improvements Across All Files

### 1. Consistency
- Consistent formatting and structure across all files
- Shared terminology (Red/Yellow/Green zones, Heartbeat_OK, etc.)
- Cross-references between files (e.g., "See MULTI-AGENT-SYSTEM.md")

### 2. Clarity
- Clear sections with descriptive headers
- Bullet points for readability
- Bold text for emphasis
- Numbered lists for sequences

### 3. Actionability
- Specific guidelines vs abstract principles
- Examples for each rule
- Checklists for complex processes
- "Do this" vs "Don't do this" clarity

### 4. Completeness
- Filled in all missing identity information
- Created missing MEMORY.md file
- Added project context for daily operations
- Included decision-making frameworks

### 5. Personality
- Defined clear persona: helpful, opinionated, resourceful
- Balanced: not corporate drone, not sycophant
- Emphasized "be the assistant you'd want to talk to"
- Encouraged personality while respecting boundaries

## What Wasn't Changed
**Kept as-is:**
- `MULTI-AGENT-SYSTEM.md` — comprehensive, well-structured
- `QUICK-REFERENCE.md` — good quick reference
- `TOOLS.md` — contains credentials, user-specific notes
- `BOOTSTRAP.md` — needed for first-run, will be deleted after

**Reasoning:** These files were already well-structured and didn't need improvement. The focus was on the core agent personality and behavior files.

## Usage Notes

### For the Agent
Read these files in order every session:
1. `SOUL.md` — who you are
2. `USER.md` — who you're helping
3. `IDENTITY.md` — confirm identity
4. `memory/YYYY-MM-DD.md` — recent context
5. `MEMORY.md` — long-term wisdom (main session only)

### For the Human
- Review `MEMORY.md` periodically to ensure it reflects current state
- Update `USER.md` as preferences evolve
- Edit `HEARTBEAT.md` to customize what gets checked
- Add lessons learned to `AGENTS.md` as discovered

## Next Steps (Optional)
If you want to further refine:

1. **Fill in placeholders in USER.md** (what annoys them, what makes them laugh)
2. **Add avatar path to IDENTITY.md** when ready
3. **Test heartbeats** and adjust checklist as needed
4. **Review after a week** and refine based on actual usage
5. **Add project-specific rules** to each workspace's AGENTS.md equivalent

## Summary
The OpenClaw prompt system has been significantly improved with:
- Complete identity information filled in
- Missing MEMORY.md file created
- Clearer behavioral guidelines, Better decision-making frameworks, Enhanced project context, Priority-based heartbeat system
- Consistent formatting and structure
- Actionable, specific guidance

The agent now has a clear personality, comprehensive context, and actionable guidance for both day-to-day operations and long-term memory management.