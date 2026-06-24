#!/usr/bin/env node

import { execSync } from "child_process";
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

const MEMORY_DIR = join(import.meta.dirname, "..", "memory");
const ATTENTION_FILE = join(MEMORY_DIR, "attention-needed.md");
const TMP_DIR = "/tmp/session-attention";
const GUILD_ID = "1109630805409529916";

const args = process.argv.slice(2);
const verbose = args.includes("--verbose");
const jsonOutput = args.includes("--json");

if (!existsSync(TMP_DIR)) mkdirSync(TMP_DIR, { recursive: true });

function discordLink(threadId) {
  return threadId ? `https://discord.com/channels/${GUILD_ID}/${threadId}` : null;
}

function getAllSessions() {
  const raw = execSync("kimaki session list --json 2>/dev/null", {
    encoding: "utf-8",
    timeout: 120000,
  });
  const lines = raw.split("\n");
  const jsonStart = lines.findIndex((l) => l.startsWith("["));
  if (jsonStart === -1) return [];
  let depth = 0;
  let jsonEnd = -1;
  for (let i = jsonStart; i < lines.length; i++) {
    for (const ch of lines[i]) {
      if (ch === "[") depth++;
      if (ch === "]") depth--;
      if (depth === 0) { jsonEnd = i; break; }
    }
    if (jsonEnd > -1) break;
  }
  return JSON.parse(lines.slice(jsonStart, jsonEnd + 1).join("\n"));
}

function readSession(sessionId) {
  const tmpFile = join(TMP_DIR, `${sessionId}.md`);
  try {
    if (!existsSync(tmpFile)) {
      execSync(`kimaki session read ${sessionId} > "${tmpFile}" 2>/dev/null`, {
        timeout: 30000,
        encoding: "utf-8",
      });
    }
    const content = readFileSync(tmpFile, "utf-8");
    return content;
  } catch {
    return null;
  }
}

function loadCache() {
  const cacheFile = join(TMP_DIR, "cache.json");
  if (existsSync(cacheFile)) {
    try { return JSON.parse(readFileSync(cacheFile, "utf-8")); } catch {}
  }
  return {};
}

function saveCache(cache) {
  const cacheFile = join(TMP_DIR, "cache.json");
  writeFileSync(cacheFile, JSON.stringify(cache));
}

function simpleHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  return h.toString(36);
}

function assessSession(content) {
  if (!content || content.length < 50) {
    return { status: "empty", needsAttention: false, reason: "empty or too short" };
  }

  const totalLen = content.length;
  const lastThird = content.slice(-Math.floor(totalLen / 3));
  const lastSection = content.slice(-2000);
  const totalLines = content.split("\n").length;

  const errorPatterns = [
    /error|failed|crash|timed?\s*out|panic|fatal/i,
    /ECONNREFUSED|ENOENT|permission denied|unexpected/i,
  ];
  const incompletePatterns = [
    /next\s+(step|thing|action|i['']ll|let me|we need)/i,
    /let me (try|check|run|do|fix|continue|look)/i,
    /i['']ll (now|then|also|go ahead|proceed|start)/i,
    /still (need to|have to|working on|pending)/i,
    /TODO|FIXME|HACK/i,
    /was (about to|going to|planning to)/i,
    /continue (with|from|on|this)/i,
    /remaining|left to do|still pending/i,
    /blocked|stuck/i,
  ];
  const completePatterns = [
    /done|completed|finished|resolved|shipped/i,
    /committed|pushed|merged|deployed|live now/i,
    /no (issues|errors|failures|changes)/i,
    /everything (looks|is|was) (good|fine|clean|working)/i,
    /report saved|priority board updated/i,
  ];

  let errScore = 0, incScore = 0, compScore = 0;
  for (const p of errorPatterns) if (lastSection.match(p)) errScore++;
  for (const p of incompletePatterns) { const m = lastThird.match(p); if (m) incScore++; }
  for (const p of completePatterns) { const m = lastSection.match(p); if (m) compScore++; }

  const hasToolCallEnd = /\<(tool_use|invoke|function_calls)\>/i.test(lastSection.slice(-1500));
  if (hasToolCallEnd && incScore > 0) incScore += 2;

  if (compScore >= 2 && incScore === 0 && errScore === 0)
    return { status: "complete", needsAttention: false, reason: "ended with completion signals", totalLines };

  if (errScore >= 2 && compScore === 0)
    return { status: "error", needsAttention: true, reason: "ended with errors", totalLines };

  if (incScore >= 3 && compScore === 0)
    return { status: "incomplete", needsAttention: true, reason: "truncated mid-work", totalLines };

  if (incScore >= 1 && errScore >= 1)
    return { status: "incomplete", needsAttention: true, reason: "cut off with errors", totalLines };

  if (incScore >= 2)
    return { status: "unclear", needsAttention: true, reason: "ended ambiguously", totalLines };

  return { status: "likely-complete", needsAttention: false, reason: "no concerning signals", totalLines };
}

