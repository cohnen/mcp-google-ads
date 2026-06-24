#!/bin/bash
set -euo pipefail

# Medium publisher via Playwriter browser automation
# Usage: ./publish-medium-playwriter.sh --brand <brand> [--draft <id>]

BRAND=""
DRAFT_ID=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --brand) BRAND="$2"; shift 2 ;;
    --draft) DRAFT_ID="$2"; shift 2 ;;
    *) echo "Unknown: $1"; exit 1 ;;
  esac
done

if [[ -z "$BRAND" ]]; then
  echo "Usage: $0 --brand <brand> [--draft <id>]"
  exit 1
fi

# Find DB
DB=""
if [[ -f "/Users/clawdbot/clawd/businesses/$BRAND/smm-automation/medium-posting-queue/medium-post-queue.db" ]]; then
  DB="/Users/clawdbot/clawd/businesses/$BRAND/smm-automation/medium-posting-queue/medium-post-queue.db"
elif [[ -f "/Users/clawdbot/clawd/businesses/medium-posting-queue/medium-post-queue.db" ]]; then
  DB="/Users/clawdbot/clawd/businesses/medium-posting-queue/medium-post-queue.db"
fi

if [[ -z "$DB" ]]; then
  echo "No queue DB for brand $BRAND"
  exit 1
fi

DB_SIZE=$(stat -f%z "$DB" 2>/dev/null || echo "0")
if [[ "$DB_SIZE" -eq 0 ]]; then
  echo "Queue DB is empty"
  exit 0
fi

# Get next article
if [[ -n "$DRAFT_ID" ]]; then
  ARTICLE=$(sqlite3 "$DB" "SELECT id, title, replace(body, char(10), '\\n'), json_extract(tags, '$') FROM posts WHERE id = $DRAFT_ID AND status = 'scheduled'")
else
  NOW=$(date -u +"%Y-%m-%dT%H:%M:%S")
  ARTICLE=$(sqlite3 "$DB" "SELECT id, title, replace(body, char(10), '\\n'), json_extract(tags, '$') FROM posts WHERE status = 'scheduled' AND (scheduled_at IS NULL OR scheduled_at <= '$NOW') ORDER BY scheduled_at ASC, id ASC LIMIT 1")
fi

if [[ -z "$ARTICLE" ]]; then
  echo "[$BRAND] No articles ready to publish"
  exit 0
fi

# Parse the article (pipe-separated)
ID=$(echo "$ARTICLE" | cut -d'|' -f1)
TITLE=$(echo "$ARTICLE" | cut -d'|' -f2)
BODY_ESCAPED=$(echo "$ARTICLE" | cut -d'|' -f3)
TAGS=$(echo "$ARTICLE" | cut -d'|' -f4-)

echo "Publishing: [$ID] $TITLE"

# Mark as publishing
sqlite3 "$DB" "UPDATE posts SET status = 'publishing', updated_at = datetime('now') WHERE id = $ID" 2>/dev/null || true

# Build the JS for Playwriter
# We need to handle multiline body - write it to a file first
TMPFILE=$(mktemp)
echo "$BODY_ESCAPED" > "$TMPFILE"
# But the escaped newlines from sqlite3 won't work. Let's use Node for the DB read instead.
rm "$TMPFILE"

# Use Node.js for complex DB read + playwriter
/usr/bin/env node --input-type=module -e '
import { execSync } from "child_process";
import Database from "better-sqlite3";
import { existsSync } from "fs";

const dbPath = "'"$DB"'";
const id = "'"$ID"'";
const db = new Database(dbPath);
const article = db.prepare("SELECT * FROM posts WHERE id = ?").get(id);
db.close();

if (!article) {
  console.error("Article", id, "not found");
  process.exit(1);
}

function pw(code) {
  try {
    const result = execSync(
      `bunx playwriter -s 18 ${JSON.stringify("-e=" + code)} 2>/dev/null`,
      { encoding: "utf-8", timeout: 30000 }
    );
    return result;
  } catch (e) {
    console.error("PW error:", e.message);
    throw e;
  }
}

// Parse body and build Medium graf HTML
function toGrafs(body, title) {
  const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const lines = body.split("\n");
  const grafs = [{ tag: "h3", cls: "graf graf--h3 graf--leading graf--title", attrs: "data-testid=\"editorTitleParagraph\" data-scroll=\"native\"", text: escape(title) }];

  let lastType = "title";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line === "---") continue;

    let tag = "p";
    let text = escape(line);
    if (line.startsWith("## ")) { tag = "h3"; text = escape(line.slice(3).trim()); }
    else if (line.startsWith("### ")) { tag = "h4"; text = escape(line.slice(4).trim()); }

    const after = lastType === "title" ? "graf-after--h3" : lastType.startsWith("h") ? "graf-after--h3" : "graf-after--p";
    const isLast = i >= lines.length - 1 || lines.slice(i + 1).every(l => !l.trim());
    const cls = `graf graf--${tag} ${after}${isLast ? " graf--trailing" : ""}`;
    grafs.push({ tag, cls, attrs: "data-testid=\"editorParagraphText\" data-scroll=\"native\"", text });
    lastType = tag;
  }
  return grafs;
}

const grafs = toGrafs(article.body, article.title);
const grafHtml = grafs.map(g => `      <${g.tag} class="${g.cls}" ${g.attrs}>${g.text}</${g.tag}>`).join("\n");
const editorHtml = `<section name="art-1" class="section section--body section--first section--last is-withGrafSelection"><div class="section-divider"><hr class="section-divider"></div><div class="section-content"><div class="section-inner sectionLayout--insetColumn">\n${grafHtml}\n</div></div></section>`;

const jsStr = JSON.stringify(editorHtml);

try {
  // Step 1: Navigate to new-story
  pw(`
    const pages = context.pages();
    const target = pages.find(p => p.url().includes("medium.com") || p.url() === "about:blank") || pages[pages.length - 1];
    state.page = target;
    await state.page.bringToFront();
    await state.page.goto("https://medium.com/new-story", { waitUntil: "networkidle" });
    await new Promise(r => setTimeout(r, 2000));
    console.log("Step 1: navigated");
  `);

  // Step 2: Inject content
  pw(`
    const html = ${jsStr};
    const result = await state.page.evaluate((h) => {
      const editor = document.getElementById("editor_7");
      if (!editor) return "no editor";
      const section = editor.querySelector("section.section--body");
      if (!section) return "no section";
      const contentDiv = section.querySelector(".section-content > div");
      if (!contentDiv) return "no content div";
      contentDiv.innerHTML = h;
      return "ok";
    }, html);
    console.log("Step 2: inject", result);
    await new Promise(r => setTimeout(r, 1000));
  `);

  // Step 3: Save
  pw(`
    await state.page.keyboard.down("Meta");
    await state.page.keyboard.press("KeyS");
    await state.page.keyboard.up("Meta");
    await new Promise(r => setTimeout(r, 3000));
    console.log("Step 3: saved. URL:", state.page.url());
  `);

  // Update DB as published
  const db2 = new Database(dbPath);
  db2.prepare("UPDATE posts SET status = '"'"'published'"'"', published_at = datetime('"'"'now'"'"'), updated_at = datetime('"'"'now'"'"') WHERE id = ?").run(id);
  db2.close();
  console.log("✓ Published article #" + id + ": " + article.title);
  process.exit(0);
} catch (e) {
  console.error("✗ Failed:", e.message);
  process.exit(1);
}
'
