#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from "fs";
import { join } from "path";

const NLM_SOURCES_DIR = join(import.meta.dirname, "..", "memory", "nlm-sources");
const PACKED_DIR = join(NLM_SOURCES_DIR, "packed");

const MAX_CHARS_PER_SOURCE = 45000;

function main() {
  const args = process.argv.slice(2);

  if (args.includes("--help")) {
    console.log(`Usage:
  pack-sources.mjs                    Pack all cleaned sources into weekly digests
  pack-sources.mjs --stdout           Output to stdout
  pack-sources.mjs --tag nomadix      Only pack sources matching a tag
  pack-sources.mjs --week 2026-04-26  Pack specific week (default: group by date prefix)`);
    process.exit(0);
  }

  if (!existsSync(NLM_SOURCES_DIR)) {
    console.error("No cleaned sources found in memory/nlm-sources/");
    process.exit(1);
  }

  const tagFilter = args.includes("--tag") ? args[args.indexOf("--tag") + 1] : null;
  const stdout = args.includes("--stdout");

  const files = readdirSync(NLM_SOURCES_DIR)
    .filter((f) => f.endsWith(".md") && !f.includes("packed-"))
    .sort();

  if (files.length === 0) {
    console.error("No .md files found in memory/nlm-sources/");
    process.exit(1);
  }

  const groups = {};

  for (const file of files) {
    const filePath = join(NLM_SOURCES_DIR, file);
    const content = readFileSync(filePath, "utf-8");

    if (tagFilter) {
      const tagLine = content.split("\n").find((l) => l.startsWith("tags:"));
      if (tagLine && !tagLine.includes(tagFilter)) continue;
    }

    const dateMatch = file.match(/^(\d{4}-\d{2}-\d{2})/);
    const weekKey = dateMatch ? getWeekKey(dateMatch[1]) : "unknown";

    if (!groups[weekKey]) groups[weekKey] = [];
    groups[weekKey].push({ file, content });
  }

  const packs = [];

  for (const [week, sessions] of Object.entries(groups)) {
    let currentPack = [];
    let currentSize = 0;
    let packIndex = 1;

    for (const session of sessions) {
      if (currentSize + session.content.length > MAX_CHARS_PER_SOURCE && currentPack.length > 0) {
        packs.push({
          week,
          index: packIndex,
          sessions: currentPack,
          size: currentSize,
        });
        packIndex++;
        currentPack = [];
        currentSize = 0;
      }
      currentPack.push(session);
      currentSize += session.content.length;
    }

    if (currentPack.length > 0) {
      packs.push({
        week,
        index: packIndex,
        sessions: currentPack,
        size: currentSize,
      });
    }
  }

  if (stdout) {
    for (const pack of packs) {
      process.stdout.write(buildPackContent(pack));
      process.stdout.write("\n---PACK BOUNDARY---\n");
    }
    return;
  }

  if (!existsSync(PACKED_DIR)) mkdirSync(PACKED_DIR, { recursive: true });

  console.log(`Packing ${files.length} sources into ${packs.length} packed sources...\n`);

  for (const pack of packs) {
    const title = `Weekly Digest: ${pack.week}${pack.index > 1 ? ` (part ${pack.index})` : ""}`;
    const filename = `packed-${pack.week}-${pack.index}.md`;
    const content = buildPackContent(pack);

    writeFileSync(join(PACKED_DIR, filename), content, "utf-8");

    console.log(`${filename}:`);
    console.log(`  Title: ${title}`);
    console.log(`  Sessions: ${pack.sessions.length}`);
    console.log(`  Size: ${pack.size.toLocaleString()} chars`);
    for (const s of pack.sessions) {
      const t = s.content.split("\n").find((l) => l.startsWith("title:"));
      console.log(`    - ${t ? t.replace('title: "', "").replace('"', "") : s.file}`);
    }
    console.log();
  }
}

function buildPackContent(pack) {
  const title = `Weekly Digest: ${pack.week}${pack.index > 1 ? ` (part ${pack.index})` : ""}`;

  const header = [
    "---",
    `title: "${title}"`,
    `date: ${pack.week}`,
    `tags: [consolidated]`,
    `source_type: packed_weekly_digest`,
    `session_count: ${pack.sessions.length}`,
    "---",
    "",
    `# ${title}`,
    "",
    `Consolidated from ${pack.sessions.length} cleaned Discord sessions.`,
    "",
    "---",
    "",
  ].join("\n");

  const bodies = pack.sessions
    .map((s) => {
      const frontmatterEnd = s.content.indexOf("---", 4);
      const body =
        frontmatterEnd > 0
          ? s.content.slice(frontmatterEnd + 3).trim()
          : s.content.trim();
      return body;
    })
    .join("\n\n---\n\n");

  return header + bodies + "\n";
}

function getWeekKey(dateStr) {
  const d = new Date(dateStr + "T00:00:00Z");
  const dayOfWeek = d.getUTCDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(d);
  monday.setUTCDate(monday.getUTCDate() + mondayOffset);
  return monday.toISOString().split("T")[0];
}

main();