function loadExisting() {
  if (!existsSync(ATTENTION_FILE)) return { resolved: {}, entries: [] };
  const content = readFileSync(ATTENTION_FILE, "utf-8");
  const resolved = {};
  const resolvedMatch = content.match(/## Resolved\s*([\s\S]*)$/);
  if (resolvedMatch) {
    for (const line of resolvedMatch[1].split("\n")) {
      const m = line.match(/`ses_([^`]+)`/);
      if (m) resolved[m[1]] = true;
    }
  }
  return { resolved, entries: [] };
}

const sessions = getAllSessions();
if (verbose) console.log(`Scanning ${sessions.length} sessions...\n`);

const existing = loadExisting();
const cache = loadCache();
const flagged = [];
const allResults = [];

const toRead = sessions.filter((s) => {
  const cached = cache[s.id];
  if (cached && cached.updated === s.updated) return false;
  return true;
});

if (verbose && toRead.length > 0) {
  console.log(`  Reading ${toRead.length} new/changed sessions (rest cached)...\n`);
}

for (const session of toRead) {
  const content = readSession(session.id);
  const assessment = assessSession(content);
  cache[session.id] = { updated: session.updated, status: assessment.status, needsAttention: assessment.needsAttention, reason: assessment.reason, totalLines: assessment.totalLines };
}

saveCache(cache);

for (const session of sessions) {
  const cached = cache[session.id];
  const assessment = cached
    ? { status: cached.status, needsAttention: cached.needsAttention, reason: cached.reason, totalLines: cached.totalLines }
    : { status: "unclear", needsAttention: true, reason: "not cached" };

  allResults.push({ session, assessment });

  const isResolved = existing.resolved[session.id.replace("ses_", "")];
  if (assessment.needsAttention && !isResolved) {
    flagged.push({ session, assessment });
  }

  if (verbose && (assessment.needsAttention || isResolved)) {
    const mark = assessment.needsAttention ? (isResolved ? "~~" : "⚠️") : "✅";
    console.log(`  [${mark}] ${assessment.status} — ${session.title}`);
  }
}

flagged.sort((a, b) => new Date(b.session.updated) - new Date(a.session.updated));

const today = new Date().toISOString().split("T")[0];
let output = `# Attention Needed\n*Accumulative session sweep. Updated ${today}*\n\n`;
output += `> Sessions that ended with errors, were truncated, or need follow-through.\n`;
output += `> Resolved items are moved to the bottom. New items appear at top.\n\n`;

if (flagged.length === 0) {
  output += `**No sessions need attention right now.** 🟢\n\n`;
} else {
  output += `## Active (${flagged.length})\n\n`;
  for (const f of flagged) {
    const link = discordLink(f.session.threadId);
    const tag = f.assessment.status === "error" ? "🔴 error" :
                f.assessment.status === "incomplete" ? "⚠️ incomplete" : "❓ unclear";
    output += `- **${f.session.title}** — ${tag}\n`;
    output += `  — ${f.assessment.reason}\n`;
    output += `  — ${new Date(f.session.updated).toISOString().split("T")[0]}`;
    if (link) output += ` — [thread](${link})`;
    output += `\n`;
  }
  output += `\n`;
}

const counts = { error: 0, incomplete: 0, unclear: 0, complete: 0, empty: 0, "likely-complete": 0 };
for (const r of allResults) counts[r.assessment.status] = (counts[r.assessment.status] || 0) + 1;

output += `## Sweep Stats (${today})\n\n`;
output += `- Scanned: ${sessions.length}\n`;
output += `- Needs attention: ${flagged.length}\n`;
output += `- Complete: ${counts.complete + (counts["likely-complete"] || 0)}\n`;
output += `- Errors: ${counts.error}\n`;
output += `- Incomplete: ${counts.incomplete}\n`;
output += `- Unclear: ${counts.unclear}\n\n`;

if (Object.keys(existing.resolved).length > 0) {
  output += `## Resolved\n\n`;
  for (const id of Object.keys(existing.resolved)) {
    const r = allResults.find((x) => x.session.id === `ses_${id}`);
    if (r) {
      output += `- ~~${r.session.title}~~ (\`ses_${id}\`) — resolved\n`;
    }
  }
  output += `\n`;
}

writeFileSync(ATTENTION_FILE, output);

if (jsonOutput) {
  console.log(JSON.stringify({
    scanned: sessions.length,
    flagged: flagged.length,
    items: flagged.map((f) => ({
      title: f.session.title,
      sessionId: f.session.id,
      status: f.assessment.status,
      reason: f.assessment.reason,
      date: f.session.updated,
      thread: discordLink(f.session.threadId),
    })),
  }));
} else {
  console.log(output.trim());
  console.log(`\nSaved: ${ATTENTION_FILE}`);
}
