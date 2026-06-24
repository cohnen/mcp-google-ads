# Content Quality Standard

The mandatory quality stack every content asset must pass before publication. No exceptions. No skipping layers.

## The 10-Layer Stack

Every piece of content (spoke page, cornerstone article, blog post) goes through all 10 layers in order:

```
1.  INTELLIGENCE → research keywords, intent, PAA questions, pain points, ICP language, competitor gaps
2.  NLM GROUNDING→ NLM writes full draft from real expert sources (narrative + AEO pair)
3.  HOOKS        → generate 5+ hooks fitting NLM outline + SEO keywords, tournament score, Discord approval
4.  POLISH       → apply hooks, voice DNA, humanizer, concreteness, quality gate (agent once-over on NLM draft)
5.  ENRICHMENT   → images, first-party data, authority links, internal links per cluster hierarchy
6.  PUBLISH      → WordPress (narrative + AEO), WP category from cluster, AIOSEO metadata
7.  INDEX        → Google/Bing submission
8.  DISTRIBUTE   → NLM social angles per platform → hook-generator → voice DNA → atomize + distribute
9.  LINKS        → internal cluster links, external backlinks, WP category link juice concentration
10. TRACKING     → update topic-clusters.json, flag deep-dive candidates
```

## Layer Specifications

### Layer 1: Intelligence

Gather all research BEFORE NLM drafting. The NLM prompt receives a complete brief.

| Component | Skill | Output |
|-----------|-------|--------|
| Keyword data + intent classification | `keyword-research` | Keywords with volume, KD, and intent (informational/evaluation/transactional) |
| PAA questions (for AEO) | `keyword-research` / SERP | Verbatim People Also Ask questions from Google. These become AEO H2 headings. |
| Pain points (verbatim from Reddit) | `subreddit-pain-extraction` | Verbatim "pain phrases" from real users |
| ICP language (per segment) | `audience-research` | "Voice of customer" phrases per ICP |
| Competitor angles | `competitive-intel` | Content gaps, positioning weaknesses |
| Copywriting framework selection | Spec (see below) | Framework selected by funnel stage + intent |
| Topic cluster lookup | `topic-clusters.json` | Parent/sibling/child nodes for linking |

**Keyword intent classification (drives framework selection):**
- informational (how to, what is, best) → TOFU
- evaluation (comparison, review, vs) → MOFU
- transactional (buy, price, get) → BOFU

### Layer 2: NLM Grounding (NEW)

NLM writes the article from real expert sources. NLM is a research and drafting engine. It does NOT know the brand voice.

| Component | Tool | Output |
|-----------|------|--------|
| Source discovery | `nlm research start` | Auto-discovers web sources, podcasts, videos |
| Topic cluster mindmap | `nlm mindmap create` | Hierarchical topic tree saved to topic-clusters.json |
| Narrative draft | `nlm report create --format "Create Your Own" --prompt "..."` | Full article grounded in sources |
| AEO draft | `nlm report create --format "Create Your Own" --prompt "..."` | PAA-structured Q&A version for AI answer engines |

**NLM prompt MUST include:**
1. Copywriting framework explanation INLINE (NLM may not know the method by name)
   See: workspace/kimaki-kanban/copywriting-frameworks.md
2. Verbatim pain phrases from research
3. ICP language bank
4. Primary keyword
5. PAA questions (for AEO version, use exact phrasing as H2 headings)

**What NLM does NOT do (handled by our skills layer):**
- Brand voice (voice-brand-alignment handles this)
- Hooks/titles (hook-generator handles this)
- AI pattern removal (humanizer handles this)

**AEO pair rules:**
- Every article produces TWO versions: narrative + AEO
- AEO version structured around PAA questions (exact phrasing as H2)
- Both linked via handshake divs after publish
- AEO version must include at least 1 proprietary data point

### Layer 3: Hooks (AFTER NLM Draft)

Hooks generated AFTER the NLM outline exists. Titles must fit the actual content.

1. Read NLM narrative draft (understand actual angle and content)
2. Load `hook-generator` skill
3. Generate 5+ variants that:
   - Match the NLM content (not generic to the topic)
   - Incorporate primary SEO keyword naturally
   - Work as article title AND first social post line
   - Fit the copywriting framework tone
4. Tournament mode: 5 parallel judge personas score variants
5. Present top 3-5 in Discord for approval
6. **BLOCK task until user picks a hook**

**Hook rules:** No em dashes. No colons. Under 15 words preferred.

### Layer 4: Polish (Agent Once-Over)

Agent refines the NLM draft. Does NOT write from scratch.

