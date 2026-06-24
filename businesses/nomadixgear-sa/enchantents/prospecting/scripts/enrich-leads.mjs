#!/usr/bin/env node
// enrich-leads.mjs — Enrich raw leads with emails, language, intent signals
// Reads: sources/exports/all-raw.json
// Writes: sources/exports/enriched-leads.csv
// Usage: node scripts/enrich-leads.mjs

import { execSync } from "child_process";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const EXPORTS = join(ROOT, "sources", "exports");

const FIRECRAWL_BIN = process.env.FIRECRAWL_BIN || "firecrawl";

function detectLanguage(lead) {
  const text = [lead.business_name, lead.description, lead.raw?.snippet, lead.raw?.description].filter(Boolean).join(" ");
  const spanishSignals = /[áéíóúñ¿¡]/i.test(text) || /\b(cabaña|glamping|hotel|ecológico|campamento|resort|boutique|alberca|selva|playa|naturaleza)\b/i.test(text);
  const englishSignals = /\b(glamping|eco lodge|luxury camping|boutique hotel|glamping tent|resort|retreat)\b/i.test(text);
  if (spanishSignals && !englishSignals) return "ES";
  if (englishSignals && !spanishSignals) return "EN";
  if (spanishSignals && englishSignals) return "BOTH";
  return "EN";
}

function detectBusinessType(lead) {
  const text = [lead.business_name, lead.description, lead.raw?.snippet].filter(Boolean).join(" ").toLowerCase();
  if (/rv park|campground|camping/i.test(text)) return "campground";
  if (/eco.*(hotel|lodge|resort)|ecológico/i.test(text)) return "eco-hotel";
  if (/cabaña|cabana|cabin/i.test(text)) return "cabanas";
  if (/boutique.*(hotel|resort)/i.test(text)) return "boutique-resort";
  if (/glamping/i.test(text)) return "glamping-operator";
  if (/resort|hotel/i.test(text)) return "hotel-resort";
  return "other";
}

function extractDomain(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function extractEmailFromPage(content) {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const matches = content.match(emailRegex) || [];
  const exclude = /\.(png|jpg|jpeg|gif|svg|css|js|woff|ttf|eot)/i;
  return matches.filter(m => !exclude.test(m) && !/\.com\./.test(m.split("@")[1]?.split(".")[0]));
}

async function enrichLead(lead) {
  const enriched = {
    business_name: lead.business_name,
    website_url: lead.website_url,
    source: lead.source,
    language: detectLanguage(lead),
    business_type: detectBusinessType(lead),
    domain: extractDomain(lead.website_url),
    email: "",
    email_source: "",
    rating: lead.raw?.rating || "",
    review_count: lead.raw?.reviewCount || lead.raw?.reviews || "",
    location: "",
    phone: lead.raw?.phone || "",
    intent_signals: [],
    amenity_gaps: [],
    contacted: "no",
    bigin_lead_id: "",
  };

  // Try to get location from raw data
  if (lead.raw?.address) enriched.location = lead.raw.address;
  if (lead.raw?.location) enriched.location = lead.raw.location;

  // Scrape website for email if we have a URL
  if (enriched.website_url && enriched.website_url.startsWith("http")) {
    try {
      const out = `/tmp/enrich-${Date.now()}.md`;
      execSync(`${FIRECRAWL_BIN} scrape "${enriched.website_url}" -o "${out}" --format markdown 2>&1`, { timeout: 30000 });
      const pageContent = readFileSync(out, "utf8");
      const emails = extractEmailFromPage(pageContent);
      if (emails.length > 0) {
        enriched.email = emails[0];
        enriched.email_source = "website";
      }
      // Detect intent signals from page content
      const lower = pageContent.toLowerCase();
      if (/expanding|expansión|new location|próxima apertura|coming soon|under construction/i.test(lower)) {
        enriched.intent_signals.push("expanding");
      }
      if (/seasonal|temporal|winter|verano/i.test(lower)) {
        enriched.intent_signals.push("seasonal");
      }
      if (/glamping tent|luxury tent|safari tent|tent/i.test(lower) === false && /cabana|cabaña|eco|hotel|resort/i.test(lower)) {
        enriched.amenity_gaps.push("no-glamping-tents");
      }
    } catch {
      enriched.email = "";
      enriched.email_source = "scrape-failed";
    }
  }

  // Also try contact/about pages
  if (!enriched.email && enriched.domain) {
    for (const path of ["/contact", "/contacto", "/about", "/sobre-nosotros"]) {
      try {
        const url = `https://${enriched.domain}${path}`;
        const out = `/tmp/enrich-contact-${Date.now()}.md`;
        execSync(`${FIRECRAWL_BIN} scrape "${url}" -o "${out}" --format markdown 2>&1`, { timeout: 15000 });
        const content = readFileSync(out, "utf8");
        const emails = extractEmailFromPage(content);
        if (emails.length > 0) {
          enriched.email = emails[0];
          enriched.email_source = `website-${path}`;
          break;
        }
      } catch {}
    }
  }

  return enriched;
}

async function main() {
  const rawPath = join(EXPORTS, "all-raw.json");
  if (!existsSync(rawPath)) {
    console.error("No raw leads found. Run: node scripts/scrape-all-sources.mjs first");
    process.exit(1);
  }

  const rawLeads = JSON.parse(readFileSync(rawPath, "utf8"));
  console.log(`Enriching ${rawLeads.length} raw leads...\n`);

  const enriched = [];
  let count = 0;
  for (const lead of rawLeads) {
    count++;
    process.stdout.write(`\r  [${count}/${rawLeads.length}] ${lead.business_name?.slice(0, 40) || "unknown"}`);
    const e = await enrichLead(lead);
    enriched.push(e);
  }

  console.log(`\n\nEnrichment complete: ${enriched.length} leads`);

  // Deduplicate by domain
  const seen = new Set();
  const deduped = enriched.filter(e => {
    const key = e.domain || e.business_name;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  console.log(`After dedup: ${deduped.length} unique leads`);

  // Write CSV
  const headers = ["business_name", "website_url", "source", "language", "business_type", "domain", "email", "email_source", "rating", "review_count", "location", "phone", "intent_signals", "amenity_gaps", "contacted", "bigin_lead_id"];
  const csvRows = [headers.join(",")];
  for (const e of deduped) {
    const row = headers.map(h => {
      let val = Array.isArray(e[h]) ? e[h].join(";") : String(e[h] || "");
      if (val.includes(",") || val.includes('"')) val = `"${val.replace(/"/g, '""')}"`;
      return val;
    });
    csvRows.push(row.join(","));
  }

  writeFileSync(join(EXPORTS, "enriched-leads.csv"), csvRows.join("\n"));
  writeFileSync(join(EXPORTS, "enriched-leads.json"), JSON.stringify(deduped, null, 2));

  // Stats
  const withEmail = deduped.filter(e => e.email).length;
  const esCount = deduped.filter(e => e.language === "ES").length;
  const enCount = deduped.filter(e => e.language === "EN").length;
  const bothCount = deduped.filter(e => e.language === "BOTH").length;

  console.log(`\nStats:`);
  console.log(`  With email: ${withEmail}/${deduped.length}`);
  console.log(`  Language: ${esCount} ES, ${enCount} EN, ${bothCount} BOTH`);
  console.log(`\nSaved: sources/exports/enriched-leads.csv`);
  console.log(`Saved: sources/exports/enriched-leads.json`);
  console.log(`\nNext step: node scripts/send-sequence.mjs`);
}

main().catch(console.error);
