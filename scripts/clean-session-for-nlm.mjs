#!/usr/bin/env node

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "fs";
import { join } from "path";

const NLM_SOURCES_DIR = join(import.meta.dirname, "..", "memory", "nlm-sources");

function stripDbLogs(lines) {
  return lines.filter(
    (line) =>
      !line.match(/^\s*│\s*\d{2}:\d{2}\s+(DB|CLI|OPENCODE)\s+/) &&
      !line.match(/^\s*(┌|╭|╰|│|└|├|─|╰)/) &&
      !line.match(/^\s*$/)
  );
}

function extractToolNames(content) {
  const tools = [];
  const re = /####\s+.?Tool(?:\s+Error)?:\s*(\w+)/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    tools.push(m[1]);
  }
  return [...new Set(tools)];
}

function cleanSession(raw) {
  let lines = raw.split("\n");

  lines = stripDbLogs(lines);
  let content = lines.join("\n");

  const toolsUsed = extractToolNames(content);

  const titleMatch = content.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : "Untitled Session";

  const dateMatch = content.match(/(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}/);
  const date = dateMatch ? dateMatch[1] : new Date().toISOString().split("T")[0];

  content = content.replace(/^\[current git branch is \w+\]\s*\n?/m, "");
  content = content.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "");
  content = content.replace(/<discord-user[^>]*\/>/g, "");
  content = content.replace(/<details>\s*<summary>.{1,20}Thinking<\/summary>[\s\S]*?<\/details>/g, "");
  content = content.replace(/\*\*Started using [^*]+\*\*\s*/g, "");

  content = stripToolBlocks(content);

  content = content.replace(/\*Completed in \d+\.\d+s\*/g, "");

  content = content
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n");

  content = content.replace(/\n{4,}/g, "\n\n");
  content = content.trim();

  const tags = inferTags(title, content);
  const attention = assessAttention(title, content);

  const frontmatter = [
    "---",
    `title: "${title.replace(/"/g, '\\"')}"`,
    `date: ${date}`,
    `tools: [${toolsUsed.join(", ")}]`,
    `tags: [${tags.join(", ")}]`,
    `attention: ${attention.needsAttention ? attention.status : "none"}`,
    `source_type: discord_session`,
    "---",
    "",
  ].join("\n");

  const cleaned = frontmatter + content + "\n";
  return { cleaned, title, date, tools: toolsUsed, tags, attention, originalSize: raw.length };
}

function stripToolBlocks(content) {
  const lines = content.split("\n");
  const result = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.match(/^####\s+(?:\p{Extended_Pictographic}\uFE0F?\s*)?(Tool|Tool Error):/u)) {
      const toolNameMatch = line.match(/:\s*(\w+)/);
      const toolName = toolNameMatch ? toolNameMatch[1] : "unknown";
      let inputSummary = "";
      let inCodeBlock = false;
      let codeBlockContent = [];
      let foundInput = false;
      let inOutput = false;
      let outputCodeBlock = [];
      i++;

      while (i < lines.length) {
        const cur = lines[i];

        if (cur.match(/^####\s+/) || cur.match(/^###\s+[👤🤖]/)) {
          break;
        }

        if (cur.match(/^\*\*Input:\*\*/)) {
          foundInput = true;
          i++;
          continue;
        }

        if (cur.match(/^\*\*Output:\*\*/)) {
          inOutput = true;
          foundInput = false;
          i++;
          continue;
        }

        if (cur.startsWith("```")) {
          if (inCodeBlock) {
            inCodeBlock = false;
            if (!inOutput && codeBlockContent.length > 0) {
              inputSummary = codeBlockContent
                .join(" ")
                .replace(/\s+/g, " ")
                .trim()
                .slice(0, 120);
            }
            codeBlockContent = [];
          } else {
            inCodeBlock = true;
          }
          i++;
          continue;
        }

        if (inCodeBlock) {
          codeBlockContent.push(cur);
          i++;
          continue;
        }

        if (cur.match(/^\.\.\.\d+ bytes truncated/)) {
          i++;
          continue;
        }

        if (cur.match(/Use the (Task|Grep|Read) tool to have/)) {
          i++;
          continue;
        }

        if (cur.match(/The tool call succeeded but the output was truncated/)) {
          i++;
          continue;
        }

        i++;
      }

      if (toolName && ["read", "glob", "grep"].includes(toolName.toLowerCase()) && inputSummary) {
        result.push(`[${toolName}: ${inputSummary}]`);
      } else if (toolName && toolName.toLowerCase() === "bash" && inputSummary) {
        const cmdMatch = inputSummary.match(/command:\s*(.+?)(?:\s*description:|$)/i);
        const cmd = cmdMatch ? cmdMatch[1].trim() : inputSummary;
        result.push(`[Ran: ${cmd}]`);
      } else {
        result.push(`[${toolName}]`);
      }
      result.push("");
      continue;
    }

    result.push(line);
    i++;
  }

  return result.join("\n");
}

