## Article 1 (API Cost Safety System)
**Title:** My AI Agent Spent $100 While I Slept. Three Rules That Prevented It From Happening Again.
**Hook:** I woke up to a $100 BabyAGI bill in 2023. Turns out nobody warns you about the real cost of AI agents running wild.
**Tags:** AI Agents, Startups, API Costs, Solo Founders, Automation
**Status:** unlisted
**Body:**

I woke up to a $100 BabyAGI bill in 2023. Turns out nobody warns you about the real cost of AI agents running wild.

The worst part was watching it happen. BabyAGI's loop had hit an infinite recursion. Every iteration called the OpenAI API. By the time I checked the logs, the agent had made over 4,000 API calls while I slept. The alert came from my bank, not from the agent.

That morning I built a financial safety net that has not failed since. Here are the three rules.

### Rule 1: Prepay or Get Cut Off

I dump $10 into every prepaid API account. When it runs out, the agent stops. End of story.

Call it a bug if you want. I call it budget enforcement.

Most AI providers let you set hard spending limits on prepaid accounts. But the default configuration is almost always postpaid because they want you to forget about it. The first thing I do with any new API service is switch to prepaid and disable autorefill. No card on file that can authorize overages. A $10 hard cap means the worst mistake costs ten bucks, not a hundred.

### Rule 2: The Empty Debit Card

For providers that require a credit card, I use a rechargeable debit card with a zero balance.

If a provider tries to charge an unexpected overage, there is nothing to take. No overdraft. No surprise bill. I top it up manually when I actually need to authorize a charge.

This sounds paranoid until you realize that most API billing systems treat "charge first, sort it out later" as the default posture. An agent running amok is not going to stop because the billing system is broken. But an agent running amok will stop when the payment method declines. I have had multiple providers try to charge me days after I cancelled a subscription. The empty card stopped every single one.

### Rule 3: OAuth Subs With Free Model Fallbacks

Every agent I build runs on OAuth subscriptions with automatic fallback to free models.

Hit the paid tier limit? The agent detects the rate limit or quota error and drops to a free model. Quality dips a bit. Business keeps running. That tradeoff is fine by me.

The implementation is simple: wrap every API call in a retry-with-fallback pattern. If the primary model returns a 429 or 402, catch it and route to the fallback. No infinite loops. No surprise charges. The agent degrades gracefully instead of dying expensively. Most solo founders I know skip this because it adds fifteen minutes of coding. That fifteen minutes is the difference between a surprise bill and a shrug.

### What to Watch

1. **Agent billing loops are invisible until they hit.** Your agent might bill $0.01 per call. But 10,000 calls in an infinite loop becomes $100 fast. Log every API call and set alerts at $1, $5, and $10 per hour. If you are not watching, the agent will not tell you.

2. **"Unlimited" plans are not a safety net.** Most API providers have soft limits that they will bill you past. Always check whether your plan has hard caps or just "we will let you know when you are spending too much." If it is the latter, you do not have a limit.

3. **Graceful degradation beats hard crash every time.** A fallback model that answers 80% as well is better than an agent that burns money until someone notices. Design for failure modes where your agent keeps running cheaply instead of stopping catastrophically.

The AI agent economy is still young. The financial infrastructure around it is even younger. Until providers build real cost control into their platforms by default, you need your own system.

Three layers. Costs nothing to set up. Has not surprised me since.
