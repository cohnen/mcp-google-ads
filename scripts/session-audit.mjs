#!/usr/bin/env node

import { execSync } from "child_process";
import { writeFileSync, readFileSync, existsSync, mkdirSync, readdirSync, statSync } from "fs";
import { join, basename } from "path";
import { createHash } from "crypto";

const MEMORY_DIR = join(import.meta.dirname, "..", "memory");
const WIKI_DIR = join(import.meta.dirname, "..", "wiki");
const MEMEX_WIKI_DIR = join(process.env.HOME, ".config", "opencode", "plugins", "memex", "wiki");
const PRIORITY_BOARD = join(MEMORY_DIR, "priority-board.md");
const AUDIT_DB = join(MEMORY_DIR, "session-audit-state.json");
const TMP_DIR = "/tmp/session-audit";

const GUILD_ID = "1109630805409529916";

const args = process.argv.slice(2);
const daysBack = parseInt(args.find((a) => a.startsWith("--days="))?.split("=")[1] || "90", 10);
const verbose = args.includes("--verbose");
const jsonOutput = args.includes("--json");
const skipCrons = !args.includes("--include-crons");
const forceRescan = args.includes("--rescan");

if (!existsSync(TMP_DIR)) mkdirSync(TMP_DIR, { recursive: true });

function discordThreadUrl(threadId) {
  return threadId ? `https://discord.com/channels/${GUILD_ID}/${threadId}` : null;
}

function contentHash(content) {
  return createHash("md5").update(content).digest("hex").slice(0, 12);
}

function loadAuditState() {
  if (!forceRescan && existsSync(AUDIT_DB)) {
    try {
      return JSON.parse(readFileSync(AUDIT_DB, "utf-8"));
    } catch {}
  }
  return { sessions: {}, lastScan: null };
}

function saveAuditState(state) {
  state.lastScan = new Date().toISOString();
  writeFileSync(AUDIT_DB, JSON.stringify(state, null, 2));
}

