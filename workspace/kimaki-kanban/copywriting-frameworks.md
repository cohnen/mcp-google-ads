# Copywriting Frameworks Reference

Upload this document to every NLM notebook as a source. It gives NLM the copywriting context needed when the `--prompt` references a framework by name.

---

## Slippery Slide (Joseph Sugarman)

**Best for:** TOFU awareness content, long-form storytelling, any article where maximum read-through is the goal.

**Core principle:** The goal of each sentence is to get the reader to read the next sentence. The entire article is a slide the reader cannot stop sliding down.

**Techniques:**
- Open with a curiosity gap (a statement that creates intrigue, not a question)
- Each paragraph must transition so smoothly the reader never feels a stopping point
- Use vivid specifics instead of abstract claims ("3,200 lumens" not "very bright")
- Create open loops: introduce an idea, promise to explain it later, keep them reading
- Use sensory language that forces mental imagery
- Break long explanations with a surprising fact or unexpected claim
- The headline exists to get the first sentence read
- The first sentence exists to get the second sentence read
- And so on until the article is consumed

**Example flow:**
1. Headline creates curiosity gap
2. First sentence delivers on the gap's promise while opening a new one
3. Each subsequent sentence maintains forward momentum
4. The reader arrives at the CTA without realizing they read 2,000 words

**Anti-patterns (avoid):**
- Generic openings ("In today's world...")
- Lists without narrative connective tissue
- Paragraphs that feel like natural stopping points
- Abstract statements that let the reader's attention drift

---

## PAS (Problem-Agitate-Solve)

**Best for:** TOFU problem-aware content, pain-point-driven articles, product introductions.

**Core principle:** State the reader's pain, make it worse by showing consequences, then present the solution.

**Structure:**
1. **Problem:** Name the pain using the reader's exact language (verbatim pain phrases from research). Do not soften it. State it bluntly.
2. **Agitate:** Show what happens if they ignore the problem. Paint the consequences in specific, vivid detail. Make the reader feel the cost of inaction.
3. **Solve:** Present the solution. Show how it eliminates the pain. Provide proof it works. The relief should feel like exhaling after holding your breath.

**Techniques:**
- Use "voice of customer" phrases word for word in the Problem section
- Agitate with specific scenarios, not hypothetical worries
- The Solve section should feel inevitable, not forced
- Include proof (data, testimonials, case studies) in the Solve section
- Transition from Agitate to Solve with a pivot sentence that reframes the problem

---

## BAB (Before-After-Bridge)

**Best for:** BOFU conversion content, landing pages, product positioning articles.

**Core principle:** Paint the current painful reality, paint the desired future, then bridge the gap.

**Structure:**
1. **Before:** Describe the reader's current world in specific, sensory detail. The frustrations, the wasted time, the hidden costs. Make them nod along.
2. **After:** Describe the world after the problem is solved. Be specific about what changes. Not "you'll save time" but "you'll get 3 hours back every week."
3. **Bridge:** Show how to get from Before to After. This is where the product or solution enters. The bridge should feel like the obvious, natural path.

**Techniques:**
- Before section uses the reader's pain language
- After section uses aspirational but specific language
- Bridge is the shortest section, punchy and clear
- The transition from After to Bridge is the "aha" moment
- End with a single, clear CTA

---

## AIDA (Attention-Interest-Desire-Action)

**Best for:** BOFU comparison content, direct response, product roundup articles.

**Structure:**
1. **Attention:** Bold hook, pattern interrupt, or surprising claim. Stop the scroll.
2. **Interest:** Build on the hook with surprising data or an unexpected story. Make them want to know more.
3. **Desire:** Show the transformation. Make them feel what life is like with the solution. Use specific outcomes, not vague promises.
4. **Action:** One clear CTA. No options, no hedging. Tell them exactly what to do next.

**Techniques:**
- Attention section should be 1-2 sentences, not a paragraph
- Interest section introduces the key insight or data
- Desire section is the longest, painting the transformation
- Action section is 1 sentence with a single CTA

---

## Storytelling / Hero's Journey

**Best for:** MOFU evaluation content, cornerstone articles, brand storytelling.

**Structure:**
1. **Status quo:** The reader's normal world, with its quiet frustrations
2. **Inciting incident:** A discovery, event, or realization that changes everything
3. **Trials:** The obstacles, false starts, and lessons learned along the way
4. **Transformation:** The moment everything clicks. The reader sees the path forward.
5. **Return:** How life is different now. The "after" state.

**Techniques:**
- Use specific characters (even if composite) instead of generic "many people"
- The inciting incident should be surprising but believable
- Trials create tension and investment
- The transformation must feel earned, not handed
- The return ties back to the reader's own situation

---

## Framework Selection Matrix

| Funnel Stage | Keyword Intent | Framework | Why |
|-------------|---------------|-----------|-----|
| TOFU | Informational (how to, what is) | Slippery Slide | Maximize read-through on awareness content |
| TOFU | Problem-aware (fix, solve, stop) | PAS | Meet them at their pain |
| MOFU | Evaluation (comparison, review) | Storytelling / Hero's Journey | Emotional engagement builds preference |
| MOFU | Consideration (best, top, vs) | Slippery Slide + PAS hybrid | Keep them reading while addressing pain |
| BOFU | Transactional (buy, price, get) | BAB | Paint the transformation, bridge to product |
| BOFU | Comparison (X vs Y) | AIDA | Direct response, clear action |

## NLM Prompt Integration

When using `nlm report create --format "Create Your Own" --prompt "..."`, include the framework explanation inline:

```
Write using the [FRAMEWORK NAME] copywriting method.

[FRAMEWORK NAME] principles:
- [core principle from this document]
- [2-3 key techniques specific to this framework]

[Article-specific requirements follow...]
```

The framework explanation must be in the prompt because NLM may not know the method by name alone. This document serves as both the NLM source reference AND the prompt engineering guide.
