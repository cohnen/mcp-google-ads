#!/usr/bin/env node
// sync-opens.mjs — Pull open tracking data from enchantents.com WordPress
// Usage: node sync-opens.mjs
// Reads: /wp-json/ench/v1/opens?key=SECRET
// Writes: open-tracking/opens-local.jsonl

import { readFileSync, appendFileSync, existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { config } from "dotenv";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
config({ path: "/Users/clawdbot/clawd/.env" });

const WP_URL = process.env.WORDPRESS_URL_ENCHANTENTS || "https://enchantents.com";
const WP_USER = process.env.WORDPRESS_USERNAME_ENCHANTENTS;
const WP_PASS = process.env.WORDPRESS_APPLICATION_PASSWORD_ENCHANTENTS;

if (!WP_USER || !WP_PASS) {
  console.error("Missing WORDPRESS_USERNAME_ENCHANTENTS or WORDPRESS_APPLICATION_PASSWORD_ENCHANTENTS");
  process.exit(1);
}

const since = process.argv.includes("--since")
  ? process.argv[process.argv.indexOf("--since") + 1]
  : new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 19).replace("T", " ");

const url = `${WP_URL}/wp-json/ench/v1/opens?since=${encodeURIComponent(since)}`;
const auth = Buffer.from(`${WP_USER}:${WP_PASS}`).toString("base64");

try {
  const res = await fetch(url, { headers: { Authorization: `Basic ${auth}` } });
  if (!res.ok) {
    console.error(`HTTP ${res.status}: ${await res.text()}`);
    process.exit(1);
  }
  const opens = await res.json();
  console.log(`Fetched ${opens.length} opens since ${since}`);

  const outDir = join(ROOT, "open-tracking");
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  const outFile = join(outDir, "opens-local.jsonl");
  for (const o of opens) {
    appendFileSync(outFile, JSON.stringify(o) + "\n");
  }
  console.log(`Appended to ${outFile}`);

  for (const o of opens) {
    console.log(`  ${o.token} @ ${o.opened_at} from ${o.ip?.slice(0, 20)}...`);
  }
} catch (e) {
  console.error("Failed:", e.message);
  process.exit(1);
}
