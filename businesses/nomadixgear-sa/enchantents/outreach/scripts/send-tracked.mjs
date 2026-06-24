#!/usr/bin/env node
// send-tracked.mjs — Send email with tracking pixel + log to tracking.csv
// Usage: node send-tracked.mjs --to email@example.com --subject "Subject" --body-file ./draft.md --id ENC-005

import { readFileSync, appendFileSync, existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import { randomBytes } from "crypto";
import { config } from "dotenv";

const require = createRequire(import.meta.url);
const nodemailer = require("nodemailer");

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
config({ path: "/Users/clawdbot/clawd/.env" });

const args = process.argv.slice(2);
function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : null;
}

const to = getArg("to");
const subject = getArg("subject");
const bodyFile = getArg("body-file");
const id = getArg("id");
const cc = getArg("cc");
const inReplyTo = getArg("in-reply-to");
const dryRun = args.includes("--dry-run");

if (!to || !subject) {
  console.error("Usage: node send-tracked.mjs --to email --subject 'Subject' [--body-file file] [--id ENC-XXX] [--cc email] [--in-reply-to msgid] [--dry-run]");
  process.exit(1);
}

const PIXEL_URL = "https://enchantents.com/wp-json/ench/v1/track";
const token = `${id || "email"}-${Date.now()}-${randomBytes(4).toString("hex")}`;
const pixelHtml = `<img src="${PIXEL_URL}?t=${token}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;"/>`;

let bodyText = "";
if (bodyFile && existsSync(bodyFile)) {
  const raw = readFileSync(bodyFile, "utf8");
  const marker = raw.indexOf("---");
  bodyText = marker >= 0 ? raw.slice(marker + 3).trim() : raw.trim();
} else if (bodyFile) {
  console.error(`Body file not found: ${bodyFile}`);
  process.exit(1);
} else {
  console.error("Reading body from --body-file is required");
  process.exit(1);
}

const htmlBody = `<pre style="font-family:sans-serif;font-size:14px;line-height:1.6;white-space:pre-wrap;">${bodyText}</pre>\n${pixelHtml}`;

const transporter = nodemailer.createTransport({
  host: process.env.SKYE_SMTP_HOST || "mail.enchantents.com",
  port: parseInt(process.env.SKYE_SMTP_PORT || "465"),
  secure: true,
  auth: {
    user: process.env.SKYE_SMTP_USER || "skye@enchantents.com",
    pass: process.env.SKYE_SMTP_PASS,
  },
});

const mailOptions = {
  from: process.env.SKYE_EMAIL_FROM || "skye@enchantents.com",
  to,
  subject,
  text: bodyText,
  html: htmlBody,
};

if (cc) mailOptions.cc = cc;
if (inReplyTo) {
  mailOptions.inReplyTo = inReplyTo;
  mailOptions.references = inReplyTo;
}

if (dryRun) {
  console.log("DRY RUN — would send:");
  console.log(JSON.stringify(mailOptions, null, 2));
  console.log(`\nTracking token: ${token}`);
  console.log(`Pixel URL: ${PIXEL_URL}?t=${token}`);
  process.exit(0);
}

const info = await transporter.sendMail(mailOptions);
console.log(`SENT: ${info.messageId}`);
console.log(`Token: ${token}`);

const trackingFile = join(ROOT, "sent", "tracking.csv");
const row = [
  new Date().toISOString(),
  id || "unknown",
  to,
  `"${subject.replace(/"/g, '""')}"`,
  "jairo@enchantents.com",
  "sent",
  `pixel-token=${token}`,
  "outreach",
].join(",");
appendFileSync(trackingFile, row + "\n");
console.log("Logged to tracking.csv");

const opensLog = join(ROOT, "open-tracking", "opens.jsonl");
if (!existsSync(dirname(opensLog))) mkdirSync(dirname(opensLog), { recursive: true });
appendFileSync(opensLog, JSON.stringify({ token, id, to, subject, sentAt: new Date().toISOString() }) + "\n");
