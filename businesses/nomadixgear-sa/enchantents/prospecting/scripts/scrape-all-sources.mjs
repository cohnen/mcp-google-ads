#!/usr/bin/env node
// scrape-all-sources.mjs — Enchantents Prospecting Pipeline
// Uses firecrawl search to find glamping businesses in Yucatan + Quintana Roo
// Also scrapes glamping directories for structured listings
// Requires: FIRECRAWL_API_KEY env var or `firecrawl login`
// Usage: node scripts/scrape-all-sources.mjs [--source maps|airbnb|booking|glampinghub|glampingcom|all]

import { execSync } from "child_process";
import { writeFileSync, mkdirSync, existsSync, readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SOURCES = join(ROOT, "sources");

const REGIONS = ["Yucatan", "Quintana Roo"];
const CITIES = [
  "Tulum", "Merida", "Cancun", "Playa del Carmen",
  "Valladolid", "Izamal", "Holbox", "Bacalar",
  "Cozumel", "Progreso", "Puerto Morelos", "Akumal",
  "Chemuyil", "Felipe Carrillo Puerto", "Chetumal",
];

const SEARCH_QUERIES = {
  "google-maps": [
    ...REGIONS.flatMap(r => [
      `glamping ${r} Mexico site:google.com/maps`,
      `campamento glamour ${r} Mexico`,
      `eco hotel ${r} Mexico`,
      `cabanas boutique ${r} Mexico`,
      `glamping resort ${r} Mexico`,
    ]),
    ...CITIES.flatMap(c => [
      `glamping ${c} Mexico`,
      `eco lodge ${c} Mexico`,
      `cabanas ${c} glamping`,
      `luxury camping ${c} Mexico`,
      `hotel boutique ${c} naturaleza`,
    ]),
  ],
  "airbnb": [
    ...REGIONS.map(r => `airbnb glamping ${r} Mexico unique stays`),
    ...CITIES.slice(0, 6).map(c => `airbnb glamping ${c} Mexico tents`),
  ],
  "booking-com": [
    ...REGIONS.map(r => `booking.com glamping ${r} Mexico lodges`),
  ],
  "glampinghub": [
    "site:glampinghub.com Mexico Yucatan",
    "site:glampinghub.com Quintana Roo glamping",
    "glampinghub Mexico Yucatan Peninsula tents",
  ],
  "glampingcom": [
    "site:glamping.com Mexico Yucatan",
    "glamping.com Quintana Roo Mexico",
  ],
};

const FIRECRAWL_BIN = process.env.FIRECRAWL_BIN || "firecrawl";
const FIRECRAWL_PATH = "/Users/clawdbot/.npm-global/bin";

function runFirecrawlSearch(query, outputPath) {
  const env = { ...process.env, PATH: `${FIRECRAWL_PATH}:${process.env.PATH}` };
  const apiKey = process.env.FIRECRAWL_API_KEY;
  const apiKeyFlag = apiKey ? `-k "${apiKey}"` : "";

  const cmd = `${FIRECRAWL_BIN} search ${apiKeyFlag} "${query}" --scrape --limit 10 -o "${outputPath}" --json 2>&1`;
  try {
    const result = execSync(cmd, { timeout: 120000, encoding: "utf8", env });
    if (result.includes("Not authenticated") || result.includes("error")) {
      console.log(`  FAIL: ${query} — auth error`);
      return false;
    }
    console.log(`  OK: ${query}`);
    return true;
  } catch (err) {
    const msg = err.stdout || err.message || "";
    if (msg.includes("Not authenticated")) {
      console.log(`  AUTH: ${query} — firecrawl not authenticated`);
    } else {
      console.log(`  FAIL: ${query} — ${msg.slice(0, 80)}`);
    }
    return false;
  }
}

function ensureDir(dir) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

async function scrapeSource(sourceName, queries, outputDir) {
  ensureDir(outputDir);
  console.log(`\n=== Scraping ${sourceName} (${queries.length} queries) ===`);
  let ok = 0, fail = 0;
  for (const q of queries) {
    const slug = q.replace(/[^a-z0-9]/gi, "-").replace(/-+/g, "-").toLowerCase().slice(0, 80);
    const out = join(outputDir, `${slug}.json`);
    const success = runFirecrawlSearch(q, out);
    success ? ok++ : fail++;
    // Rate limit: 2s between searches
    await new Promise(r => setTimeout(r, 2000));
  }
  console.log(`  Results: ${ok} ok, ${fail} failed`);
  return { ok, fail };
}

function parseSearchResults(filePath) {
  try {
    const raw = readFileSync(filePath, "utf8");
    const data = JSON.parse(raw);
    const items = data?.data || data?.results || data?.web || [];
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function mergeResults() {
  console.log("\n=== Merging results ===");
  const allLeads = [];
  const sourceDirs = Object.keys(SEARCH_QUERIES);
  const seen = new Set();

  for (const dir of sourceDirs) {
    const fullDir = join(SOURCES, dir);
    if (!existsSync(fullDir)) continue;

    const files = execSync(`ls "${fullDir}"/*.json 2>/dev/null || true`, { encoding: "utf8" })
      .trim().split("\n").filter(Boolean);

    for (const f of files) {
      const items = parseSearchResults(f);
      for (const item of items) {
        const url = item.url || item.link || "";
        const key = url || item.title || Math.random().toString();
        if (seen.has(key)) continue;
        seen.add(key);

        allLeads.push({
          business_name: item.title || item.name || "",
          website_url: url,
          description: item.description || item.snippet || "",
          source: dir,
          source_file: f.split("/").pop(),
          raw: item,
        });
      }
    }
  }

  const exportDir = join(SOURCES, "exports");
  ensureDir(exportDir);
  writeFileSync(join(exportDir, "all-raw.json"), JSON.stringify(allLeads, null, 2));

  console.log(`Total raw leads: ${allLeads.length}`);
  console.log(`  By source:`);
  for (const dir of sourceDirs) {
    const count = allLeads.filter(l => l.source === dir).length;
    if (count > 0) console.log(`    ${dir}: ${count}`);
  }
  console.log(`\nSaved: sources/exports/all-raw.json`);
  console.log("\nNext step: node scripts/enrich-leads.mjs");
}

async function main() {
  const args = process.argv.slice(2);
  const sourceIdx = args.indexOf("--source");
  const requestedSource = sourceIdx > -1 ? args[sourceIdx + 1] : "all";

  console.log("Enchantents Prospecting Pipeline — Scraper");
  console.log("Region: Yucatan + Quintana Roo, Mexico");

  // Verify firecrawl
  const env = { ...process.env, PATH: `${FIRECRAWL_PATH}:${process.env.PATH}` };
  try {
    const status = execSync(`${FIRECRAWL_BIN} --status 2>&1`, { encoding: "utf8", env });
    if (status.includes("Not authenticated") && !process.env.FIRECRAWL_API_KEY) {
      console.error("\nERROR: Firecrawl not authenticated.");
      console.error("Fix one of:");
      console.error("  1. Run: firecrawl config --browser");
      console.error("  2. Set FIRECRAWL_API_KEY env var");
      console.error("  3. Run with: FIRECRAWL_API_KEY=fc-xxx node scripts/scrape-all-sources.mjs");
      process.exit(1);
    }
    console.log("Firecrawl: ready ✓");
  } catch {
    console.error("ERROR: firecrawl CLI not found. Install: npm install -g firecrawl-cli");
    process.exit(1);
  }

  const sources = requestedSource === "all"
    ? Object.keys(SEARCH_QUERIES)
    : [requestedSource];

  for (const source of sources) {
    const queries = SEARCH_QUERIES[source];
    if (!queries) {
      console.log(`Unknown source: ${source}. Available: ${Object.keys(SEARCH_QUERIES).join(", ")}`);
      continue;
    }
    await scrapeSource(source, queries, join(SOURCES, source));
  }

  mergeResults();
}

main().catch(console.error);
