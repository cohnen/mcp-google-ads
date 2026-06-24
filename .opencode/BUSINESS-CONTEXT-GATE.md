# Business Context Gate

Before responding to ANY message about a business task (outreach, leads, sales, marketing, operations, revenue, strategy):

1. Call the `load-business-context` tool with the appropriate business name
2. For outreach/sales tasks, set `include_outreach: true`
3. For brand/creative tasks, set `include_brand_assets: true`
4. If unsure which files exist, call `list-business-files` first

Available businesses: `enchantents`, `nomadixgear`, `aiwithjai`, `operations`

WHY: Each business has 50-100KB of accumulated intelligence in files. Previous agents ignored these and:
- Asked the user to re-qualify leads that already had full research dossiers
- Drafted emails from scratch when templates already existed
- Proposed strategies that contradicted documented decisions

This instruction file is loaded automatically by opencode.json `instructions` config.
