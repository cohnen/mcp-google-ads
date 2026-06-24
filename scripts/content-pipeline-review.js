#!/usr/bin/env node
/**
 * Content Pipeline Review
 * Scans the actual content pipeline and surfaces what's stale and needs action.
 * Run: node scripts/content-pipeline-review.js
 */

const fs = require("fs");
const path = require("path");

const NOW = Date.now();
const DAY = 86400000;

function daysAgo(filepath) {
  try { return Math.floor((NOW - fs.statSync(filepath).mtimeMs) / DAY); }
  catch { return 999; }
}

function age(days) {
  if (days === 0) return "today";
  if (days === 1) return "1d ago";
  return `${days}d ago`;
}

const NEWSLETTER_ROOT = "/Users/Shared/clawd/newsletter/brands";
const SEO_REPORTS = "/Users/clawdbot/clawd/seo-reports";

const report = { sections: [], totalActions: 0 };

function section(title) {
  const s = { title, items: [] };
  report.sections.push(s);
  return s;
}

// ── 1. ai.withjai NLM Topic Packages ──────────────────────────────────────
{
  const s = section("ai.withjai — NLM Topics (ready to publish)");
  const researchDir = path.join(NEWSLETTER_ROOT, "ai.withjai/content/01-research");

  if (fs.existsSync(researchDir)) {
    const topics = fs.readdirSync(researchDir)
      .filter(d => d.startsWith("topic-") && fs.statSync(path.join(researchDir, d)).isDirectory())
      .map(d => {
        const dir = path.join(researchDir, d);
        const files = fs.readdirSync(dir);
        const hasX = files.includes("08-x-posts.md");
        const hasLinkedIn = files.includes("09-linkedin-article.md");
        const hasScript = files.includes("04-script.md");
        const newest = Math.min(...files.map(f => daysAgo(path.join(dir, f))));
        return { name: d.replace("topic-", ""), dir, hasX, hasLinkedIn, hasScript, daysOld: newest };
      })
      .filter(t => t.hasX || t.hasLinkedIn)
      .sort((a, b) => b.daysOld - a.daysOld);

    for (const t of topics) {
      const outputs = [];
      if (t.hasX) outputs.push("X thread");
      if (t.hasLinkedIn) outputs.push("LinkedIn article");
      if (t.hasScript) outputs.push("video script");
      s.items.push({
        priority: t.daysOld > 7 ? "🔴" : "🟡",
        text: `${t.name} — ${outputs.join(", ")} ready (${age(t.daysOld)})`,
        action: `PUBLISH: post X thread + LinkedIn article for "${t.name}"`,
        files: outputs.map(o => {
          if (o === "X thread") return path.join(t.dir, "08-x-posts.md");
          if (o === "LinkedIn article") return path.join(t.dir, "09-linkedin-article.md");
          return null;
        }).filter(Boolean)
      });
      report.totalActions++;
    }
    if (s.items.length === 0) s.items.push({ text: "✅ All topics published", action: null });
  }
}

// ── 2. ai.withjai Daily Digest — topics selected but no article ────────────
{
  const s = section("ai.withjai — Daily Digest (selected but no content produced)");
  const trendsDir = path.join(NEWSLETTER_ROOT, "ai.withjai/content/01-research/trends");

  if (fs.existsSync(trendsDir)) {
    const days = fs.readdirSync(trendsDir)
      .filter(d => d.match(/^\d{4}-\d{2}-\d{2}$/))
      .sort().reverse();

    let staleDays = 0;
    for (const d of days) {
      const dir = path.join(trendsDir, d);
      const files = fs.readdirSync(dir);
      const hasSelected = files.some(f => f.includes("selected-topic"));
      const hasArticle = files.some(f => f.includes("article") || f.includes("blog") || f.includes("draft"));
      if (hasSelected && !hasArticle) staleDays++;
    }

    if (staleDays > 0) {
      s.items.push({
        priority: staleDays > 7 ? "🔴" : "🟡",
        text: `${staleDays} days with selected topic but no article generated`,
        action: "RUN: google-trends pipeline on recent selected topics to generate articles",
        files: []
      });
      report.totalActions++;
    } else {
      s.items.push({ text: "✅ All selected topics have articles", action: null });
    }
  }
}

