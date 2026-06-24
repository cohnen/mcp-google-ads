# Veracruz Glamping SEO Silo — Execution Plan

> **Status**: PAUSED — ran out of zai tokens (2026-06-10)
> **Kanban**: Stamped `seo-silo` with 4 tasks in kimaki-kanban DB
> **Next run**: Resume when tokens available

---

## Plan Summary

Build a Spanish SEO content silo on `/es/` subfolder of nomadixgear.com to dominate "glamping" keywords in Xico, Coatepec, Jalcomulco, and Xalapa, Veracruz.

## Decisions Locked

1. **DTC NomadixGear** focus (not B2B Enchantents)
2. **`/es/` subfolder** for Spanish content
3. **AI-generated photos** (Higgsfield / image-gen)
4. **Approach existing operators** — mention in articles as soft B2B intro
5. **SEO silo kanban template** for execution

## Kanban Tasks (stamped)

```
t_d1fca18f  keywords        "Keyword silo: glamping Veracruz"      (pending)
t_49bc0256  hub_pages       "Hub pages: glamping Veracruz"         (blocked by keywords)
t_b98f0d61  spoke_pages     "Spoke pages: glamping Veracruz"       (blocked by hub_pages)
t_9d438125  off_page        "Off-page SEO: glamping Veracruz"      (blocked by hub_pages)
```

## Target Articles (6)

| # | Title (Spanish) | Keyword | NXG Angle |
|---|-----------------|---------|-----------|
| 1 | Guía de glamping en Xico, Veracruz | glamping en Xico | Qué buscar en una carpa |
| 2 | Mejores glampings en Coatepec 2026 | glamping en Coatepec | Tabla comparativa |
| 3 | Glamping de aventura en Jalcomulco | glamping en Jalcomulco | Carpa para clima extremo |
| 4 | Glamping cerca de Xalapa: guía | glamping cerca de Xalapa | Hub linking to 1-3 |
| 5 | Dómos vs cabañas vs carpas: cuál elegir | tipos de glamping | Educational |
| 6 | Carpa de glamping de lujo hecha en México | carpa de glamping lujo México | Brand-first materials |

## Operators to Mention (soft B2B intro)

- Glamping Xico
- Alma Glamping (Coatepec)
- Natura Glamping Briones
- Glamping Bamboo Coatepec
- Picocanoa Rodavento (Jalcomulco)
- Expediciones México Verde (Jalcomulco)
- Espacio Pilam
- Cabañas La Chicharra

## AI Photo Pipeline (6 scenes)

| Scene | Subject | Background |
|-------|---------|-----------|
| 1 | Gome Tribal exterior | Bosque de niebla, neblina, helechos |
| 2 | Gome Clan lifestyle | Cafetal, persona en hamaca |
| 3 | Gome Legion family | Río, atardecer, fogata |
| 4 | Gome Explorer solo | Montaña, mochilero |
| 5 | Interior shot | Cama king, luz cálida, techo translúcido |
| 6 | Detail shot | Panel velcro reemplazable, close-up |

## Model Routing (CORRECTED)

**Problem:** `google/gemini-2.5-flash` via OpenRouter returns 403. `zai/glm-4.7` ran out of tokens.

**Solution for next run:**

| Agent Role | Model | Heavy Lifting |
|-----------|-------|---------------|
| All kanban workers | `zai/glm-4.7` | Base reasoning, file ops |
| Web research | Gemini CLI (`gemini -p`) | Free web search, SERP analysis |
| Content drafts | Gemini CLI | Free draft generation |

**Key learning:** ALL spawned agents must include instructions to use `gemini -p` for web research and heavy content generation. The base model (whatever is free/available) handles file ops, structured output, and tool orchestration.

## Execution Order (Next Run)

1. Spawn researcher: `kimaki send --agent build --model zai/glm-4.7 --channel 1481854336739835915` with `gemini -p` instructions
2. Researcher completes keyword silo → saves to `research/veracruz-keyword-silo.md` → completes kanban task `t_d1fca18f`
3. Spawn Harper writer: `kimaki send --agent harper --model zai/glm-4.7` for hub page
4. Spawn Harper writer again for spoke pages (or batch)
5. Spawn build agent for off-page SEO
6. Photo generation in parallel (image-gen skill with Gemini API — free)
7. Operator outreach: manual by Jairo after articles publish

## NomadixGear Project Channel

- **Channel**: #Nomadixgear
- **Channel ID**: `1481854336739835915`
- **Future runs**: Spawn all NXG agents here, not in #kestrel-chief-of-staff

## Scale Pattern (Repeatable)

If this silo works, repeat for other regions:
- `seo-silo` → `seed_keyword: "glamping Huasteca Potosina"`
- `seo-silo` → `seed_keyword: "glamping Chiapas"`
- `seo-silo` → `seed_keyword: "glamping Riviera Maya"`

Same template, different seed keyword, same kanban flow.
