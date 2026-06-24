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

if (!opts.report || !opts.published || !opts.output) {
  console.error('Usage: build-email.js --report <file> --published <json> --output <file>');
  process.exit(1);
}

const reportContent = fs.readFileSync(opts.report, 'utf8');
const published = JSON.parse(fs.readFileSync(opts.published, 'utf8'));

const dateMatch = reportContent.match(/\d{4}-\d{2}-\d{2}/);
const reportDate = dateMatch ? dateMatch[0] : new Date().toISOString().split('T')[0];

const findings = [];
let inFindings = false;
for (const line of reportContent.split('\n')) {
  const m = line.match(/^###\s+(\d+)\.\s+(.+)$/);
  if (m) {
    inFindings = true;
    findings.push({ num: parseInt(m[1]), title: m[2].trim() });
  }
  if (inFindings && line.startsWith('## ') && !line.startsWith('### ')) break;
}

const findingDetails = [];
let currentFinding = null;
for (const line of reportContent.split('\n')) {
  const m = line.match(/^###\s+(\d+)\.\s+(.+)$/);
  if (m) {
    if (currentFinding) findingDetails.push(currentFinding);
    currentFinding = { num: parseInt(m[1]), title: m[2].trim(), what: '', why: '' };
    continue;
  }
  if (currentFinding) {
    const whatMatch = line.match(/^\s*-\s+\*\*What:\*\*\s*(.+)$/);
    if (whatMatch) currentFinding.what = whatMatch[1];
    const whyMatch = line.match(/^\s*-\s+\*\*Why it matters:\*\*\s*(.+)$/);
    if (whyMatch) currentFinding.why = whyMatch[1];
  }
}
if (currentFinding) findingDetails.push(currentFinding);

const publishedMap = {};
for (const p of published) {
  publishedMap[p.title.toLowerCase().replace(/[^a-z0-9]/g, '')] = p;
}

let articlesHtml = '';
let findingIdx = 0;
for (const finding of findingDetails) {
  findingIdx++;
  const key = finding.title.toLowerCase().replace(/[^a-z0-9]/g, '');
  const pub = publishedMap[key] || published[findingIdx - 1];

  const hasArticle = pub && pub.url;
  const displayTitle = hasArticle ? pub.title : finding.title;
  const what = finding.what || 'See the full research report for details.';
  const why = finding.why || '';

  if (hasArticle) {
    articlesHtml += `
<div style="margin:0 0 24px;padding:24px;background:#1a1a30;border-radius:10px;border-left:4px solid #6c63ff;">
<h2 style="margin:0 0 10px;font-size:19px;color:#ffffff;font-weight:700;line-height:1.3;">${displayTitle}</h2>
<p style="margin:0 0 6px;color:#b0b0cc;font-size:14px;line-height:1.6;">${what}</p>
${why ? `<p style="margin:0 0 16px;color:#8888aa;font-size:13px;line-height:1.5;">${why}</p>` : ''}
<a href="${pub.url}" style="display:inline-block;padding:10px 20px;background:#6c63ff;color:#ffffff;text-decoration:none;border-radius:6px;font-size:14px;font-weight:700;">Read the breakdown &rarr;</a>
</div>`;
  } else {
    articlesHtml += `
<div style="margin:0 0 18px;padding:18px 20px;background:#15152a;border-radius:8px;border:1px solid #252545;">
<h3 style="margin:0 0 6px;font-size:16px;color:#d0d0e8;font-weight:600;line-height:1.3;">${displayTitle}</h3>
<p style="margin:0 0 4px;color:#8888aa;font-size:13px;line-height:1.5;">${what}</p>
<p style="margin:0;color:#5a5a7a;font-size:12px;">Full breakdown coming soon.</p>
</div>`;
  }

  if (findingIdx >= 10) break;
}

const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#0a0a1a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a1a;padding:20px 0;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#111128;border-radius:12px;overflow:hidden;border:1px solid #1e1e3f;">
<tr><td style="background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);padding:40px 40px 30px;">
<h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:800;letter-spacing:-0.5px;">What I found this week</h1>
<p style="margin:12px 0 0;color:#6c6c9e;font-size:14px;text-transform:uppercase;letter-spacing:1px;">Kaizen Research &middot; ${reportDate}</p>
</td></tr>
<tr><td style="padding:30px 40px;">
<p style="margin:0 0 28px;color:#b0b0cc;font-size:16px;line-height:1.6;">
Weekly research from AI agent infrastructure, automation tooling, and the personal assistant landscape. Each finding links to a full breakdown on <a href="https://ai.withjai.com" style="color:#6c63ff;font-weight:600;">ai.withjai.com</a>.
</p>
${articlesHtml}
</td></tr>
<tr><td style="padding:20px 40px;background:#0e0e20;border-top:1px solid #1e1e3f;">
<p style="margin:0;color:#5a5a7a;font-size:12px;line-height:1.6;">
Kaizen Research by <a href="https://ai.withjai.com" style="color:#6c63ff;">AI WithJai</a><br>
Research-driven breakdowns on AI agents, automation, and infrastructure.<br>
<a href="https://x.com/aiwithjai" style="color:#6c63ff;">@aiwithjai</a>
</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

fs.writeFileSync(opts.output, html);
console.log(`Email HTML written to ${opts.output} (${published.length} articles linked)`);
