# Installable Premade Starter Agents -- Implementation Plan

**Goal:** Turn Ai With Jai's low-value prompt product into an installable premade agent pack for Kimaki + Discord + Inkstone.

**Architecture:** A customer downloads a starter workspace, runs the install script, connects Kimaki through remote gateway mode, maps Discord channels, selects preloaded agents, and seeds Inkstone memory. No secrets or private context are shipped.

**Tech Stack:** Kimaki, Discord remote gateway, OpenCode/Hermes-style agent definitions, Inkstone memory, shell bootstrap.

---

## Phase 1 -- MVP package (DONE)
- [x] Create package scaffold
- [x] Add manifest.json
- [x] Add 5 agent definitions (JSON)
- [x] Add Discord channel map
- [x] Add Kimaki gateway checklist
- [x] Add Inkstone seed memory
- [x] Add install script
- [x] Add workspace bootstrap files (AGENTS.md, MEMORY.md, TASKS.md)
- [x] Add product sales page copy

## Phase 2 -- Real Kimaki integration
- [ ] Inspect Kimaki's current agent discovery format from OpenCode response
- [ ] Add a Kimaki command or importer if needed to register agent definitions automatically
- [ ] Add channel creation helper if Kimaki exposes safe Discord REST through gateway
- [ ] Add Inkstone import command once CLI syntax is confirmed

## Phase 3 -- Productization
- [ ] Zip package for WooCommerce digital delivery
- [ ] Update AI Tools and Starter Kit pages to link to the installable package, not prompts
- [ ] Add a 3-minute install demo video
- [ ] Add a $999 done-for-you install upsell
