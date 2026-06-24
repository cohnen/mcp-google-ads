#!/usr/bin/env node

import { execSync } from 'child_process';
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

const TYPEFULLY = '/Users/clawdbot/clawd/.claude/skills/typefully/scripts/typefully.js';
const REPORT_DIR = '/Users/clawdbot/clawd/businesses/aiwithjai/analytics';
const TARGET_URL = 'ai.withjai.com/ai-employee/';

const args = process.argv.slice(2);
const daysBack = parseInt(args[0] || '7', 10);
const today = new Date();
const startDate = new Date(today);
startDate.setDate(startDate.getDate() - daysBack);
const fmt = d => d.toISOString().slice(0, 10);
const startStr = fmt(startDate);
const endStr = fmt(today);

if (!existsSync(REPORT_DIR)) mkdirSync(REPORT_DIR, { recursive: true });

console.log(`Fetching X post analytics: ${startStr} to ${endStr}...`);

let posts = [];
try {
  const raw = execSync(
    `${TYPEFULLY} analytics:posts:list --start-date ${startStr} --end-date ${endStr} --include-replies 2>&1`,
    { encoding: 'utf8', timeout: 30000 }
  );
  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (jsonMatch) posts = JSON.parse(jsonMatch[0]);
} catch (e) {
  console.log('Could not fetch analytics. Check Typefully API key.');
  console.log('Run: ' + TYPEFULLY + ' setup');
  process.exit(1);
}

if (posts.length === 0) {
  console.log('No posts found in date range.');
  process.exit(0);
}

const totalImpressions = posts.reduce((s, p) => s + (p.impressions || 0), 0);
const avgImpressions = totalImpressions / posts.length;
const totalLikes = posts.reduce((s, p) => s + (p.likes || 0), 0);
const totalLinkClicks = posts.reduce((s, p) => s + (p.link_clicks || 0), 0);
const totalProfileClicks = posts.reduce((s, p) => s + (p.profile_clicks || 0), 0);
const totalComments = posts.reduce((s, p) => s + (p.comments || 0), 0);
const totalShares = posts.reduce((s, p) => s + (p.shares || 0), 0);

const classified = posts.map(p => {
  const imp = p.impressions || 0;
  const likes = p.likes || 0;
  const clicks = (p.link_clicks || 0) + (p.profile_clicks || 0);
  const engRate = imp > 0 ? ((likes + (p.comments || 0) + (p.shares || 0)) / imp * 100) : 0;
  const clickRate = imp > 0 ? (clicks / imp * 100) : 0;

  let grade = 'MEH';
  if (imp > avgImpressions * 1.5 && engRate > 2) grade = 'WIN';
  else if (imp < avgImpressions * 0.5 || engRate < 0.5) grade = 'FLOP';

  return {
    text: (p.text || '').slice(0, 120).replace(/\n/g, ' '),
    impressions: imp,
    likes,
    comments: p.comments || 0,
    shares: p.shares || 0,
    linkClicks: p.link_clicks || 0,
    profileClicks: p.profile_clicks || 0,
    engRate: engRate.toFixed(2),
    clickRate: clickRate.toFixed(2),
    grade,
    url: p.url || '',
    createdAt: p.created_at || '',
  };
});

const wins = classified.filter(p => p.grade === 'WIN');
const flops = classified.filter(p => p.grade === 'FLOP');
const mehs = classified.filter(p => p.grade === 'MEH');

function analyzeGroup(group, label) {
  if (group.length === 0) return `No ${label}s found.`;
  const avgImp = group.reduce((s, p) => s + p.impressions, 0) / group.length;
  const avgEng = group.reduce((s, p) => s + parseFloat(p.engRate), 0) / group.length;
  const avgClick = group.reduce((s, p) => s + parseFloat(p.clickRate), 0) / group.length;
  return `Count: ${group.length} | Avg Impressions: ${Math.round(avgImp)} | Avg Eng Rate: ${avgEng.toFixed(2)}% | Avg Click Rate: ${avgClick.toFixed(2)}%`;
}

const topPosts = [...classified].sort((a, b) => b.impressions - a.impressions).slice(0, 5);

let report = `# X Post Performance Report
*Generated: ${today.toISOString()}*
*Period: ${startStr} to ${endStr}*

## Summary
- **Total posts:** ${posts.length}
- **Total impressions:** ${totalImpressions.toLocaleString()}
- **Total likes:** ${totalLikes}
- **Total link clicks:** ${totalLinkClicks}
- **Total profile clicks:** ${totalProfileClicks}
- **Avg impressions/post:** ${Math.round(avgImpressions)}
- **Avg engagement rate:** ${(totalLikes + totalComments + totalShares) / totalImpressions * 100 || 0}%

## Classification
| Grade | ${analyzeGroup(wins, 'WIN').replace(/\n/g, ' ')} |
|-------|---------------------------------------------------|
| **WIN** | ${wins.length} posts |
| **MEH** | ${mehs.length} posts |
| **FLOP** | ${flops.length} posts |

## What Worked (WINs)
${wins.length === 0 ? 'None yet.' : wins.map(p => `- "${p.text}..." | ${p.impressions} imp | ${p.engRate}% eng | ${p.linkClicks} link clicks`).join('\n')}

## What Flopped (FLOPs)
${flops.length === 0 ? 'None.' : flops.map(p => `- "${p.text}..." | ${p.impressions} imp | ${p.engRate}% eng | ${p.linkClicks} link clicks`).join('\n')}

## Why? (Pattern Analysis)
${wins.length > 0 ? '**WIN patterns:** ' + analyzeGroup(wins, 'WIN') : ''}
${flops.length > 0 ? '**FLOP patterns:** ' + analyzeGroup(flops, 'FLOP') : ''}

### Hook Analysis
${topPosts.map((p, i) => `${i + 1}. "${p.text.slice(0, 80)}..." → ${p.impressions} imp, ${p.engRate}% eng, ${p.clickRate}% clicks`).join('\n')}

### Key Takeaway
${wins.length > flops.length ? 'More wins than flops. Double down on WIN hook patterns.' : wins.length < flops.length ? 'More flops than wins. Rethink hook strategy.' : 'Mixed results. Need more data points.'}

## Top 5 Posts by Impressions
${topPosts.map((p, i) => `### ${i + 1}. [${p.grade}] ${p.impressions.toLocaleString()} impressions
"${p.text}"
Likes: ${p.likes} | Comments: ${p.comments} | Shares: ${p.shares} | Link Clicks: ${p.linkClicks} | Eng: ${p.engRate}% | Click: ${p.clickRate}%
${p.url ? `URL: ${p.url}` : ''}`).join('\n\n')}

---
*Next run: \`node scripts/x-post-analytics.mjs 7\`*
`;

writeFileSync(REPORT_FILE, report);
console.log(`\nReport saved: ${REPORT_FILE}`);
console.log(`\nQuick stats: ${posts.length} posts, ${totalImpressions.toLocaleString()} impressions, ${wins.length} WINs, ${flops.length} FLOPs`);
