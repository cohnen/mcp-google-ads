#!/usr/bin/env node
// send-sequence.mjs — Send cold emails via SMTP (skye@enchantents.com) and track in Bigin
// Reads: sources/exports/enriched-leads.csv + outreach/templates/ + outreach/sequences/
// Writes: outreach/sent/tracking.csv
// Usage: node scripts/send-sequence.mjs [--dry-run] [--limit 10]

import { readFileSync, writeFileSync, existsSync, appendFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const nodemailer = require("nodemailer");

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const SMTP_CONFIG = {
  host: process.env.SKYE_SMTP_HOST,
  port: parseInt(process.env.SKYE_SMTP_PORT || "465"),
  auth: {
    user: process.env.SKYE_SMTP_USER,
    pass: process.env.SKYE_SMTP_PASS,
  },
  secure: true,
};

const FROM = process.env.SKYE_EMAIL_FROM || "jairo@nomadixgear.com";
const TRACKING_FILE = join(ROOT, "outreach", "sent", "tracking.csv");

function loadTemplate(baseName, lang) {
  const templatesDir = join(ROOT, "outreach", "templates");
  const langFile = join(templatesDir, `${baseName}-${lang.toLowerCase()}.md`);
  if (existsSync(langFile)) return readFileSync(langFile, "utf8");
  const fallback = join(templatesDir, `${baseName}-en.md`);
  if (existsSync(fallback)) return readFileSync(fallback, "utf8");
  return null;
}

function selectTemplate(lead) {
  if (lead.amenity_gaps?.includes("no-glamping-tents")) {
    return "template-3-instagram-gap";
  }
  if (lead.intent_signals?.includes("expanding")) {
    return "template-1-tourist-shift";
  }
  return "template-2-occupancy-pressure";
}

function parseTemplate(template, lead) {
  return template
    .replace(/\{\{business_name\}\}/g, lead.business_name)
    .replace(/\{\{location\}\}/g, lead.location || "your area")
    .replace(/\{\{first_name\}\}/g, lead.business_name?.split(" ")[0] || "there");
}

function ensureTrackingFile() {
  if (!existsSync(TRACKING_FILE)) {
    const headers = "timestamp,lead_email,business_name,template,sequence_step,smtp_status,lang\n";
    writeFileSync(TRACKING_FILE, headers);
  }
}

function logSend(leadEmail, businessName, template, step, status, lang) {
  const row = `${new Date().toISOString()},${leadEmail},${businessName},${template},${step},${status},${lang}\n`;
  appendFileSync(TRACKING_FILE, row);
}

async function sendEmail(transporter, to, subject, html, dryRun) {
  if (dryRun) {
    console.log(`  [DRY RUN] Would send to: ${to}`);
    console.log(`  Subject: ${subject}`);
    return "dry-run";
  }
  try {
    const info = await transporter.sendMail({
      from: FROM,
      to,
      subject,
      html,
    });
    return info.messageId || "sent";
  } catch (err) {
    return `error: ${err.message}`;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const limitIdx = args.indexOf("--limit");
  const limit = limitIdx > -1 ? parseInt(args[limitIdx + 1]) : Infinity;

  // Load enriched leads
  const csvPath = join(ROOT, "sources", "exports", "enriched-leads.csv");
  if (!existsSync(csvPath)) {
    console.error("No enriched leads found. Run: node scripts/enrich-leads.mjs first");
    process.exit(1);
  }

  const csv = readFileSync(csvPath, "utf8");
  const rows = csv.trim().split("\n").slice(1); // skip header
  const leads = rows.map(row => {
    const cols = row.split(",");
    return {
      business_name: cols[0] || "",
      website_url: cols[1] || "",
      source: cols[2] || "",
      language: cols[3] || "EN",
      business_type: cols[4] || "",
      domain: cols[5] || "",
      email: cols[6] || "",
      rating: cols[8] || "",
      review_count: cols[9] || "",
      location: cols[10] || "",
      phone: cols[11] || "",
      intent_signals: (cols[12] || "").split(";").filter(Boolean),
      amenity_gaps: (cols[13] || "").split(";").filter(Boolean),
    };
  }).filter(l => l.email).slice(0, limit);

  console.log(`Enchantents Outreach — Send Sequence`);
  console.log(`Mode: ${dryRun ? "DRY RUN" : "LIVE"}`);
  console.log(`Leads with email: ${leads.length}\n`);

  if (leads.length === 0) {
    console.log("No leads with emails to contact. Enrichment needed.");
    process.exit(0);
  }

  // Create SMTP transporter
  const transporter = nodemailer.createTransport(SMTP_CONFIG);
  if (!dryRun) {
    try {
      await transporter.verify();
      console.log("SMTP connection: OK ✓\n");
    } catch (err) {
      console.error(`SMTP connection failed: ${err.message}`);
      process.exit(1);
    }
  }

  ensureTrackingFile();

  for (const lead of leads) {
    const lang = lead.language === "ES" ? "ES" : "EN";
    const baseName = selectTemplate(lead);
    const template = loadTemplate(baseName, lang);

    if (!template) {
      console.log(`  SKIP: ${lead.business_name} — no template for ${lang}`);
      logSend(lead.email, lead.business_name, "none", 1, "no-template", lang);
      continue;
    }

    const content = parseTemplate(template, lead);
    const lines = content.split("\n");
    const subject = lines.find(l => l.startsWith("Subject:"))?.replace("Subject:", "").trim() || "Glamping opportunity";
    const body = lines.filter(l => !l.startsWith("Subject:")).join("\n").trim();
    const html = body.replace(/\n/g, "<br>");

    console.log(`Sending to: ${lead.business_name} (${lead.email}) [${lang}]`);

    const result = await sendEmail(transporter, lead.email, subject, html, dryRun);
    logSend(lead.email, lead.business_name, `${baseName}-${lang.toLowerCase()}`, 1, result, lang);

    // Wait 5 minutes between sends to avoid spam flags
    if (!dryRun) await new Promise(r => setTimeout(r, 300_000));
  }

  console.log(`\nDone. Tracking: outreach/sent/tracking.csv`);
}

main().catch(console.error);
