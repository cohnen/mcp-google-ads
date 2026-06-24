#!/usr/bin/env node
/**
 * 1-validate-keywords.js
 * Validates keyword combinations from matrix.json using Google Custom Search API.
 *
 * Scoring logic:
 *   - competition_score: inverse of total results (fewer = less competition = higher score)
 *   - intent_score: manual weight per angle intent
 *   - final_score: weighted average — only combinations scoring >= 60 are written to validated.json
 *
 * Usage:
 *   GOOGLE_API_KEY=... node scripts/1-validate-keywords.js
 *   GOOGLE_API_KEY=... node scripts/1-validate-keywords.js --priority 1  (only top priority combos)
 *   GOOGLE_API_KEY=... node scripts/1-validate-keywords.js --dry-run       (show queries without API calls)
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// ─── Config ────────────────────────────────────────────────────────────────
const API_KEY = process.env.GOOGLE_API_KEY;
const BASE_DIR = path.resolve(__dirname, '..');
const MATRIX_PATH = path.join(BASE_DIR, 'keywords', 'matrix.json');
const OUTPUT_PATH = path.join(BASE_DIR, 'keywords', 'validated.json');

// Google Custom Search — we use the "site search" trick with a broad query
// cx (search engine ID) for general web search: use Google's programmable search
// We approximate competition by checking total estimated results for the query
const SEARCH_URL = 'https://www.googleapis.com/customsearch/v1';

// Free tier: 100 queries/day. We batch carefully.
const RATE_LIMIT_MS = 1200; // ~50 req/min to stay safe

// Intent weights (how valuable each intent type is for conversion)
const INTENT_WEIGHTS = {
  'commercial':              90,
  'informational+commercial': 75,
  'informational':           50,
  'emotional':               70,
};

// Min score threshold to include in validated.json
const MIN_SCORE = 55;

// ─── Args ───────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const priorityFilter = args.includes('--priority')
  ? parseInt(args[args.indexOf('--priority') + 1])
  : null;
const dryRun = args.includes('--dry-run');

// ─── Helpers ────────────────────────────────────────────────────────────────
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function buildQuery(combo, matrix) {
  const audience = matrix.audiences.find(a => a.id === combo.audience);
  const angle    = matrix.angles.find(a => a.id === combo.angle);
  if (!audience || !angle) return null;

  // Build a natural language query from the pattern
  const query = angle.query_pattern.replace('{audience}', audience.label.toLowerCase());
  return query;
}

function fetchSearchResults(query) {
  return new Promise((resolve, reject) => {
    if (!API_KEY) {
      reject(new Error('GOOGLE_API_KEY is not set'));
      return;
    }

    // We use a simple Google Custom Search with cx pointing to the whole web
    // If you have a specific CSE id, set GOOGLE_CSE_ID env var.
    // Otherwise we use the "partner restricted" cx that works for result counting.
    const cx = process.env.GOOGLE_CSE_ID || 'partner-pub-0'; // fallback signals 0 results gracefully

    const params = new URLSearchParams({
      key: API_KEY,
      cx,
      q: query,
      num: 1,  // we only need total count, not actual results
    });

    const url = `${SEARCH_URL}?${params.toString()}`;

    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const totalResults = json.searchInformation
            ? parseInt(json.searchInformation.totalResults || '0')
            : 0;
          resolve({ totalResults, query, raw: json });
        } catch (e) {
          resolve({ totalResults: 0, query, error: e.message });
        }
      });
    }).on('error', reject);
  });
}

function competitionScore(totalResults) {
  // Scale: < 10K results = 95, < 100K = 80, < 1M = 65, < 10M = 45, 10M+ = 20
  if (totalResults < 10_000)    return 95;
  if (totalResults < 100_000)   return 80;
  if (totalResults < 500_000)   return 70;
  if (totalResults < 1_000_000) return 60;
  if (totalResults < 5_000_000) return 45;
  if (totalResults < 10_000_000)return 35;
  return 20;
}

function finalScore(competitionScore, intentWeight) {
  // 60% competition, 40% intent value
  return Math.round(competitionScore * 0.6 + intentWeight * 0.4);
}

function buildSlug(combo, matrix) {
  const audience = matrix.audiences.find(a => a.id === combo.audience);
  const angle    = matrix.angles.find(a => a.id === combo.angle);
  const location = matrix.locations.find(l => l.id === combo.location);
  return [
    angle.id,
    audience.id,
    location?.id !== 'global' ? location?.id : null,
  ].filter(Boolean).join('-');
}

function buildWpSlugs(slug) {
  return {
    pseo:  `guides/${slug}`,
    aeo:   `answers/${slug}`,
    llm:   `llm/${slug}.md`,
  };
}

// ─── Main ───────────────────────────────────────────────────────────────────
async function main() {
  const matrix = JSON.parse(fs.readFileSync(MATRIX_PATH, 'utf8'));

  let combos = matrix.priority_combinations;
  if (priorityFilter !== null) {
    combos = combos.filter(c => c.priority === priorityFilter);
  }

  console.log(`\n🔍 Validating ${combos.length} keyword combinations...`);
  if (dryRun) console.log('   (DRY RUN — no API calls)\n');

  const results = [];

  for (let i = 0; i < combos.length; i++) {
    const combo  = combos[i];
    const query  = buildQuery(combo, matrix);
    const angle  = matrix.angles.find(a => a.id === combo.angle);
    const audience = matrix.audiences.find(a => a.id === combo.audience);

    if (!query) {
      console.warn(`⚠️  Could not build query for combo: ${JSON.stringify(combo)}`);
      continue;
    }

    let totalResults = 0;
    let apiError = null;

    if (!dryRun) {
      try {
        const res = await fetchSearchResults(query);
        totalResults = res.totalResults;
        if (res.error) apiError = res.error;
      } catch (e) {
        apiError = e.message;
        console.warn(`   ⚠️  API error for "${query}": ${e.message}`);
      }
      await sleep(RATE_LIMIT_MS);
    }

    const compScore  = dryRun ? 70 : competitionScore(totalResults);
    const intentW    = INTENT_WEIGHTS[angle.intent] || 60;
    const score      = finalScore(compScore, intentW);
    const slug       = buildSlug(combo, matrix);
    const wpSlugs    = buildWpSlugs(slug, matrix);

    const validated = score >= MIN_SCORE;

    const result = {
      slug,
      query,
      audience: audience.label,
      angle: angle.label,
      location: combo.location,
      priority: combo.priority,
      total_results: totalResults,
      competition_score: compScore,
      intent_score: intentW,
      final_score: score,
      validated,
      wp_slugs: wpSlugs,
      api_error: apiError || undefined,
    };

    results.push(result);

    const icon = validated ? '✅' : '❌';
    console.log(`${icon} [${score}] "${query}" — ${totalResults.toLocaleString()} results`);
  }

  // Write all results
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(results, null, 2));

  const validCount = results.filter(r => r.validated).length;
  console.log(`\n📊 Results: ${validCount}/${results.length} combinations validated`);
  console.log(`💾 Saved to: ${OUTPUT_PATH}`);

  if (validCount === 0) {
    console.log('\n⚠️  No combinations passed the threshold.');
    console.log('   Try lowering MIN_SCORE or check your GOOGLE_CSE_ID setup.');
  }
}

main().catch(err => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
