#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opts = {};
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const key = args[i].substring(2);
    const val = args[i + 1];
    if (val && !val.startsWith('--')) { opts[key] = val; i++; }
  }
}

const { file, url, username, password, status, 'meta-description': metaDesc, 'update-id': updateId, 'seo-title': seoTitle, categories } = opts;

if (!url || !username || !password) {
  console.error('Usage: node publish-wordpress-draft.js --url <wp-url> --username <user> --password <app-password> [--file <path> | --update-id <id>] [--status draft|publish] [--meta-description <text>] [--seo-title <text>] [--categories <id,id>]');
  process.exit(1);
}

let title = '';
let body = '';
let yoastMeta = metaDesc || '';
let yoastTitle = seoTitle || '';
let categoryIds = categories ? categories.split(',').map(Number) : null;

if (file) {
  const raw = fs.readFileSync(file, 'utf8');
  title = path.basename(file, '.md');
  body = raw;

  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (fmMatch) {
    const fm = fmMatch[1];
    body = fmMatch[2];
    const titleMatch = fm.match(/^title:\s*["']?(.+?)["']?\s*$/m);
    if (titleMatch) title = titleMatch[1];
    const metaMatch = fm.match(/^meta[_ ]?description:\s*["']?(.+?)["']?\s*$/im);
    if (metaMatch && !yoastMeta) yoastMeta = metaMatch[1];
    const seoDescMatch = fm.match(/^description:\s*["']?(.+?)["']?\s*$/m);
    if (seoDescMatch && !yoastMeta) yoastMeta = seoDescMatch[1];
    const seoTitleMatch = fm.match(/^seo[_ ]?title:\s*["']?(.+?)["']?\s*$/im);
    if (seoTitleMatch && !yoastTitle) yoastTitle = seoTitleMatch[1];
  } else {
    const h1 = raw.match(/^#\s+(.+)$/m);
    if (h1) { title = h1[1]; body = raw.replace(/^#\s+.+\n/, ''); }
  }

  body = body.replace(/^Console output:\n?/m, '');

  // Extract SEO metadata from visible Meta Information section BEFORE stripping
  if (!yoastMeta) {
    const metaDescMatch = body.match(/\*\*Meta Description\*\*:\s*(.+)/i) || body.match(/meta description:\s*(.+)/i);
    if (metaDescMatch) yoastMeta = metaDescMatch[1].trim();
  }
  if (!yoastTitle) {
    const seoTitleMatch = body.match(/\*\*SEO Title\*\*:\s*(.+)/i) || body.match(/seo title:\s*(.+)/i);
    if (seoTitleMatch) yoastTitle = seoTitleMatch[1].trim();
  }

  // Strip visible Meta Information section
  body = body.replace(/^---\s*\n##\s*Meta Information[\s\S]*?(?=\n---\s*\n|\n##\s)/gm, '');
  body = body.replace(/^##\s*Meta Information[\s\S]*?(?=\n##\s)/gm, '');
}

// Strip visible Schema Markup sections (JSON-LD blocks shown as content)
body = body.replace(/^##\s*Schema Markup[\s\S]*?^```$/gm, '');
body = body.replace(/^```json\s*\n\{[\s\S]*?"@context":\s*"https:\/\/schema\.org"[\s\S]*?^```$/gm, '');

// Strip "Action Step" template sections
body = body.replace(/^##\s*Action Step.*\n(?:.*\n)*/gm, (match) => {
  const lines = match.split('\n');
  return lines.length > 4 ? '' : '';
});

// Renumber headings: "## 1. Title" → "## Title", "## 4.5. Title" → "## Title"
body = body.replace(/^##\s+\d+\.?\d*\.?\s+(.+)$/gm, '## $1');
body = body.replace(/^###\s+\d+\.?\d*\.?\s+(.+)$/gm, '### $1');

// Fold orphaned FAQ pairs back under the FAQ heading
// Find content after the FAQ section's closing --- that looks like Q&A
body = body.replace(/(## FAQ[\s\S]*?---)\s*\n\n(\*\*[^\*]+\?\*\*)/g, (match, faqSection, firstOrphan) => {
  return faqSection + '\n\n' + firstOrphan;
});

// Clean up multiple consecutive blank lines
body = body.replace(/\n{3,}/g, '\n\n');

// Clean up multiple consecutive --- separators
body = body.replace(/(^---\s*$\n){2,}/gm, '---\n');

// Auto-generate Yoast meta if still missing
if (!yoastMeta) {
  const text = body.replace(/<[^>]+>/g, '').replace(/[#*`\[\]()]/g, ' ').replace(/\s+/g, ' ').trim();
  const s = text.substring(0, 200);
  const p = s.lastIndexOf('.', 160);
  yoastMeta = (p > 80 ? s.substring(0, p + 1) : text.substring(0, 157) + '...').trim();
}

const postStatus = status || 'draft';

let htmlBody;
try {
  const { marked } = require('/Users/Shared/clawd/newsletter/node_modules/marked');
  htmlBody = marked.parse(body);
} catch (e) {
  console.error('FATAL: marked not available. Cannot convert markdown to HTML.');
  console.error('Install: npm install marked in /Users/Shared/clawd/newsletter/');
  process.exit(1);
}

// Visual rendering sanity checks
const checks = [];

// Check no visible meta/schema in HTML
if (/<h[12][^>]*>Meta Information/i.test(htmlBody)) checks.push('VISIBLE_META_SECTION');
if (/<h[12][^>]*>Schema Markup/i.test(htmlBody)) checks.push('VISIBLE_SCHEMA_SECTION');
if (/<h[12][^>]*>Action Step/i.test(htmlBody)) checks.push('VISIBLE_ACTION_STEP');
if (/<h[12][^>]*>\d+\.\s/i.test(htmlBody)) checks.push('NUMBERED_HEADINGS');

const noCodeHtml = htmlBody.replace(/<pre[\s\S]*?<\/pre>/gi, '').replace(/<code[\s\S]*?<\/code>/gi, '');
if (/^##\s/m.test(noCodeHtml)) checks.push('RAW_MD_HEADINGS');
if (/\*\*[^*]+\*\*/.test(noCodeHtml)) checks.push('RAW_MD_BOLD');
if (/\[[^\]]+\]\([^)]+\)/.test(noCodeHtml)) checks.push('RAW_MD_LINKS');

if (title.includes('\u2014') || title.includes('\u2013')) checks.push('EM_DASH_IN_TITLE');

if (yoastMeta.length > 160) checks.push(`META_DESC_TOO_LONG(${yoastMeta.length})`);
else if (yoastMeta.length < 120) checks.push(`META_DESC_TOO_SHORT(${yoastMeta.length})`);

if (checks.length > 0) {
  console.error(`\nQUALITY GATE FAILURES:`);
  for (const c of checks) console.error(`  FAIL: ${c}`);
  console.error(`\nFix these issues before publishing. Use --force to override.`);
  if (!opts.force) process.exit(1);
  console.error('(proceeding anyway due to --force)');
}

const postData = {
  title,
  content: htmlBody,
  status: postStatus,
  meta: {
    _yoast_wpseo_metadesc: yoastMeta,
  },
};

if (yoastTitle) {
  postData.meta._yoast_wpseo_title = yoastTitle;
}

if (categoryIds) {
  postData.categories = categoryIds;
}

const wpBase = url.replace(/\/+$/, '');
const auth = Buffer.from(`${username}:${password}`).toString('base64');

async function run() {
  const endpoint = updateId
    ? `${wpBase}/wp-json/wp/v2/posts/${updateId}`
    : `${wpBase}/wp-json/wp/v2/posts`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${auth}`,
    },
    body: JSON.stringify(postData),
  });
  const data = await res.json();

  if (data.id) {
    const action = updateId ? 'Updated' : 'Published';
    console.log(`${action} [${postStatus}]: "${data.title.rendered}"`);
    console.log(`URL: ${data.link}`);
    console.log(`Edit: ${wpBase}/wp-admin/post.php?post=${data.id}&action=edit`);
    console.log(`Yoast meta: "${yoastMeta}"`);
    if (categoryIds) console.log(`Categories: ${categoryIds.join(',')}`);
  } else {
    console.error('WP Error:', JSON.stringify(data, null, 2));
    process.exit(1);
  }
}

run().catch(err => {
  console.error('Request failed:', err.message);
  process.exit(1);
});
