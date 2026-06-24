#!/usr/bin/env node
// push-to-bigin.mjs — Push enriched leads to Bigin CRM as Contacts + Deals
// Reads: sources/exports/enriched-leads.json
// Writes: sources/exports/bigin-sync.json (tracks synced lead IDs)
// Usage: node scripts/push-to-bigin.mjs [--dry-run] [--limit 10] [--email-only]

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const BIGIN_SYNC_FILE = join(ROOT, "sources", "exports", "bigin-sync.json");

function getAccessToken() {
  const envFile = "/Users/Shared/nomadixgear/.env";
  const env = readFileSync(envFile, "utf8");
  const getVar = (name) => {
    const match = env.match(new RegExp(`${name}=(.+)`));
    return match ? match[1].trim() : "";
  };

  const result = execSync(
    `curl -s -X POST "https://accounts.zoho.com/oauth/v2/token" ` +
    `-d "refresh_token=${getVar("ZOHO_REFRESH_TOKEN")}" ` +
    `-d "client_id=${getVar("ZOHO_CLIENT_ID")}" ` +
    `-d "client_secret=${getVar("ZOHO_CLIENT_SECRET")}" ` +
    `-d "grant_type=refresh_token"`,
    { encoding: "utf8" }
  );

  const data = JSON.parse(result);
  if (!data.access_token) throw new Error("Failed to get Bigin access token: " + result.slice(0, 200));
  return data.access_token;
}

function loadSyncState() {
  if (existsSync(BIGIN_SYNC_FILE)) {
    return JSON.parse(readFileSync(BIGIN_SYNC_FILE, "utf8"));
  }
  return { synced: [], last_sync: null };
}

function saveSyncState(state) {
  state.last_sync = new Date().toISOString();
  writeFileSync(BIGIN_SYNC_FILE, JSON.stringify(state, null, 2));
}

async function createContact(token, lead, dryRun) {
  if (dryRun) {
    console.log(`  [DRY RUN] Would create contact: ${lead.business_name}`);
    return { id: `dry-${Date.now()}`, status: "dry-run" };
  }

  const nameParts = lead.business_name.split(" ");
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ") || firstName;

  const body = {
    data: [{
      First_Name: firstName,
      Last_Name: lastName,
      Email: lead.email || "",
      Phone: lead.phone || "",
      Description: `Enchantents prospect | Source: ${lead.source} | Type: ${lead.business_type} | Lang: ${lead.language}`,
      Location: lead.location || "",
      Compania: lead.business_name,
    }],
  };

  const result = execSync(
    `curl -s -X POST "https://www.zohoapis.com/bigin/v1/Contacts" ` +
    `-H "Authorization: Zoho-oauthtoken ${token}" ` +
    `-H "Content-Type: application/json" ` +
    `-d '${JSON.stringify(body).replace(/'/g, "'\\''")}'`,
    { encoding: "utf8" }
  );

  const data = JSON.parse(result);
  if (data.data?.[0]?.code === "SUCCESS") {
    return { id: data.data[0].details.id, status: "created" };
  }
  return { id: null, status: "error", message: data.data?.[0]?.message || result.slice(0, 200) };
}

async function createDeal(token, contactId, lead, dryRun) {
  if (dryRun) {
    console.log(`  [DRY RUN] Would create deal: Glamping - ${lead.business_name}`);
    return { id: `deal-dry-${Date.now()}`, status: "dry-run" };
  }

  const body = {
    data: [{
      Deal_Name: `Glamping Tents - ${lead.business_name}`,
      Stage: "Primer contacto",
      Pipeline: "Proceso de venta",
      Contact_Name: { id: contactId },
      Description: `Auto-created from prospecting pipeline | ${lead.business_type} | ${lead.location} | Template: ${lead.template || "default"}`,
      Closing_Date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    }],
  };

  const result = execSync(
    `curl -s -X POST "https://www.zohoapis.com/bigin/v1/Deals" ` +
    `-H "Authorization: Zoho-oauthtoken ${token}" ` +
    `-H "Content-Type: application/json" ` +
    `-d '${JSON.stringify(body).replace(/'/g, "'\\''")}'`,
    { encoding: "utf8" }
  );

  const data = JSON.parse(result);
  if (data.data?.[0]?.code === "SUCCESS") {
    return { id: data.data[0].details.id, status: "created" };
  }
  return { id: null, status: "error", message: data.data?.[0]?.message || result.slice(0, 200) };
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const emailOnly = args.includes("--email-only");
  const limitIdx = args.indexOf("--limit");
  const limit = limitIdx > -1 ? parseInt(args[limitIdx + 1]) : Infinity;

  const leadsPath = join(ROOT, "sources", "exports", "enriched-leads.json");
  if (!existsSync(leadsPath)) {
    console.error("No enriched leads found. Run: node scripts/enrich-leads.mjs first");
    process.exit(1);
  }

  const leads = JSON.parse(readFileSync(leadsPath, "utf8"));

  // Filter: only leads with email (required for CRM), optionally only outreach-ready
  const eligible = leads
    .filter(l => l.email)
    .filter(l => !emailOnly || l.amenity_gaps?.includes("no-glamping-tents"))
    .slice(0, limit);

  console.log(`Bigin CRM Push`);
  console.log(`Mode: ${dryRun ? "DRY RUN" : "LIVE"}`);
  console.log(`Leads to push: ${eligible.length}\n`);

  if (eligible.length === 0) {
    console.log("No eligible leads. Need email + optionally no-glamping-tents gap.");
    process.exit(0);
  }

  const token = getAccessToken();
  const syncState = loadSyncState();
  const alreadySynced = new Set(syncState.synced.map(s => s.domain));

  let created = 0, skipped = 0, errors = 0;

  for (const lead of eligible) {
    if (alreadySynced.has(lead.domain)) {
      console.log(`  SKIP: ${lead.business_name} (already synced)`);
      skipped++;
      continue;
    }

    console.log(`Pushing: ${lead.business_name} (${lead.email}) [${lead.location}]`);

    const contact = await createContact(token, lead, dryRun);
    if (contact.status === "error") {
      console.log(`  ERROR creating contact: ${contact.message}`);
      errors++;
      continue;
    }

    const deal = await createDeal(token, contact.id, lead, dryRun);
    if (deal.status === "error") {
      console.log(`  ERROR creating deal: ${deal.message}`);
      errors++;
      continue;
    }

    syncState.synced.push({
      domain: lead.domain,
      business_name: lead.business_name,
      email: lead.email,
      contact_id: contact.id,
      deal_id: deal.id,
      pushed_at: new Date().toISOString(),
    });

    created++;
    console.log(`  Contact: ${contact.id} | Deal: ${deal.id}`);

    // Rate limit
    if (!dryRun) await new Promise(r => setTimeout(r, 1000));
  }

  saveSyncState(syncState);
  console.log(`\nDone. Created: ${created}, Skipped: ${skipped}, Errors: ${errors}`);
  console.log(`Sync state: sources/exports/bigin-sync.json`);
}

main().catch(console.error);
