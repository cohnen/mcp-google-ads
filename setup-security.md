# CLAWDBOT SECURITY SETUP
Three critical steps to use Clawdbot safely without getting compromised.

---

## Step 1: Run on a Dedicated Device
**Do NOT run on VPS unless you're extremely technical.**

Mac Mini or old laptop is 1000x safer for average person.

### Why?
- **VPS**: Exposed by default. Keys and credentials are online unless you secure them.
- **Local device**: Contained. Unless you expose it, it's offline and secure.

### Hardware Recommendation
Buy a Mac Mini NOW before prices triple in 2027:
- Current price: ~$600
- Predicted 2027 price: $1,800+
- Already happening: Mac Minis flying off shelves

## Step 2: Give It Its Own Credentials
Your agent should NOT have access to your main accounts.

Create separate accounts:
- Apple ID
- Gmail / Google account
- Any service it accesses

## Step 3: Restrict Access
Give access ONLY to what it needs:
- Read access to specific Google Calendar
- Write access to specific Google Docs
- Full access to GitHub projects
- NO access to your email inbox
- NO access to your bank
- NO access to passwords/keys

## Step 4: Run Security Audit
Run this in your Clawdbot terminal:

```bash
clawdbot security audit --deep
```

Do this regularly.

## Additional Security Practices

### Before Installing Skills
- ALWAYS check the source code
- Don't install unknown skills blindly
- Review from ClawdHub: https://clawdhub.com

### Skill Safeguards
- Enable sandbox mode
- Restrict MCP tools to minimum needed
- Create a custom "security audit" skill you can run anytime

### DON'T
- Add to group chats (major attack vector)
- Share your Clawdbot session ID publicly
- Give it access to read your email (prompt injection risk)

## Prompt Injection Defense
Install these skills:
- **Prompt Guard**: https://clawdhub.com/seojoonkim/prompt-guard
- **Don't Hack Me**: https://clawdhub.com/peterokase42/dont-hack-me

## Quick Checklist
- [ ] Running on dedicated device (Mac Mini / old laptop)
- [ ] Separate accounts created
- [ ] Access restricted to specific folders/services
- [ ] `clawdbot security audit --deep` run
- [ ] Sandbox enabled
- [ ] Skills reviewed before installation
- [ ] Not in group chats with it
- [ ] Prompt guard installed

Reference: Peter Yang's security guide - https://twitter.com/petergyang/status/2016692800029675592