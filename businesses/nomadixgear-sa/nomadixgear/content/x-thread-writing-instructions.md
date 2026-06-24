# X Thread Writing Instructions — NomadixGear

## Anti-Filler Rules (MANDATORY)

Every sentence must contain specific information. If deleting a line doesn't remove a fact, data point, or concrete claim, delete it.

### What is filler (DELETE these):

1. **Vague thesis lines** that the next line proves with data
   - BAD: "Weight matters more than people admit." → next line: "Lotus Belle needs 2-3 people"
   - BAD: "Repairability is the hidden cost." → next line: "Canvas tears: patch or replace shelter"
   - BAD: "Setup speed is the metric that matters most." → next line: "45 min pitch = won't use it"

2. **Strawman openers** ("Everyone says", "Nobody mentions", "Most people think")
   - BAD: "Everyone says canvas is the premium choice"
   - BAD: "Three problems nobody mentions until after they buy"
   - BAD: "Most buyers never get past canvas. That's a mistake."
   - GOOD: State the finding directly. Let the data create tension.

3. **Transition phrases** connecting tweets
   - BAD: "Details below." / "Here's the full picture." / "Let me explain."
   - GOOD: Just start the next tweet with data.

4. **Vague conclusions** summarizing what was already shown
   - BAD: "That changes the math on total cost of ownership pretty significantly."
   - BAD: "Same tent, same conditions. Different material science."
   - BAD: "That's luxury. Sticker price and brand name are marketing."
   - GOOD: End on the last data point. Trust the reader.

5. **Restating the hook** in tweet 2
   - BAD: Hook says "default for 100 years" then tweet 2 says "The default for 100 years."
   - GOOD: Hook makes the claim once. Move on.

### The test:
Read each line. Ask: "Does this line contain a specific fact, number, product name, or concrete claim?" If no, cut it.

---

## Banned Patterns (from humanizer + quality-gate)

- **AI vocabulary**: crucial, delve, landscape, vibrant, revolutionary, testament, pivotal, groundbreaking, leverage, robust, seamless
- **Em dashes** (—): use periods or commas instead
- **Negative parallelisms**: "It's not X; it's about Y" / "Not price. Not brand name."
- **Rule of three**: "durable, lightweight, and affordable" — if listing 3+ items in one comma chain, break it up
- **Signposting**: "Let's dive in" / "Here's what you need to know" / "Let me explain"
- **Filler transitions**: "Details below" / "Here's the full picture" / "The hidden cost"

---

## Structure Rules

### Hook (Tweet 1)
- State the finding or contrarian claim directly
- No strawman setup ("Everyone says X")
- Create tension with data, not opinion
- Maximum 2 short sentences

### Body Tweets (2 through N-1)
- Lead each tweet with the most specific fact available
- Numbers > adjectives ("68 lbs" not "heavy")
- Product names > categories ("WHITEDUCK Regatta 13'" not "a popular bell tent")
- If a tweet only has opinion without data, delete it or add data

### CTA (Final Tweet)
- No URLs in the main thread (algorithm penalty)
- End with: "Link in the reply."
- Separate reply tweet immediately after contains the article URL
- Include "Bookmark" prompt for saves

### Reply Tweet (posted immediately after thread)
- Article URL only: https://nomadixgear.com/blog/[slug]/
- Nothing else needed

---

## Brand Voice Quick Reference

- **Tone**: Confident, technical, adventure-aspirational, practical
- **Words we love**: Advanced, innovative, portable, durable, engineered, adventure, freedom
- **Words to avoid**: Budget, cheap, affordable, extreme, hardcore, military, tactical, revolutionary
- **Never**: Overpromise ("perfect," "indestructible"), apologize for premium pricing, say "dome"
- **NXG pitching**: Subtle. Max 1-2 NXG mentions per thread. Readers know it's a brand site.

---

## Quality Pipeline

1. **Hook-generator** — Generate hooks, Ralph-score (target 80+)
2. **x-post-generator-openclaw** — Draft thread from hook + article data
3. **Humanizer** — Remove AI patterns, filler, strawman openers
4. **Anti-filler pass** — Apply the "does this line contain a fact?" test to every line
5. **Quality-gate** — Score on hook, voice, specificity, value density, algorithm fit (target 80+)
6. **Manual review** — Jai approves before posting

---

## File Locations

- Thread drafts: `/tmp/nxg-thread-[N]-*.md`
- Article content: `businesses/nomadixgear-sa/nomadixgear/content/blog/[slug]/`
- Brand voice: `businesses/nomadixgear-sa/nomadixgear/evergreen.md`
- These instructions: `businesses/nomadixgear-sa/nomadixgear/content/x-thread-writing-instructions.md`