function getSessions() {
  try {
    const raw = execSync("kimaki session list --json 2>/dev/null", {
      encoding: "utf-8",
      timeout: 30000,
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
    const sessions = JSON.parse(lines.slice(jsonStart, jsonEnd + 1).join("\n"));

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysBack);
    return sessions.filter((s) => {
      const sessionDate = new Date(s.updated);
      if (sessionDate < cutoff) return false;
      if (skipCrons && s.startedBy === "scheduled-cron") return false;
      return true;
    }).map((s) => ({
      id: s.id,
      title: s.title,
      date: s.updated,
      isCron: s.startedBy === "scheduled-cron",
      threadId: s.threadId || null,
    }));
  } catch (e) {
    console.error("Failed to list sessions:", e.message);
    return [];
  }
}

function findWikiSummary(sessionId) {
  const normalizedId = sessionId.replace(/-/g, "").toLowerCase();
  const wikiDirs = [MEMEX_WIKI_DIR, WIKI_DIR];
  const subdirs = ["summaries", "business", "content", "concepts", "decisions", "entities", "system"];

  let perSessionMatch = null;
  let dailyRollupMatch = null;

  for (const baseDir of wikiDirs) {
    if (!existsSync(baseDir)) continue;

    for (const sub of subdirs) {
      const dir = join(baseDir, sub);
      if (!existsSync(dir)) continue;

      const files = readdirSync(dir).filter((f) => f.endsWith(".md"));
      for (const file of files) {
        const filenameBase = file.replace(/\.md$/, "").replace(/-/g, "").toLowerCase();
        const isPerSession = /^\d+ses/.test(filenameBase);
        const isDailyRollup = /^\d{8}/.test(filenameBase) && !isPerSession;

        if (isPerSession && normalizedId.includes(filenameBase.replace(/^\d+/, ""))) {
          const content = readFileSync(join(dir, file), "utf-8");
          perSessionMatch = { file: join(dir, file), content, hash: contentHash(content), isPerSession: true };
        }
      }
    }
  }

  return perSessionMatch || dailyRollupMatch || null;
}

function parseNextSteps(wikiContent) {
  const match = wikiContent.match(/## Next Steps\s*\n([\s\S]*?)(?=\n##|\n$|$)/);
  if (!match) return null;

  const steps = match[1]
    .split("\n")
    .map((l) => l.replace(/^\s*[-*]\s*/, "").trim())
    .filter((l) => l && !l.match(/^(none|session complete)$/i));

  return steps.length > 0 ? steps : [];
}

function parseSummary(wikiContent) {
  const summaryMatch = wikiContent.match(/## Summary\s*\n([\s\S]*?)(?=\n##)/);
  const factsMatch = wikiContent.match(/## Key Facts\s*\n([\s\S]*?)(?=\n##)/);
  const goalMatch = wikiContent.match(/## Goal\s*\n([\s\S]*?)(?=\n##)/);
  const contextMatch = wikiContent.match(/## Critical Context\s*\n([\s\S]*?)(?=\n##)/);

  const summaryLines = summaryMatch
    ? summaryMatch[1].split("\n").map((l) => l.replace(/^\s*[-*]\s*/, "").trim()).filter(Boolean)
    : [];
  const facts = factsMatch
    ? factsMatch[1].split("\n").map((l) => l.replace(/^\s*[-*]\s*/, "").trim()).filter(Boolean)
    : [];

  const goalLines = goalMatch
    ? goalMatch[1].split("\n").map((l) => l.replace(/^\s*[-*]\s*/, "").trim()).filter(Boolean)
    : [];
  const contextLines = contextMatch
    ? contextMatch[1].split("\n").map((l) => l.replace(/^\s*[-*]\s*/, "").trim()).filter(Boolean)
    : [];

  const summary = summaryLines.length > 0 ? summaryLines : [...goalLines, ...contextLines];

  return { summary: summary.slice(0, 5), facts: facts.slice(0, 5) };
}

function readSessionEnd(sessionId, lines = 80) {
  const tmpFile = join(TMP_DIR, `${sessionId}.md`);
  try {
    if (!existsSync(tmpFile)) {
      execSync(`kimaki session read ${sessionId} > "${tmpFile}" 2>/dev/null`, {
        timeout: 30000,
        encoding: "utf-8",
      });
    }
    const content = readFileSync(tmpFile, "utf-8");
    if (!content.trim()) return null;
    const allLines = content.split("\n");
    const endPortion = allLines.slice(-lines).join("\n");
    return { endPortion, totalLines: allLines.length, fullContent: content };
  } catch {
    return null;
  }
}

function extractFirstUserMessage(fullContent) {
  if (!fullContent) return null;
  const userBlocks = fullContent.split(/### 👤 User/);
  for (let i = 1; i < userBlocks.length; i++) {
    const block = userBlocks[i];
    const lines = block.split("\n").slice(1);
    const msg = lines
      .filter((l) => !l.match(/^\s*```|^\s*<system-reminder|^\s*\[current git|^\s*###|^\s*<details|^\s*<summary|^\s*<\/details|^\s*\*\*Started using|^$/))
      .map((l) => l.trim())
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (msg && msg.length > 5 && !msg.match(/^continue$/i)) return msg.slice(0, 200);
  }
  const asstBlocks = fullContent.split(/### 🤖 Assistant/);
  for (let i = 1; i < asstBlocks.length; i++) {
    const block = asstBlocks[i];
    const thinkMatch = block.match(/<summary>([\s\S]*?)<\/summary>/);
    if (thinkMatch) {
      const thought = thinkMatch[1].replace(/\s+/g, " ").trim();
      if (thought.length > 10) return thought.slice(0, 200);
    }
    const textLines = block.split("\n").slice(1)
      .filter((l) => !l.match(/^\s*[#`*<|]|^\s*$/))
      .map((l) => l.trim())
      .filter(Boolean);
    if (textLines.length > 0) {
      const first = textLines.join(" ").slice(0, 200);
      if (first.length > 10) return first;
    }
  }
  return null;
}

const TRUNCATION_SIGNALS = [
  /next\s+(step|thing|action|i['']ll|let me|we need)/i,
  /let me (try|check|run|do|fix|continue)/i,
  /i['']ll (now|then|also|go ahead|proceed)/i,
  /still (need to|have to|working on)/i,
  /blocked|stuck|timed?\s*out|failed/i,
  /TODO|FIXME|HACK/i,
  /didn['']t (finish|complete|get to)/i,
  /was (about to|going to|planning to)/i,
  /continue (with|from|on|this)/i,
  /remaining|left to do|still pending/i,
];

const COMPLETION_SIGNALS = [
  /done|complete|finished|✅|resolved|shipped/i,
  /committed|pushed|merged|deployed/i,
  /no (issues|errors|failures|changes)/i,
  /everything (looks|is|was) (good|fine|clean)/i,
];

function analyzeSession(session, endContent) {
  if (!endContent) return { status: "unreadable", truncatedSignals: [] };

  const { endPortion, totalLines } = endContent;
  const truncatedSignals = [];
  const completedSignals = [];

  for (const pattern of TRUNCATION_SIGNALS) {
    const matches = endPortion.match(pattern);
    if (matches) truncatedSignals.push(matches[0]);
  }

  for (const pattern of COMPLETION_SIGNALS) {
    const matches = endPortion.match(pattern);
    if (matches) completedSignals.push(matches[0]);
  }

  const hasToolCallNearEnd = /\<(tool_use|invoke|function_calls)\>/i.test(endPortion.slice(-2000));
  const hasErrorNearEnd = /error|failed|timeout|crash/i.test(endPortion.slice(-1000));

  let status;
  if (completedSignals.length > truncatedSignals.length * 2) {
    status = "likely-complete";
  } else if (truncatedSignals.length > 0 && hasToolCallNearEnd) {
    status = "truncated-mid-work";
  } else if (truncatedSignals.length > 2) {
    status = "likely-truncated";
  } else if (hasErrorNearEnd) {
    status = "ended-with-error";
  } else {
    status = "unclear";
  }

  return {
    status,
    truncatedSignals: truncatedSignals.slice(0, 5),
    completedSignals: completedSignals.slice(0, 3),
    totalLines,
    hasToolCallNearEnd,
  };
}

const RESOLUTION_SIGNALS = [
  /fixed|resolved|completed|done|shipped|deployed|merged/i,
  /updated (to|the|in|on)/i,
  /no longer|removed|replaced|deprecated/i,
  /adjusted|corrected|patched|refactored/i,
  /added .*(support|feature|config|handling)/i,
  /now (uses|runs|works|returns|builds)/i,
  /working (correctly|as expected|fine)/i,
];

function resolveEntityPage(entityName) {
  const safeName = entityName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const entityDirs = [join(MEMEX_WIKI_DIR, "entities"), join(WIKI_DIR, "entities")];

  for (const entitiesDir of entityDirs) {
    if (!existsSync(entitiesDir)) continue;

    const candidates = readdirSync(entitiesDir).filter((f) => f.endsWith(".md"));

    for (const file of candidates) {
      const fileBase = file.replace(".md", "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      if (fileBase === safeName || fileBase.includes(safeName) || safeName.includes(fileBase)) {
        const content = readFileSync(join(entitiesDir, file), "utf-8");
        const knowledgeMatch = content.match(/## Knowledge\s*\n([\s\S]*?)(?=\n##|$)/);
        if (!knowledgeMatch) continue;

        const knowledgeLines = knowledgeMatch[1]
          .split("\n")
          .map((l) => l.replace(/^\s*[-*]\s*/, "").trim())
          .filter(Boolean);

        const lastUpdated = content.match(/updated:\s*(\d{4}-\d{2}-\d{2})/);
        return {
          name: entityName,
          file,
          knowledge: knowledgeLines,
          lastUpdated: lastUpdated ? lastUpdated[1] : null,
        };
      }
    }
  }
  return null;
}

function checkResolutionInEntity(entityPage, nextStep) {
  if (!entityPage) return false;

  const stepLower = nextStep.toLowerCase();
  const stepKeywords = stepLower
    .split(/\s+/)
    .filter((w) => w.length > 3 && !["with", "that", "this", "from", "need", "needs", "should", "check", "review", "update"].includes(w));

  for (const line of entityPage.knowledge) {
    const lineLower = line.toLowerCase();
    const hasResolution = RESOLUTION_SIGNALS.some((p) => p.test(line));
    if (!hasResolution) continue;

    const keywordOverlap = stepKeywords.filter((kw) => lineLower.includes(kw));
    if (keywordOverlap.length >= 1) return true;
  }

  return false;
}

function auditFromWiki(session, wikiSummary, prevState) {
  const nextSteps = parseNextSteps(wikiSummary.content);
  const { summary, facts } = parseSummary(wikiSummary.content);

  let status;
  let priority;
  let resolvedSteps = [];

  if (nextSteps === null) {
    status = (facts && facts.length > 0) ? "wiki-has-intelligence" : "wiki-no-next-steps";
    priority = "low";
  } else if (nextSteps.length > 0) {
    const relatedMatch = wikiSummary.content.match(/## Related Pages\s*\n([\s\S]*?)(?=\n##)/);
    const entityNames = relatedMatch
      ? relatedMatch[1].split("\n")
          .map((l) => l.replace(/^\s*[-*]\s*/, "").trim())
          .filter(Boolean)
          .map((l) => l.replace(/\[\[([^|\]]+).*?\]\]/, "$1").replace(/`/g, ""))
      : [];

    if (entityNames.length > 0) {
      resolvedSteps = [];
      const unresolvedSteps = [];

      for (const step of nextSteps) {
        let isResolved = false;
        for (const name of entityNames) {
          const entityPage = resolveEntityPage(name);
          if (checkResolutionInEntity(entityPage, step)) {
            resolvedSteps.push({ step, resolvedBy: name });
            isResolved = true;
            break;
          }
        }
        if (!isResolved) unresolvedSteps.push(step);
      }

      if (unresolvedSteps.length === 0) {
        status = "wiki-resolved";
        priority = "none";
      } else {
        status = "has-pending-work";
        priority = "high";
      }
    } else {
      status = "has-pending-work";
      priority = "high";
    }
  } else {
    status = "wiki-complete";
    priority = "none";
  }

  return {
    status,
    priority,
    nextSteps: nextSteps || [],
    resolvedSteps,
    summary,
    facts,
    wikiHash: wikiSummary.hash,
    wikiChanged: prevState ? prevState.wikiHash !== wikiSummary.hash : true,
  };
}

function formatReport(results) {
  const pending = results.filter((r) => r.wikiAnalysis?.priority === "high");
  const resolved = results.filter((r) => r.wikiAnalysis?.status === "wiki-resolved");
  const truncated = results.filter(
    (r) => !r.wikiAnalysis && (r.rawAnalysis?.status === "truncated-mid-work" || r.rawAnalysis?.status === "likely-truncated")
  );
  const errored = results.filter((r) => !r.wikiAnalysis && r.rawAnalysis?.status === "ended-with-error");
  const complete = results.filter(
    (r) => r.wikiAnalysis?.priority === "none" || r.wikiAnalysis?.status === "wiki-resolved" || r.wikiAnalysis?.status === "wiki-complete" || r.wikiAnalysis?.status === "wiki-has-intelligence" || (!r.wikiAnalysis && r.rawAnalysis?.status === "likely-complete")
  );
  const unclear = results.filter(
    (r) => (!r.wikiAnalysis && (r.rawAnalysis?.status === "unclear" || r.rawAnalysis?.status === "unreadable")) ||
           r.wikiAnalysis?.status === "wiki-no-next-steps"
  );
  const skipped = results.filter((r) => r.skipped);

  let report = `# Session Audit Report\n`;
  report += `*Generated: ${new Date().toISOString()}*\n`;
  report += `*Scanned: ${results.length} sessions (last ${daysBack} days${skipCrons ? ", crons excluded" : ""})*\n`;
  report += `*Wiki-driven: ${results.filter((r) => r.wikiAnalysis).length}, Raw fallback: ${results.filter((r) => r.rawAnalysis).length}, Skipped (unchanged): ${skipped.length}*\n\n`;

  report += `## Summary\n`;
  report += `- **Pending work (wiki):** ${pending.length}\n`;
  report += `- **Resolved by later sessions:** ${resolved.length}\n`;
  report += `- **Truncated mid-work:** ${truncated.length}\n`;
  report += `- **Ended with errors:** ${errored.length}\n`;
  report += `- **Likely complete:** ${complete.length}\n`;
  report += `- **Unclear/unreadable:** ${unclear.length}\n`;
  report += `- **Skipped (unchanged):** ${skipped.length}\n\n`;

  if (pending.length > 0) {
    report += `## ⚠️ Pending Work (from wiki next_steps)\n`;
    for (const r of pending) {
      const link = discordThreadUrl(r.session.threadId);
      report += `\n### ${r.session.title}\n`;
      report += `- **Session:** \`${r.session.id}\`\n`;
      report += `- **Date:** ${r.session.date}\n`;
      if (r.wikiAnalysis.summary.length > 0) {
        report += `- **What it was about:** ${r.wikiAnalysis.summary[0]}\n`;
      }
      report += `- **Pending steps:**\n`;
      for (const step of r.wikiAnalysis.nextSteps) {
        report += `  - ${step}\n`;
      }
      report += `- **Wiki changed since last check:** ${r.wikiAnalysis.wikiChanged ? "YES" : "no"}\n`;
      if (link) report += `- **Thread:** ${link}\n`;
    }
    report += "\n";
  }

  if (resolved.length > 0) {
    report += `## ✅ Resolved by Later Sessions\n`;
    for (const r of resolved) {
      const link = discordThreadUrl(r.session.threadId);
      report += `\n### ${r.session.title}\n`;
      report += `- **Session:** \`${r.session.id}\`\n`;
      report += `- **Date:** ${r.session.date}\n`;
      if (r.wikiAnalysis.summary.length > 0) {
        report += `- **What it was about:** ${r.wikiAnalysis.summary[0]}\n`;
      }
      report += `- **Resolved steps:**\n`;
      for (const rs of r.wikiAnalysis.resolvedSteps) {
        report += `  - ~~${rs.step}~~ → resolved in ${rs.resolvedBy} entity page\n`;
      }
      if (link) report += `- **Thread:** ${link}\n`;
    }
    report += "\n";
  }

  if (truncated.length > 0) {
    report += `## ⚠️ Truncated / Incomplete Sessions\n`;
    for (const r of truncated) {
      const link = discordThreadUrl(r.session.threadId);
      report += `\n### ${r.session.title}\n`;
      report += `- **Session:** \`${r.session.id}\`\n`;
      report += `- **Date:** ${r.session.date}\n`;
      report += `- **Lines:** ${r.rawAnalysis.totalLines}\n`;
      if (r.rawAnalysis.truncatedSignals?.length > 0) {
        report += `- **Signals:** ${(r.rawAnalysis.truncatedSignals || []).map((s) => `"${s}"`).join(", ")}\n`;
      }
      if (r.wikiAnalysis?.summary.length > 0) {
        report += `- **What it was about:** ${r.wikiAnalysis.summary.join("; ")}\n`;
      }
      if (link) report += `- **Thread:** ${link}\n`;
    }
    report += "\n";
  }

  if (errored.length > 0) {
    report += `## 🔴 Sessions Ending in Errors\n`;
    for (const r of errored) {
      const link = discordThreadUrl(r.session.threadId);
      const about = (r.wikiAnalysis?.summary?.filter((s) => s && !s.startsWith("[["))?.[0] || r.rawAnalysis?.fallbackSummary || "").slice(0, 150);
      const aboutSuffix = about ? ` — ${about}` : "";
      report += `- **${r.session.title}**${aboutSuffix}`;
      if (link) report += ` — [Thread](${link})`;
      report += `\n`;
    }
    report += "\n";
  }

  if (complete.length > 0) {
    report += `## ✅ Likely Complete (${complete.length})\n`;
    for (const r of complete) {
      const link = discordThreadUrl(r.session.threadId);
      const about = (r.wikiAnalysis?.summary?.filter((s) => s && !s.startsWith("[["))?.[0] || r.rawAnalysis?.fallbackSummary || "").slice(0, 150);
      const aboutSuffix = about ? ` — ${about}` : "";
      report += `- **${r.session.title}**${aboutSuffix}`;
      if (link) report += ` — [Thread](${link})`;
      report += `\n`;
    }
    report += "\n";
  }

  if (unclear.length > 0) {
    report += `## ❓ Unclear Status (needs review)\n`;
    for (const r of unclear) {
      const link = discordThreadUrl(r.session.threadId);
      const about = (r.wikiAnalysis?.summary?.filter((s) => s && !s.startsWith("[["))?.[0] || r.rawAnalysis?.fallbackSummary || "").slice(0, 150);
      const aboutSuffix = about ? ` — ${about}` : "";
      report += `- **${r.session.title}**${aboutSuffix}`;
      if (link) report += ` — [Thread](${link})`;
      report += `\n`;
    }
    report += "\n";
  }

  return { report, pending, resolved, truncated, errored, complete, unclear };
}

function updatePriorityBoard(pending, resolved, truncated, errored, unclear) {
  const timestamp = new Date().toISOString().split("T")[0];
  let board = "";

  if (existsSync(PRIORITY_BOARD)) {
    board = readFileSync(PRIORITY_BOARD, "utf-8");
  } else {
    board = `# Priority Board\n*Auto-populated by session-audit. Updated ${timestamp}*\n\n`;
  }

  const sectionMarker = `## Session Orphans (auto-detected ${timestamp})`;
  const nextMarker = `## Session Orphans (auto-detected`;

  const existingIdx = board.indexOf(sectionMarker);
  if (existingIdx > -1) {
    const nextIdx = board.indexOf(nextMarker, existingIdx + 1);
    board = board.slice(0, existingIdx) + board.slice(nextIdx > -1 ? nextIdx : board.length);
  }

  let orphanSection = `${sectionMarker}\n\n`;
  const allOrphans = [...pending, ...truncated, ...errored, ...unclear];
  if (allOrphans.length === 0 && resolved.length === 0) {
    orphanSection += `No truncated/errored sessions found. 🟢\n\n`;
  } else {
    for (const r of allOrphans) {
      orphanSection += `- **${r.session.title}** (${r.session.date})\n`;
      const status = r.wikiAnalysis?.status || r.rawAnalysis?.status || "unknown";
      orphanSection += `  - Status: ${status}\n`;
      const wikiSummary = r.wikiAnalysis?.summary?.filter((s) => s && !s.startsWith("[[")).slice(0, 2);
      const rawFallback = r.rawAnalysis?.fallbackSummary;
      if (wikiSummary && wikiSummary.length > 0) {
        orphanSection += `  - About: ${wikiSummary.join("; ")}\n`;
      } else if (rawFallback) {
        orphanSection += `  - About: ${rawFallback}\n`;
      } else {
        orphanSection += `  - About: (no context available — dead session)\n`;
      }
      if (r.wikiAnalysis?.nextSteps?.length > 0) {
        orphanSection += `  - Pending: ${r.wikiAnalysis.nextSteps.slice(0, 3).join("; ")}\n`;
      }
      const signals = r.rawAnalysis?.truncatedSignals;
      if (signals && signals.length > 0) {
        orphanSection += `  - Signals: ${signals.slice(0, 3).join(", ")}\n`;
      }
      const link = discordThreadUrl(r.session.threadId);
      if (link) orphanSection += `  - Thread: ${link}\n`;
      orphanSection += `  - Recovered: [ ] / Resolved: [ ]\n\n`;
    }
    if (resolved.length > 0) {
      orphanSection += `### Resolved by later sessions\n`;
      for (const r of resolved) {
        orphanSection += `- **${r.session.title}** (${r.session.date})\n`;
        for (const rs of r.wikiAnalysis.resolvedSteps) {
          orphanSection += `  - ~~${rs.step}~~ → ${rs.resolvedBy}\n`;
        }
        orphanSection += `  - Recovered: [x] / Resolved: [x]\n\n`;
      }
    }
  }

  const insertPoint = board.indexOf("## ");
  if (insertPoint > -1) {
    board = board.slice(0, insertPoint) + orphanSection + board.slice(insertPoint);
  } else {
    board += orphanSection;
  }

  board = board.replace(
    /\*Auto-populated by session-audit\. Updated.*?\*/,
    `*Auto-populated by session-audit. Updated ${timestamp}*`
  );

  writeFileSync(PRIORITY_BOARD, board);
  return board;
}

const sessions = getSessions();
if (verbose) console.log(`Found ${sessions.length} sessions to audit\n`);

const auditState = loadAuditState();
const results = [];

for (const session of sessions) {
  const prevState = auditState.sessions[session.id];
  const wikiSummary = findWikiSummary(session.id);

  if (wikiSummary) {
    const wikiHash = wikiSummary.hash;
    const stateHash = prevState?.wikiHash;

    if (!forceRescan && stateHash && stateHash === wikiHash && prevState?.status === "wiki-complete") {
      results.push({ session, skipped: true, wikiAnalysis: { status: prevState.status, priority: "none", nextSteps: [], summary: [], facts: [], wikiHash, wikiChanged: false } });
      if (verbose) console.log(`  [skipped] ${session.title} (wiki unchanged, complete)`);
      continue;
    }

    const wikiAnalysis = auditFromWiki(session, wikiSummary, prevState);

    if (!forceRescan && stateHash === wikiHash && prevState?.finalStatus) {
      wikiAnalysis.wikiChanged = false;
    }

    auditState.sessions[session.id] = {
      wikiHash,
      lastChecked: new Date().toISOString(),
      status: wikiAnalysis.status,
      finalStatus: wikiAnalysis.priority === "none" ? "wiki-complete" : wikiAnalysis.status,
      nextSteps: wikiAnalysis.nextSteps,
    };

    results.push({ session, wikiAnalysis });
    if (verbose) {
      const link = discordThreadUrl(session.threadId);
      const linkStr = link ? ` — ${link}` : "";
      console.log(`  [wiki:${wikiAnalysis.status}] ${session.title}${wikiAnalysis.nextSteps.length > 0 ? ` — ${wikiAnalysis.nextSteps.length} pending` : ""}${linkStr}`);
    }
  } else {
    const endContent = readSessionEnd(session.id);
    const rawAnalysis = analyzeSession(session, endContent);

    const fallbackSummary = extractFirstUserMessage(endContent?.fullContent);
    if (fallbackSummary) {
      rawAnalysis.fallbackSummary = fallbackSummary;
    }

    auditState.sessions[session.id] = {
      lastChecked: new Date().toISOString(),
      status: rawAnalysis.status,
      finalStatus: rawAnalysis.status === "likely-complete" ? "complete" : rawAnalysis.status,
    };

    results.push({ session, rawAnalysis });
    if (verbose) {
      const link = discordThreadUrl(session.threadId);
      const linkStr = link ? ` — ${link}` : "";
      console.log(`  [raw:${rawAnalysis.status}] ${session.title}${linkStr}`);
    }
  }
}

saveAuditState(auditState);

const { report, pending, resolved, truncated, errored, complete, unclear } = formatReport(results);

const reportPath = join(MEMORY_DIR, `session-audit-${new Date().toISOString().split("T")[0]}.md`);
writeFileSync(reportPath, report);

updatePriorityBoard(pending, resolved, truncated, errored, unclear);

if (jsonOutput) {
  console.log(
    JSON.stringify({
      scanned: results.length,
      wikiDriven: results.filter((r) => r.wikiAnalysis && !r.skipped).length,
      rawFallback: results.filter((r) => r.rawAnalysis).length,
      skipped: results.filter((r) => r.skipped).length,
      pending: pending.length,
      resolved: resolved.length,
      truncated: truncated.length,
      errored: errored.length,
      complete: complete.length,
      unclear: unclear.length,
      orphans: [...pending, ...truncated, ...errored].map((r) => ({
        title: r.session.title,
        date: r.session.date,
        sessionId: r.session.id,
        status: r.wikiAnalysis?.status || r.rawAnalysis?.status,
        nextSteps: r.wikiAnalysis?.nextSteps || [],
        threadUrl: discordThreadUrl(r.session.threadId),
      })),
      resolvedItems: resolved.map((r) => ({
        title: r.session.title,
        date: r.session.date,
        sessionId: r.session.id,
        resolvedSteps: r.wikiAnalysis?.resolvedSteps || [],
      })),
      reportPath,
      boardPath: PRIORITY_BOARD,
      statePath: AUDIT_DB,
    })
  );
} else {
  console.log(report);
  console.log(`\n## Session Links`);
  for (const r of results.filter((r) => !r.skipped)) {
    const link = discordThreadUrl(r.session.threadId);
    if (link) {
      const status = r.wikiAnalysis?.status || r.rawAnalysis?.status || "unknown";
      console.log(`- [${r.session.title}](${link}) — ${status}`);
    }
  }
  console.log(`\nReport saved: ${reportPath}`);
  console.log(`Priority board updated: ${PRIORITY_BOARD}`);
  console.log(`Audit state saved: ${AUDIT_DB}`);
}