| Step | Skill | What It Does |
|------|-------|-------------|
| 1. Apply hooks | Manual | Replace NLM title with approved hook, add subtitles |
| 2. Voice DNA | `voice-brand-alignment` | Enforce brand voice on NLM output (NLM doesn't know the voice) |
| 3. Humanizer | `humanizer` | Strip all 24 AI patterns. Zero em dashes. Avg sentence < 15 words. |
| 4. Concreteness | `concreteness-fixer` | Replace vague NLM language with specific details |
| 5. Structure check | `seo-content` | H2/H3 hierarchy, AEO pair, schema, internal links |
| 6. Quality gate | `quality-gate` | Pass/fail checklist (see below) |

**Mandatory checks:**
- Zero em dashes in entire article
- Average sentence length under 15 words
- No AI vocabulary (delve, leverage, tapestry, navigate, etc.)
- Approved hook is the title and opening line
- AEO H2s match PAA questions verbatim
- Minimum 1 proprietary data point
- Internal links match topic-clusters.json (spoke → parent category)
- Brand voice DNA match verified
- Narrative arc matches funnel stage
- Funnel metadata present (funnel_stage, buyer_stage, cta, icp_segment, narrative_arc, copywriting_framework)

### Layer 5: Enrichment

| Component | Skill | Requirement |
|-----------|-------|-------------|
| Hero image | `image-gen` | On-brand from creative-kit.md (ICP variant if set), 1200x630 |
| In-content visuals | `image-gen` or `creative` | 2-3 visuals per ICP visual style |
| First-party data | Verify | At least 1 proprietary stat/data point |
| External authority links | Spec | Minimum 3 outbound links to primary sources |
| Internal links | `topic-clusters.json` | Link to parent WP category + sibling articles |
| Backlink targets | `off-page-seo` | List of sites that should link to this article |

### Layer 6: Publish

| Component | Skill | Requirement |
|-----------|-------|-------------|
| WP category | `blog-publish-pipeline` | Assign to parent hub category from topic-clusters.json |
| Narrative publish | `blog-publish-pipeline` | First, with featured image |
| AEO publish | `blog-publish-pipeline` | Second, linked via handshake divs |
| AIOSEO metadata | `blog-publish-pipeline` | description, keyphrases, og fields |
| Article CTA | Spec | Links to lead magnet (NOT embedded MailPoet form) |
| Cluster update | Manual | Update topic-clusters.json status → published |

### Layer 7: Index

| Component | Skill | Requirement |
|-----------|-------|-------------|
| Google/Bing | `auto-indexing` | IndexNow submission for both versions |
| Verification | Manual | Check API responses. Full indexing 24-48h. |

### Layer 8: Distribute

NLM provides raw social angles per platform. Our skills layer adds hooks, voice DNA, humanizer.

**Two-tier system:**

| Tier | Platforms | NLM provides | Our system adds |
|------|-----------|-------------|-----------------|
| Short-form | X, Threads, Bluesky, Reddit | Insight angles + data callouts per platform | Hooks (tournament), voice DNA, humanizer, format check |
| Long-form teasers | LinkedIn, Medium, Substack | Teaser angle (300-800 words) | Voice DNA, humanizer, CTA to blog |

**Social posts are driven by:**
- ICP segment (different angles per audience)
- Funnel stage (TOFU/MOFU/BOFU ratio from funnel map)
- Keyword intent (informational vs transactional messaging)
- Every post links to article as the path to solve the user's pain

**Reddit approach:** Genuine community value, NOT cross-posting. Share key finding, mention full breakdown with link. Target specific subreddits from research.

### Layer 9: Links

| Component | Requirement |
|-----------|-------------|
| Internal: spokes → category | Spokes link to parent WP category (= cornerstone) for link juice concentration |
| Internal: siblings | Sibling articles cross-linked within cluster branch |
| WP category template | Override needed: category page displays cornerstone as full content (not post list) |
| External backlinks | Directory submissions, guest posts, social profiles |

### Layer 10: Tracking

| Component | Requirement |
|-----------|-------------|
| Cluster status | Update topic-clusters.json: node status → published, set article_url |
| Deep-dive candidates | Flag child nodes worth expanding based on article performance |
| Lead tracking | MailPoet tags: icp, pain_point, source_article for nurture flow routing |

---

## Copywriting Framework Selection Matrix

| Funnel Stage | Keyword Intent | Framework | Why |
|-------------|---------------|-----------|-----|
| TOFU | Informational | Slippery Slide | Maximize read-through on awareness content |
| TOFU | Problem-aware | PAS | Meet them at their pain |
| MOFU | Evaluation | Storytelling / Hero's Journey | Emotional engagement builds preference |
| MOFU | Consideration | Slippery Slide + PAS hybrid | Keep them reading while addressing pain |
| BOFU | Transactional | BAB | Paint the transformation, bridge to product |
| BOFU | Comparison | AIDA | Direct response, clear action |

See: workspace/kimaki-kanban/copywriting-frameworks.md for full framework explanations.
The framework explanation MUST be included inline in the NLM prompt.

---

## Funnel Metadata (Mandatory on Every Asset)

```yaml
funnel_stage: TOFU | MOFU | BOFU
buyer_stage: awareness | consideration | decision
cta: "specific CTA text"
icp_segment: "which audience segment"
narrative_arc: PAS | Hero_Journey | SB7 | BAB
copywriting_framework: Slippery_Slide | PAS | BAB | AIDA | Storytelling
cluster_node_id: "node ID in topic-clusters.json"
```

---

## Topic Cluster Database Format

Persistent JSON file at `brand/topic-clusters.json`. Tracks every node's status.

```json
{
  "brand": "<tenant>",
  "vertical": "<vertical>",
  "notebook_id": "<NLM notebook ID>",
  "last_updated": "YYYY-MM-DD",
  "clusters": [
    {
      "node_id": "<slug>",
      "parent_id": null,
      "topic": "<hub topic>",
      "slug": "<slug>",
      "keyword": "<hub keyword>",
      "search_volume": 0,
      "kd": 0,
      "depth_level": 0,
      "funnel_stage": "MOFU",
      "icp_segment": "<ICP>",
      "wp_category_id": null,
      "wp_category_slug": "<slug>",
      "status": "published",
      "article_url": "https://...",
      "aeo_url": "https://...",
      "wp_post_id": null,
      "is_cornerstone": true,
      "children": [
        {
          "node_id": "<child-slug>",
          "parent_id": "<parent-slug>",
          "topic": "<spoke topic>",
          "depth_level": 1,
          "funnel_stage": "TOFU",
          "status": "published",
          "article_url": "https://...",
          "is_cornerstone": false,
          "children": [
            {
              "node_id": "<grandchild-slug>",
              "parent_id": "<child-slug>",
              "depth_level": 2,
              "status": "not_started",
              "is_cornerstone": false,
              "children": []
            }
          ]
        }
      ]
    }
  ]
}
```

**Status lifecycle:** not_started → in_progress → published → deep_dive_candidate

**When to go deeper:** Query NLM for child nodes of any `not_started` deep-dive candidate. Stamp blog-social-campaign for each new node.

---

## Link Map Format

Produced during the strategy phase. Per-ICP internal linking structure.

```json
{
  "icps": {
    "<icp-1>": {
      "spokes": [
        {
          "slug": "<slug>",
          "keyword": "<keyword>",
          "funnel_stage": "TOFU",
          "links_to": ["<cornerstone-slug>"],
          "cornerstone": "<cornerstone-slug>",
          "cluster_node_id": "<node-id>"
        }
      ],
      "cornerstones": [
        {
          "slug": "<slug>",
          "keyword": "<keyword>",
          "funnel_stage": "MOFU",
          "links_to": ["landing-page"],
          "linked_from": ["<spoke-1>", "<spoke-2>"]
        }
      ],
      "landing_page": {
        "slug": "landing-page",
        "funnel_stage": "BOFU"
      }
    },
    "<icp-2>": { ... }
  }
}
```

---

## Lead Capture Architecture

Articles do NOT embed MailPoet forms. Lead magnets have the forms.

```
Article CTA → Lead magnet page (MailPoet form)
  → Subscriber tagged: icp, pain_point, source_article
  → MailPoet nurture flow triggers (per ICP × pain point)
  → Nurture addresses specific pain → product positioning → soft CTA
```

**Lead magnets promise to relieve a specific pain:**
- Inferred from entry keyword/article
- Title promises specific relief (not generic)
- MailPoet form on lead magnet page captures email
- Nurture flow targets that specific pain

---

## Quality Gate Checklist (Pre-Publication)

- [ ] Approved hook is the title and opening line
- [ ] Narrative arc matches funnel stage spec
- [ ] Copywriting framework applied correctly
- [ ] AEO pair exists (narrative + Q&A versions)
- [ ] AEO H2s match PAA questions verbatim
- [ ] Schema markup present (Article + FAQPage)
- [ ] At least 1 proprietary data point
- [ ] Internal links match topic-clusters.json (spoke → parent category)
- [ ] Hero image + in-content visuals present (ICP-appropriate)
- [ ] Zero em dashes in entire article
- [ ] Average sentence length under 15 words
- [ ] No AI vocabulary or patterns (humanizer passed)
- [ ] Brand voice DNA match verified (voice-brand-alignment passed)
- [ ] Funnel metadata present (funnel_stage, buyer_stage, cta, icp_segment, narrative_arc, copywriting_framework, cluster_node_id)
- [ ] AIOSEO metadata ready (description, keyphrases, og fields)
- [ ] WP category assigned from topic-clusters.json
- [ ] Article CTA links to lead magnet (not embedded form)