function inferTags(title, content) {
  const tags = [];
  const lower = (title + " " + content).toLowerCase();

  const tagMap = {
    nomadix: ["nomadix", "glamping", "tent", "supplier", "po ", "purchase order", "qatar", "atlas"],
    aiwithjai: ["aiwithjai", "newsletter", "blog post", "content strategy", "seo"],
    natureshares: ["natureshares", "farm", "teyoapa", "permaculture"],
    thegptshop: ["thegptshop", "gpt shop", "agent starter kit", "prompts bundle"],
    madamgroovy: ["madamgroovy"],
    config: ["multi-agent-config", "binding", "kimaki", "archie"],
    memory: ["memory.md", "dream cycle", "embedding", "nlm", "notebooklm"],
    security: ["promptfoo", "injection", "red-team"],
    research: ["deep research", "market analysis", "competitor"],
  };

  for (const [tag, keywords] of Object.entries(tagMap)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      tags.push(tag);
    }
  }

  if (tags.length === 0) tags.push("general");
  return tags;
}

function assessAttention(title, content) {
  const lastThird = content.slice(-Math.floor(content.length / 3));
  const lastSection = content.slice(-2000);

  const errorSignals = [
    /error|failed|crash|timed?\s*out|panic|fatal/i,
    /unexpected|unhandled|ECONNREFUSED|ENOENT|permission denied/i,
  ];

  const incompleteSignals = [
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

  const completeSignals = [
    /done|completed|finished|✅|resolved|shipped/i,
    /committed|pushed|merged|deployed|live/i,
    /no (issues|errors|failures|changes)/i,
    /everything (looks|is|was) (good|fine|clean|working)/i,
    /summary:|report saved|priority board updated/i,
  ];

  let errorScore = 0;
  let incompleteScore = 0;
  let completeScore = 0;

  for (const p of errorSignals) {
    if (lastSection.match(p)) errorScore++;
  }
  for (const p of incompleteSignals) {
    const matches = lastThird.match(p);
    if (matches) incompleteScore++;
  }
  for (const p of completeSignals) {
    const matches = lastSection.match(p);
    if (matches) completeScore++;
  }

  if (completeScore >= 2 && incompleteScore === 0 && errorScore === 0) {
    return { needsAttention: false, status: "complete", reason: "ended with completion signals" };
  }

  if (errorScore >= 2 && completeScore === 0) {
    return { needsAttention: true, status: "error", reason: "ended with errors" };
  }

  if (incompleteScore >= 3 && completeScore === 0) {
    return { needsAttention: true, status: "incomplete", reason: "truncated mid-work" };
  }

  if (incompleteScore >= 1 && errorScore >= 1) {
    return { needsAttention: true, status: "incomplete", reason: "cut off with errors" };
  }

  if (incompleteScore >= 2) {
    return { needsAttention: true, status: "unclear", reason: "ended ambiguously" };
  }

  return { needsAttention: false, status: "likely-complete", reason: "no concerning signals" };
}

const ELATION_SIGNALS = [
  /\b(amazing|awesome|incredible|brilliant|perfect|exactly)\b/i,
  /\blove(s|d)?\b.*\b(this|that|it|how|the)\b/i,
  /\bfuck\s*yes\b/i,
  /\bhell\s*(yes|yeah)\b/i,
  /\b(nailed|killed|crushed|smashed|destroyed)\s*it\b/i,
  /\bgame\s*changer\b/i,
  /\bcan'?t\s*wait\b/i,
  /\bbest\s+(thing|idea|part|approach|decision|ever)\b/i,
  /\bso\s+(good|clean|beautiful|perfect|sick|dope|fire|tight|sick)\b/i,
  /\b(excited|hyped|pumped|stoked|thrilled|ecstatic|delighted)\b/i,
  /\bthis\s+is\s+(the\s+)?(one|it|real|everything)\b/i,
  /\bfinally[!!.]*$/im,
  /\bno\s+(way|shit)\b/i,
  /\bshut\s+up\s+and\s+take\b/i,
  /\bgonna\s+be\s+(huge|massive|big)\b/i,
  /\bwe\s+(have\s+to|need\s+to|must|gotta|should)\s+(do|ship|launch|build|try)\s+this\b/i,
];

const FRUSTRATION_SIGNALS = [
  /\bfuck(ing|er)?\b/i,
  /\bpiece\s+of\s+shit\b/i,
  /\bbullshit\b/i,
  /\bdamn(it)?\b/i,
  /\bwtf\b/i,
  /\bare\s+you\s+(serious|kidding|joking)\b/i,
  /\b(broken|useless|garbage|ridiculous|wrong)\b/i,
  /\bunacceptable\b/i,
  /\bagain\??\s*$/im,
  /\bstill\s+(not|doesn'?t|isn'?t|won'?t)\b/i,
  /\b(i\s+give\s+up|over\s+it|done\s+with\s+this)\b/i,
];

function extractEmotionalPhrases(content) {
  const userLines = [];
  for (const line of content.split("\n")) {
    if (line.match(/^###?\s+[👤]/) || line.match(/^>\s+/)) {
      const text = line.replace(/^###?\s+[👤]\s*/, "").replace(/^>\s+/, "").trim();
      if (text.length > 5) userLines.push(text);
    }
  }

  const phrases = { elation: [], frustration: [] };

  for (const line of userLines) {
    for (const signal of ELATION_SIGNALS) {
      if (signal.test(line)) {
        const cleaned = line
          .replace(/[*_~`#>|]/g, "")
          .replace(/\s+/g, " ")
          .trim()
          .toLowerCase()
          .slice(0, 80);
        if (cleaned.length > 5 && !phrases.elation.includes(cleaned)) {
          phrases.elation.push(cleaned);
        }
        break;
      }
    }
    for (const signal of FRUSTRATION_SIGNALS) {
      if (signal.test(line)) {
        const cleaned = line
          .replace(/[*_~`#>|]/g, "")
          .replace(/\s+/g, " ")
          .trim()
          .toLowerCase()
          .slice(0, 80);
        if (cleaned.length > 5 && !phrases.frustration.includes(cleaned)) {
          phrases.frustration.push(cleaned);
        }
        break;
      }
    }
  }

  return phrases;
}

function processFile(filePath, opts = {}) {
  const raw = readFileSync(filePath, "utf-8");
  const result = cleanSession(raw);

  if (opts.stdout) {
    process.stdout.write(result.cleaned);
    return result;
  }

  if (!existsSync(NLM_SOURCES_DIR)) {
    mkdirSync(NLM_SOURCES_DIR, { recursive: true });
  }

  const slug = result.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

  const filename = `${result.date}_${slug}.md`;
  const outputPath = join(NLM_SOURCES_DIR, filename);

  writeFileSync(outputPath, result.cleaned, "utf-8");

  const reduction = Math.round((1 - result.cleaned.length / raw.length) * 100);
  const emotionalPhrases = extractEmotionalPhrases(result.cleaned);
  const hasEmotional = emotionalPhrases.elation.length > 0 || emotionalPhrases.frustration.length > 0;

  console.log(`Cleaned: ${filename}`);
  console.log(`  Title: ${result.title}`);
  console.log(`  Tags: ${result.tags.join(", ")}`);
  console.log(`  ${raw.length} → ${result.cleaned.length} chars (${reduction}% reduction)`);
  if (hasEmotional) {
    console.log(`  Emotional phrases: ${emotionalPhrases.elation.length} elation, ${emotionalPhrases.frustration.length} frustration`);
  }

  if (hasEmotional) {
    const phrasesFile = join(NLM_SOURCES_DIR, `_emotional-phrases.json`);
    let existing = { elation: [], frustration: [] };
    try {
      if (existsSync(phrasesFile)) {
        existing = JSON.parse(readFileSync(phrasesFile, "utf-8"));
      }
    } catch {}
    for (const p of emotionalPhrases.elation) {
      if (!existing.elation.includes(p)) existing.elation.push(p);
    }
    for (const p of emotionalPhrases.frustration) {
      if (!existing.frustration.includes(p)) existing.frustration.push(p);
    }
    writeFileSync(phrasesFile, JSON.stringify(existing, null, 2), "utf-8");
  }

  return { ...result, emotionalPhrases };
}

function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("--help")) {
    console.log(`Usage:
  clean-session-for-nlm.mjs <session.md>           Clean one session file
  clean-session-for-nlm.mjs <session.md> --stdout   Output to stdout
  clean-session-for-nlm.mjs --stdin                 Read from stdin
  clean-session-for-nlm.mjs --dir <path>            Clean all .md files in directory`);
    process.exit(args.includes("--help") ? 0 : 1);
  }

  const stdout = args.includes("--stdout");

  if (args.includes("--dir")) {
    const dirIdx = args.indexOf("--dir");
    const dir = args[dirIdx + 1];
    if (!dir) {
      console.error("Error: --dir requires a path");
      process.exit(1);
    }
    const files = readdirSync(dir).filter((f) => f.endsWith(".md"));
    console.log(`Processing ${files.length} sessions from ${dir}...\n`);
    for (const f of files) {
      try {
        processFile(join(dir, f), { stdout: false });
      } catch (e) {
        console.error(`  Error processing ${f}: ${e.message}`);
      }
    }
    return;
  }

  if (args.includes("--stdin")) {
    const raw = readFileSync(0, "utf-8");
    const result = cleanSession(raw);
    if (stdout) {
      process.stdout.write(result.cleaned);
    } else {
      const slug = result.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60);
      const filename = `${result.date}_${slug}.md`;
      const outputPath = join(NLM_SOURCES_DIR, filename);
      if (!existsSync(NLM_SOURCES_DIR)) mkdirSync(NLM_SOURCES_DIR, { recursive: true });
      writeFileSync(outputPath, result.cleaned, "utf-8");
      console.log(`Saved: ${outputPath}`);
    }
    return;
  }

  const filePath = args.find((a) => !a.startsWith("--"));
  if (!filePath) {
    console.error("Error: provide a file path, --stdin, or --dir");
    process.exit(1);
  }

  processFile(filePath, { stdout });
}

main();
