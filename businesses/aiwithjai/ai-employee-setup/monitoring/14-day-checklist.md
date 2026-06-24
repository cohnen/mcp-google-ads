# 14-Day Test Period Checklist

**Agent:** [agent name]
**Client:** [client name]
**Start Date:** [YYYY-MM-DD]
**End Date:** [YYYY-MM-DD + 14]

---

## Pre-Launch (Day 0)

- [ ] Config sheet completed and signed off
- [ ] All API keys connected and tested
- [ ] Escalation channels tested (send a test alert, confirm receipt)
- [ ] Kill switch tested (activate and reactivate)
- [ ] Health check endpoint verified
- [ ] Fallback responses reviewed and approved by client
- [ ] Daily summary delivery channel confirmed
- [ ] Inkstone memory seeded with client context

---

## Week 1: Monitored Deployment (Days 1-7)

### Day 1-2: Shadow Mode
- [ ] Agent runs in shadow mode (processes tasks but drafts only, no auto-send)
- [ ] Verify agent classifies tasks correctly
- [ ] Verify fallback responses trigger on errors
- [ ] Check daily summary arrives on time
- [ ] Client reviews 5+ agent outputs and gives feedback

### Day 3-4: Guided Autonomy
- [ ] Enable auto-send for approved action types only (from config sheet Q4)
- [ ] Monitor error rate — target: <10%
- [ ] Monitor escalation rate — target: within config sheet bounds
- [ ] Client reviews at least 3 auto-sent outputs
- [ ] Adjust instructions if agent misclassifies >2 items

### Day 5-7: Full Operation
- [ ] Enable all approved auto-send actions
- [ ] Verify kill switch still works under load
- [ ] Check all monitoring metrics are tracking
- [ ] Review Week 1 metrics against Day 1 baseline

**Week 1 Review Meeting** (Day 7):
- [ ] Present Week 1 metrics summary
- [ ] Discuss adjustments needed
- [ ] Client confirms go/no-go for Week 2

---

## Week 2: Validation (Days 8-14)

### Day 8-10: Stress Test
- [ ] Increase workload by 2x if Week 1 was stable
- [ ] Verify scaling works (instances spin up/down)
- [ ] Test edge cases: bad data, missing fields, API timeouts
- [ ] Verify daily summaries reflect the increased load accurately

### Day 11-13: Independence
- [ ] Client reduces manual oversight to 1x/day (check daily summary only)
- [ ] Agent operates autonomously within approved boundaries
- [ ] Any auto-kill events investigated and resolved
- [ ] Client confirms confidence in agent behavior

### Day 14: Final Review
- [ ] Full 14-day metrics report generated
- [ ] Compare Day 14 actuals vs config sheet targets
- [ ] Document any remaining issues or adjustments
- [ ] Client signs off or requests modifications

---

## Success Criteria (from Config Sheet Q3)

| Metric | Target | Day 1 Baseline | Day 7 Actual | Day 14 Actual | Pass? |
|--------|--------|----------------|-------------|---------------|-------|
| [metric 1] | [target] | [baseline] | [ ] | [ ] | [ ] |
| [metric 2] | [target] | [baseline] | [ ] | [ ] | [ ] |
| [metric 3] | [target] | [baseline] | [ ] | [ ] | [ ] |

---

## Post-Test Options

- [ ] **Pass** → Agent moves to production with standard monitoring
- [ ] **Conditional Pass** → Agent goes live with specific adjustments to track
- [ ] **Extend** → 7 more days of monitored testing (rare)
- [ ] **Fail** → Root cause analysis, blueprint modification, restart test

---

## Sign-Off

**Client:** ___________________ **Date:** ___________
**Deliverer:** ___________________ **Date:** ___________
