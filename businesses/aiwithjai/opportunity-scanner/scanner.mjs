#!/usr/bin/env bun

import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import { execSync } from "child_process";

const CONFIG_PATH = join(import.meta.dir, "config.json");
const config = JSON.parse(readFileSync(CONFIG_PATH, "utf8"));

const BRAIN = readFileSync(config.brain_file, "utf8");

const today = new Date().toISOString().split("T")[0];
const DIGEST_DIR = config.output_dir;
if (!existsSync(DIGEST_DIR)) mkdirSync(DIGEST_DIR, { recursive: true });

const DIGEST_PATH = join(DIGEST_DIR, `${today}.md`);

async function fetchJSON(url, headers = {}) {
  const res = await fetch(url, {
    headers: { "User-Agent": "AIwithJai-Scanner/1.0", ...headers },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${url}`);
  return res.json();
}

function firecrawlSearch(query, limit) {
  try {
    const escaped = query.replace(/"/g, '\\"');
    const out = execSync(
      `npx firecrawl search "${escaped}" --limit ${limit} 2>/dev/null`,
      { encoding: "utf8", timeout: 60000, maxBuffer: 10 * 1024 * 1024 }
    );
    const results = [];
    let current = null;
    for (const line of out.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith("URL: ")) {
        if (current) results.push(current);
        current = { url: trimmed.slice(5), title: "", body: "" };
      } else if (current && !current.title) {
        current.title = trimmed;
      } else if (current) {
        current.body += (current.body ? " " : "") + trimmed;
      }
    }
    if (current) results.push(current);
  return results.slice(0, limit).map((r) => ({
    subreddit: r.url.includes("reddit.com/r/")
      ? r.url.split("/r/")[1]?.split("/")[0] || "unknown"
      : undefined,
    title: r.title,
    body: (r.body || "").slice(0, 500),
    score: 0,
    comments: 0,
    url: r.url,
  }));
  } catch (e) {
    console.error(`Firecrawl search failed: ${e.message}`);
    return [];
  }
}

function playwriterRedditSearch(query, limit) {
  try {
    const searchUrl = `https://www.reddit.com/search/?q=${encodeURIComponent(query)}&sort=relevance&t=week`;
    const js = `
      const page = await context.newPage();
      await page.goto('${searchUrl.replace(/'/g, "\\'")}', { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(3000);
      const results = await page.evaluate(() => {
        const posts = [];
        document.querySelectorAll('[slot="full-post-link"]').forEach((el, i) => {
          if (i >= ${limit}) return;
          const href = el.getAttribute('href') || '';
          const title = el.textContent?.trim() || '';
          if (href && title) posts.push({ url: 'https://www.reddit.com' + href, title, body: '' });
        });
        if (posts.length === 0) {
          document.querySelectorAll('a[href*="/comments/"]').forEach((el, i) => {
            if (i >= ${limit}) return;
            const href = el.getAttribute('href') || '';
            const title = el.textContent?.trim() || '';
            if (href && title) posts.push({ url: href.startsWith('http') ? href : 'https://www.reddit.com' + href, title, body: '' });
          });
        }
        return posts;
      });
      console.log(JSON.stringify(results));
      await page.close();
    `;
    const out = execSync(`npx playwriter -e '${js.replace(/'/g, "'\\''")}' --timeout 25000 2>/dev/null`, {
      encoding: "utf8",
      timeout: 35000,
      maxBuffer: 10 * 1024 * 1024,
    });
    const jsonMatch = out.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    const items = JSON.parse(jsonMatch[0]);
    return items.slice(0, limit).map((r) => ({
      subreddit: r.url.includes("/r/") ? r.url.split("/r/")[1]?.split("/")[0] || "unknown" : undefined,
      title: r.title,
      body: (r.body || "").slice(0, 500),
      score: 0,
      comments: 0,
      url: r.url,
    }));
  } catch (e) {
    console.error(`Playwriter Reddit search failed: ${e.message}`);
    return [];
  }
}

async function fetchRedditViaSearch(queries, perQuery) {
  const allPosts = [];
  const seen = new Set();
  let usePlaywriter = false;
  for (const q of queries) {
    console.log(`  Reddit: "${q}"`);
    let posts;
    if (usePlaywriter) {
      posts = playwriterRedditSearch(q, perQuery);
    } else {
      posts = firecrawlSearch(`site:reddit.com ${q}`, perQuery);
      if (posts.length === 0 && allPosts.length === 0) {
        console.log("  Firecrawl returned 0 — switching to Playwriter fallback");
        usePlaywriter = true;
        posts = playwriterRedditSearch(q, perQuery);
      }
    }
    for (const p of posts) {
      p.source = "reddit";
      if (!seen.has(p.url)) {
        seen.add(p.url);
        allPosts.push(p);
      }
    }
  }
  return allPosts;
}

async function fetchXViaSearch(queries, perQuery) {
  const allPosts = [];
  const seen = new Set();
  for (const q of queries) {
    console.log(`  X: "${q}"`);
    const posts = firecrawlSearch(`site:x.com ${q}`, perQuery);
    for (const p of posts) {
      p.source = "x";
      if (!seen.has(p.url)) {
        seen.add(p.url);
        allPosts.push(p);
      }
    }
  }
  return allPosts;
}

async function fetchHN(count) {
  try {
    const ids = await fetchJSON(
      "https://hacker-news.firebaseio.com/v0/topstories.json"
    );
    const top = ids.slice(0, count);
    const items = await Promise.all(
      top.map((id) =>
        fetchJSON(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).catch(
          () => null
        )
      )
    );
    return items
      .filter(Boolean)
      .filter((i) => i.type === "story" && i.title)
      .map((i) => ({
        source: "hn",
        title: i.title,
        body: "",
        score: i.score || 0,
        comments: i.descendants || 0,
        url: i.url || `https://news.ycombinator.com/item?id=${i.id}`,
      }));
  } catch (e) {
    console.error(`HN failed: ${e.message}`);
    return [];
  }
}

function isComplaintOrOpportunity(post) {
  const painSignals = [
    /\bfrustrat/i, /\bannoy/i, /\bhate\b/i, /\bstruggle/i,
    /\bproblem\b/i, /\bcan'?t find/i, /\bdoesn'?t exist/i,
    /\blooking for\b/i, /\bhow do (?:you|i|we)/i, /\bspent hours/i,
    /\bmanual(?:ly)?\b/i, /\bautomat/i, /\boutsource/i, /\bhire\b/i,
    /\bpay(?:ing|s)?\s+(?:someone|people)/i, /\bbuild\b/i,
    /\bidea\b/i, /\bopportunity/i, /\bstartup\b/i, /\bgap\b/i,
    /\bneed\b/i, /\b(?:ai|llm|gpt|claude|agent)\b/i,
    /\bcamping/i, /\bglamping/i, /\bsmall\s*bus/i,
    /\blaw\s*firm/i, /\breal\s*estat/i, /\bwish\b/i,
  ];
  const text = `${post.title} ${post.body || ""}`;
  return painSignals.some((r) => r.test(text));
}

function truncatePosts(posts, max) {
  const scored = posts.map((p) => ({
    ...p,
    relevance: (p.score || 0) + (p.comments || 0) * 2,
  }));
  scored.sort((a, b) => b.relevance - a.relevance);
  return scored.slice(0, max);
}

function formatPostsForModel(posts) {
  return posts
    .map((p, i) => {
      const src = p.source === "reddit" ? `r/${p.subreddit}` : p.source === "x" ? "X" : "HN";
      const body = p.body ? `\n  ${p.body.slice(0, 150)}` : "";
      return `[${i + 1}] [${src}] ${p.title}${body}\n  ${p.url}`;
    })
    .join("\n\n");
}

async function runOllama(prompt) {
  const start = Date.now();
  const res = await fetch(`${config.ollama_url}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.model,
      prompt,
      stream: false,
      options: { temperature: 0.4, num_predict: 4096 },
    }),
    signal: AbortSignal.timeout(config.request_timeout_ms),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Ollama ${res.status}: ${err}`);
  }
  const data = await res.json();
  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`Ollama completed in ${elapsed}s (${data.eval_count || "?"} tokens)`);
  return data.response;
}

