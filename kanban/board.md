# Kanban Board
*Last updated: 2026-02-03*

---

## Dependency Legend
- ** BLOCKS** = Critical task that prevents others from starting
- ***(requires: TASK-XXX)* = Dependent on that task completing first*
- ***(independent)* = Can start anytime, no dependencies*
- **Foundation Phase** = Must complete before content/posting phases
- **Posting Phase** = Requires foundation + content creation complete
- **Content Creation** = Can start after foundation (parallel execution)

## ‍⬛ Personal Workspace

### To Do (Dependencies Shown)
- TASK-P001: Fix QMD Tool Wrapper *(independent)*
- TASK-P002: Fix Browser Automation Bridge *(independent)*

## Business: linkedgraphix

### ️ CRITICAL PATH (Must Complete First)
- TASK-001: Unblock LinkedGraphix Document Permissions **BLOCKS ALL OTHER TASKS**

**Foundation Phase:**
- TASK-002: Update LinkedGraphix Pricing Documents *(requires: TASK-001)*
- TASK-003: Generate Twitter Content Batch *(requires: TASK-001)*
- TASK-004: Generate LinkedIn Carousels *(requires: TASK-001)*
- TASK-005: Draft Blog Article *(requires: TASK-001)*
- TASK-006: Configure Bird CLI *(requires: TASK-001)*
- TASK-007: Create Posting Schedule *(requires: TASK-001)*

**Posting Phase:**
- TASK-008: Post Week 1 Twitter *(requires: TASK-003, TASK-006)*
- TASK-009: Post Week 1 LinkedIn Carousels *(requires: TASK-004)*
- TASK-010: Publish Blog Article *(requires: TASK-005)*

**Content Creation (Can Start After Foundation):**
- TASK-012: Tutorial Carousel - App Dev Workflow *(requires: TASK-001)*
- TASK-013: AI Tool Comparison *(requires: TASK-001)*
- TASK-016: Differentiation Infographic *(requires: TASK-001)*
- TASK-017: Communication Tips *(requires: TASK-001)*
- TASK-018: Professional Branding *(requires: TASK-001)*
- TASK-019: Behind-the-Scenes *(requires: TASK-001)*
- TASK-020: Credit vs Subscription *(requires: TASK-001)*
- TASK-021: LinkedIn Algorithm 2026 *(requires: TASK-001)*

**Growth & Analytics:**
- TASK-011: Submit to 20+ Directories *(requires: TASK-007 for baseline)*
- TASK-022: Week 1 Analytics *(requires: TASK-008, TASK-009)*
- TASK-023: Identify 100 Influencers *(independent)*
- TASK-024: Send 50+ DMs *(requires: TASK-023)*
- TASK-025: Repurpose Blog Content *(requires: TASK-010)*

## Business: nomadixgear.com
**Lead & Deal Management:**
- TASK-026: Check Zoho Bigin for New Leads *(independent)*
- TASK-027: Follow Up on Deals *(requires: TASK-026)*

**Supplier Outreach:**
- TASK-029: Send Fabric Inquiry - Acrópolis *(independent)*