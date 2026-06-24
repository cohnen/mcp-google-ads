#!/usr/bin/env node
// send-touch2-batch.mjs — Send all Touch 2 follow-ups with 5-min delays
// Usage: node scripts/send-touch2-batch.mjs [--dry-run] [--delay 300]

import { readFileSync, writeFileSync, existsSync, appendFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const nodemailer = require("nodemailer");

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const DRY_RUN = process.argv.includes("--dry-run");
const DELAY_SECONDS = parseInt(process.argv.find((a, i) => process.argv[i - 1] === "--delay") || "300");

const SMTP_CONFIG = {
  host: process.env.SKYE_SMTP_HOST,
  port: parseInt(process.env.SKYE_SMTP_PORT || "465"),
  auth: {
    user: process.env.SKYE_SMTP_USER,
    pass: process.env.SKYE_SMTP_PASS,
  },
  secure: true,
};

const FROM = process.env.SKYE_EMAIL_FROM || "skye@enchantents.com";
const TRACKING_FILE = join(ROOT, "outreach", "sent", "tracking.csv");

const DRAFTS_DIR = join(ROOT, "outreach", "drafts");

const TOUCH2_FILES = [
  "enc-001-gathergrounds-touch2.md",
  "enc-002-undercanvas-touch2.md",
  "enc-003-collective-retreats-touch2.md",
  "enc-004-trailborn-touch2.md",
  "enc-005-autocamp-touch2.md",
  "enc-006-huttopia-touch2.md",
  "enc-007-postcard-cabins-touch2.md",
  "enc-008-our-habitas-touch2.md",
  "enc-009-dunton-hot-springs-touch2.md",
  "enc-010-sacred-sands-touch2.md",
  "enc-011-base-camp-terlingua-touch2.md",
  "enc-012-aaron-chan-loka-touch2.md",
  "enc-013-ashley-hipcamp-touch2.md",
  "enc-014-camilo-sei-touch2.md",
];

function parseDraft(content) {
  const toMatch = content.match(/\*\*To:\*\*\s*(.+)/);
  const subjectMatch = content.match(/\*\*Subject:\*\*\s*(.+)/);
  
  const bodyStart = content.indexOf("\n\n", content.indexOf("**Subject:**"));
  const approvalStart = content.indexOf("## Approval");
  const bodyRaw = content.substring(bodyStart, approvalStart > 0 ? approvalStart : undefined);
  
  const body = bodyRaw
    .replace(/^---\s*/gm, "")
    .replace(/^Jairo\s*$/gm, "")
    .replace(/^Enchantents\s*$/gm, "")
    .replace(/^enchantents\.com\s*$/gm, "")
    .replace(/^\+\d.*$/gm, "")
    .replace(/^WhatsApp:.*$/gm, "")
    .trim();

  const lines = body.split("\n").filter((l) => l.trim());
  
  const closingIdx = lines.findIndex((l) => /^Jairo\s*$/.test(l.trim()));
  let cleanLines;
  if (closingIdx >= 0) {
    cleanLines = lines.slice(0, closingIdx);
  } else {
    cleanLines = lines;
  }

  const emailBody = cleanLines.join("\n").trim();

  return {
    to: toMatch ? toMatch[1].trim() : null,
    subject: subjectMatch ? subjectMatch[1].replace(/^RE:\s*/, "").trim() : null,
    body: emailBody,
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ensureTrackingFile() {
  if (!existsSync(TRACKING_FILE)) {
    writeFileSync(TRACKING_FILE, "timestamp,enc_id,to_email,subject,touch,smtp_status\n");
  }
}

function logTracking(encId, to, subject, status) {
  const ts = new Date().toISOString();
  const line = `${ts},${encId},${to},"${subject}",touch2,${status}\n`;
  appendFileSync(TRACKING_FILE, line);
}

async function main() {
  if (!SMTP_CONFIG.host || !SMTP_CONFIG.auth.user) {
    console.error("ERROR: SMTP credentials not found. Set SKYE_SMTP_* env vars.");
    process.exit(1);
  }

  ensureTrackingFile();

  const transporter = DRY_RUN ? null : nodemailer.createTransport(SMTP_CONFIG);

  console.log(`=== Touch 2 Batch Sender ===`);
  console.log(`Mode: ${DRY_RUN ? "DRY RUN" : "LIVE"}`);
  console.log(`Delay: ${DELAY_SECONDS}s between sends`);
  console.log(`Emails: ${TOUCH2_FILES.length}`);
  console.log(`From: ${FROM}`);
  console.log("");

  for (let i = 0; i < TOUCH2_FILES.length; i++) {
    const filename = TOUCH2_FILES[i];
    const encId = filename.replace("-touch2.md", "");
    const filepath = join(DRAFTS_DIR, filename);

    if (!existsSync(filepath)) {
      console.log(`[${i + 1}/${TOUCH2_FILES.length}] SKIP ${encId}: file not found`);
      continue;
    }

    const content = readFileSync(filepath, "utf8");
    const draft = parseDraft(content);

    if (!draft.to || !draft.subject) {
      console.log(`[${i + 1}/${TOUCH2_FILES.length}] SKIP ${encId}: missing to/subject`);
      console.log(`  to: ${draft.to}, subject: ${draft.subject}`);
      continue;
    }

    const subjectPrefix = content.includes("**Subject:** RE:") ? "RE: " : "";
    const fullSubject = subjectPrefix + draft.subject;

    console.log(`[${i + 1}/${TOUCH2_FILES.length}] ${encId}`);
    console.log(`  To: ${draft.to}`);
    console.log(`  Subject: ${fullSubject}`);
    console.log(`  Body length: ${draft.body.length} chars`);

    if (DRY_RUN) {
      console.log(`  [DRY RUN] Would send`);
      logTracking(encId, draft.to, fullSubject, "dry_run");
    } else {
      try {
        const info = await transporter.sendMail({
          from: FROM,
          to: draft.to,
          subject: fullSubject,
          text: draft.body,
        });
        console.log(`  SENT: ${info.messageId}`);
        logTracking(encId, draft.to, fullSubject, "sent");
      } catch (err) {
        console.error(`  FAILED: ${err.message}`);
        logTracking(encId, draft.to, fullSubject, `error:${err.message}`);
      }
    }

    if (i < TOUCH2_FILES.length - 1) {
      const delayMs = DELAY_SECONDS * 1000;
      const nextAt = new Date(Date.now() + delayMs).toISOString();
      console.log(`  Waiting ${DELAY_SECONDS}s (next at ${nextAt})...`);
      console.log("");
      await sleep(delayMs);
    }
  }

  console.log("");
  console.log("=== Batch complete ===");
  console.log(`Tracking saved to: ${TRACKING_FILE}`);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