// ── 3. Enchantents — articles in production, not published ────────────────
{
  const s = section("Enchantents — Blog posts in production (not published)");
  const prodDir = path.join(NEWSLETTER_ROOT, "enchantents/content/03-production/blog-posts");
  const publishedDir = path.join(NEWSLETTER_ROOT, "enchantents/content/05-published");

  if (fs.existsSync(prodDir)) {
    const published = fs.existsSync(publishedDir)
      ? new Set(fs.readdirSync(publishedDir).map(f => f.replace(/\.(md|html)$/, "")))
      : new Set();

    const articles = fs.readdirSync(prodDir)
      .filter(f => f.endsWith(".md"))
      .map(f => ({
        name: f.replace(".md", ""),
        file: path.join(prodDir, f),
        daysOld: daysAgo(path.join(prodDir, f)),
        isPublished: published.has(f.replace(".md", ""))
      }))
      .filter(a => !a.isPublished)
      .sort((a, b) => b.daysOld - a.daysOld);

    for (const a of articles) {
      s.items.push({
        priority: a.daysOld > 3 ? "🔴" : "🟡",
        text: `${a.name} (${age(a.daysOld)}) — needs SEO review before publish`,
        action: `GATEKEEP: review "${a.name}" against SEO cluster strategy, then publish to enchantents.com`,
        files: [a.file]
      });
      report.totalActions++;
    }
    if (articles.length === 0) s.items.push({ text: "✅ All articles published", action: null });
  }
}

// ── 4. SEO Reports — article drafts not published ─────────────────────────
{
  const s = section("SEO Pipeline — article drafts (not published)");

  if (fs.existsSync(SEO_REPORTS)) {
    const drafts = fs.readdirSync(SEO_REPORTS)
      .filter(f => f.endsWith("-article-draft.md"))
      .map(f => ({
        name: f.replace("-article-draft.md", ""),
        file: path.join(SEO_REPORTS, f),
        daysOld: daysAgo(path.join(SEO_REPORTS, f))
      }))
      .sort((a, b) => b.daysOld - a.daysOld);

    for (const d of drafts) {
      s.items.push({
        priority: d.daysOld > 3 ? "🔴" : "🟡",
        text: `"${d.name}" article draft (${age(d.daysOld)})`,
        action: `PUBLISH: push "${d.name}" draft to WordPress as draft post`,
        files: [d.file]
      });
      report.totalActions++;
    }
    if (drafts.length === 0) s.items.push({ text: "✅ No unpublished article drafts", action: null });
  }
}

// ── Output ─────────────────────────────────────────────────────────────────
const date = new Date().toISOString().split("T")[0];
console.log(`\nCONTENT PIPELINE REVIEW — ${date}`);
console.log(`${report.totalActions} action${report.totalActions !== 1 ? "s" : ""} needed\n`);

for (const s of report.sections) {
  const actionCount = s.items.filter(i => i.action).length;
  console.log(`── ${s.title} (${actionCount} pending) ──`);
  for (const item of s.items) {
    if (item.action) {
      console.log(`  ${item.priority} ${item.text}`);
      console.log(`     → ${item.action}`);
      if (item.files && item.files.length) {
        item.files.forEach(f => console.log(`       ${f}`));
      }
    } else {
      console.log(`  ${item.text}`);
    }
  }
  console.log();
}

if (report.totalActions > 0) {
  console.log("── PRIORITY ORDER ──");
  const allActions = report.sections
    .flatMap(s => s.items.filter(i => i.action).map(i => ({ section: s.title, ...i })))
    .sort((a, b) => (a.priority === "🔴" ? -1 : 1));

  allActions.forEach((item, i) => {
    console.log(`  ${i + 1}. ${item.priority} ${item.action}`);
  });
  console.log();
}

process.exit(report.totalActions > 0 ? 1 : 0);
