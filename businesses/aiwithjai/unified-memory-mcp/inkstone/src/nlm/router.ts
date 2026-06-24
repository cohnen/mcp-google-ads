/**
 * Inkstone — NLM Query Router
 */

import type { NlmDomain } from "./types.js";

const DOMAIN_KEYWORDS: Record<NlmDomain, string[]> = {
  business: [
    "nomadix", "nomadixgear", "enchantents", "glamping", "tent", "resort", "factory",
    "manufacturing", "zoho", "bigin", "lead", "prospect", "client", "sales", "qatar",
    "sylvansport", "commissioner", "greenhouse", "amazon marketplace", "outdoor covers",
    "shade sails", "canopies", "crm", "deal", "pipeline",
  ],
  content: [
    "aiwithjai", "newsletter", "tweet", "twitter", "x ", "blog", "content", "seo",
    "hook", "title", "audience", "brand", "article", "viral", "thread",
  ],
  system: [
    "hermes", "kimaki", "inkstone", "memex", "mcp", "agent", "gateway", "discord",
    "memory", "notebooklm", "nlm", "cron", "config", "tool", "skill", "database",
  ],
};

export function routeNlmQuery(query: string, explicitDomain?: string): NlmDomain {
  if (explicitDomain === "business" || explicitDomain === "content" || explicitDomain === "system") return explicitDomain;

  const lower = query.toLowerCase();
  let best: NlmDomain = "system";
  let bestScore = 0;

  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS) as [NlmDomain, string[]][]) {
    const score = keywords.reduce((sum, keyword) => sum + (lower.includes(keyword) ? 1 : 0), 0);
    if (score > bestScore) {
      best = domain;
      bestScore = score;
    }
  }

  return best;
}