const REDDIT_QUERIES = [
  "AI agent small business frustration need help",
  "automate business process struggling manual",
  "looking for AI employee setup service",
  "hiring AI developer expensive alternative",
  "AI agent law firm real estate automation",
  "camping gear business South Africa opportunity",
  "AI automation consultant affordable small business",
  "wish there was a tool that could automate",
  "small business AI pain points 2026",
  "side hustle AI agent build opportunity",
];

const X_QUERIES = [
  "wish there was an AI tool that",
  "need an AI agent to automate",
  "frustrated with manual process AI",
  "looking for AI consultant small business",
  "hiring AI developer too expensive",
  "AI automation opportunity 2026",
  "someone should build an AI that",
];

async function main() {
  console.log(`=== Opportunity Scanner — ${today} ===\n`);

  console.log("Fetching Reddit via Firecrawl...");
  const redditPosts = await fetchRedditViaSearch(REDDIT_QUERIES, 5);
  console.log(`  Got ${redditPosts.length} Reddit posts`);

  console.log("Fetching X/Twitter via Firecrawl...");
  const xPosts = await fetchXViaSearch(X_QUERIES, 5);
  console.log(`  Got ${xPosts.length} X posts`);

  console.log("Fetching Hacker News...");
  const hnPosts = await fetchHN(config.hn_top_count);
  console.log(`  Got ${hnPosts.length} HN stories`);

  const allPosts = [...redditPosts, ...xPosts, ...hnPosts];
  const filtered = allPosts.filter(isComplaintOrOpportunity);
  console.log(`  ${filtered.length} passed pain-signal filter`);

  if (filtered.length === 0) {
    console.log("No posts matched. Using all posts for analysis.");
  }
  const toAnalyze = filtered.length > 0 ? filtered : allPosts;
  const truncated = truncatePosts(toAnalyze, config.max_posts_to_model);
  console.log(`  Sending top ${truncated.length} to ${config.model}`);

  const postsText = formatPostsForModel(truncated);

  const brainSummary = BRAIN.split("\n")
    .filter((l) => !l.startsWith("#") && l.trim())
    .join("\n")
    .slice(0, 1500);

  const prompt = `You are a business opportunity analyst. Given a business owner's profile and today's internet posts, identify the TOP ${config.top_opportunities} business opportunities.

## BUSINESS OWNER PROFILE:
${brainSummary}

## TODAY'S POSTS (Reddit + X/Twitter + Hacker News):
${postsText}

## YOUR TASK:
For each opportunity, provide EXACTLY this format:

### Opportunity N: [Clear Title]
**Problem:** What specific problem are people experiencing? Use their words.
**Who has it:** Which type of business/person?
**Why this person:** Why is the profile owner uniquely positioned to solve this?
**First move:** What should they do THIS WEEK to pursue this?
**Effort:** quick win / medium / big build
**Revenue potential:** low / medium / high / very high
**Source:** [URL of the most relevant post]

BE SPECIFIC. No generic advice. Reference actual posts. Focus on problems the profile owner can solve with their EXACT skills and tools. Prioritize by: revenue potential x speed to execute x fit with profile.`;

  console.log("\nRunning through Gemma 4...");
  let analysis;
  try {
    analysis = await runOllama(prompt);
  } catch (e) {
    console.error(`Model failed: ${e.message}`);
    const fallback = `# Scanner Error — ${today}\n\nModel failed: ${e.message}\n\n## Raw Posts (${truncated.length})\n${postsText}`;
    writeFileSync(DIGEST_PATH, fallback);
    console.log(`Error digest written to ${DIGEST_PATH}`);
    process.exit(1);
  }

  const digest = `# Daily Opportunity Digest — ${today}

> Scanned ${allPosts.length} posts (${REDDIT_QUERIES.length} Reddit + ${X_QUERIES.length} X searches + Hacker News)
> ${filtered.length} matched pain signals, top ${truncated.length} analyzed
> Model: ${config.model} via Ollama (local, free)

---

${analysis}

---

*Next scan: tomorrow at 08:00 UTC*
*Scanner: /businesses/aiwithjai/opportunity-scanner/*
`;

  writeFileSync(DIGEST_PATH, digest);
  console.log(`\nDigest written to ${DIGEST_PATH}`);

  if (config.opportunities_log) {
    console.log("Extracting structured opportunities via Gemma 4...");
    const extractPrompt = `Extract the business opportunities from this analysis as a JSON array. Each element must have: title, problem, who, effort, revenue, source. Values should be short (under 60 chars). Only include the JSON array, nothing else.

ANALYSIS:
${analysis}`;

    let opportunities = [];
    try {
      const extractRaw = await runOllama(extractPrompt);
      const jsonMatch = extractRaw.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        opportunities = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error(`Extraction model call failed: ${e.message}`);
    }

    if (opportunities.length > 0) {
      const logLines = opportunities.map((o) => {
        const title = (o.title || "").slice(0, 80);
        const problem = (o.problem || "").slice(0, 80);
        const who = (o.who || "").slice(0, 40);
        const effort = (o.effort || "").slice(0, 15);
        const revenue = (o.revenue || "").slice(0, 15);
        const source = (o.source || "Scanner").slice(0, 80);
        return `| ${today} | | ${title} | ${problem} | ${who} | ${effort} | ${revenue} | ${source} |`;
      });
      const logEntry = `\n${logLines.join("\n")}`;
      if (!existsSync(config.opportunities_log)) {
        const header = `# Opportunity Log\n\nCumulative tracker of all surfaced opportunities. Each entry appended daily by the scanner.\n\n| Date | # | Opportunity | Problem | Who | Effort | Revenue | Source |\n|------|---|------------|---------|-----|--------|---------|--------|\n`;
        writeFileSync(config.opportunities_log, header);
      }
      appendFileSync(config.opportunities_log, logEntry);
      console.log(`Appended ${logLines.length} opportunities to log`);
    } else {
      console.log("No structured opportunities extracted");
    }
  }

  console.log(`\n=== SUMMARY ===`);
  console.log(`Posts scanned: ${allPosts.length}`);
  console.log(`Pain signals: ${filtered.length}`);
  console.log(`Analyzed: ${truncated.length}`);
  console.log(`Model: ${config.model}`);
}

main().catch((e) => {
  console.error(`Fatal: ${e.message}`);
  process.exit(1);
});
