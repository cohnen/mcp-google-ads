import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));

const SCOPE = 'https://www.googleapis.com/auth/webmasters';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const INDEXING_URL = 'https://indexing.googleapis.com/v3/urlNotifications:publish';
const SITEMAP_URL = (siteUrl) =>
  `https://searchconsole.googleapis.com/v1/sites/${encodeURIComponent(siteUrl)}/sitemaps`;

function loadConfig() {
  const configPaths = [
    join(process.cwd(), 'gsc-config.json'),
    join(__dirname, 'gsc-config.json'),
    join(process.cwd(), 'secrets', 'gsc-config.json'),
  ];

  for (const path of configPaths) {
    if (existsSync(path)) {
      return JSON.parse(readFileSync(path, 'utf8'));
    }
  }

  const envVars = ['GSC_CLIENT_EMAIL', 'GSC_PRIVATE_KEY', 'GSC_SITE_URL'];
  if (envVars.every((v) => process.env[v])) {
    return {
      client_email: process.env.GSC_CLIENT_EMAIL,
      private_key: process.env.GSC_PRIVATE_KEY.replace(/\\n/g, '\n'),
      site_url: process.env.GSC_SITE_URL,
    };
  }

  console.error(
    'GSC config not found. Create gsc-config.json in the project root or scripts/seo/:\n' +
      JSON.stringify(
        {
          client_email: 'your-service-account@project.iam.gserviceaccount.com',
          private_key: '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----',
          site_url: 'https://yourbrand.com',
        },
        null,
        2
      )
  );
  process.exit(1);
}

function generateJWT(clientEmail, privateKey) {
  const header = { alg: 'RS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: clientEmail,
    scope: SCOPE,
    aud: TOKEN_URL,
    exp: now + 3600,
    iat: now,
  };

  const base64 = (obj) =>
    Buffer.from(JSON.stringify(obj))
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

  const signatureInput = `${base64(header)}.${base64(claims)}`;

  const sign = crypto.createSign('RSA-SHA256');
  sign.update(signatureInput);
  const signature = sign.sign(privateKey, 'base64');

  const jwt = `${signatureInput}.${signature.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')}`;
  return jwt;
}

async function getAccessToken(clientEmail, privateKey) {
  const jwt = generateJWT(clientEmail, privateKey);

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OAuth failed: ${error}`);
  }

  const data = await response.json();
  return data.access_token;
}

async function submitUrlForIndexing(accessToken, url, type = 'URL_UPDATED') {
  const response = await fetch(INDEXING_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ url, type }),
  });

  return { status: response.status, body: await response.text() };
}

async function submitSitemap(accessToken, siteUrl, sitemapUrl) {
  const encodedSite = encodeURIComponent(siteUrl);
  const encodedSitemap = encodeURIComponent(sitemapUrl);
  const response = await fetch(`${SITEMAP_URL(siteUrl)}/${encodedSitemap}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return { status: response.status, body: await response.text() };
}

function extractBaseSite(url) {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.hostname}`;
  } catch {
    return null;
  }
}

function showHelp() {
  console.log(`
GSC Submit — Submit URLs and sitemaps to Google Search Console

Usage:
  node gsc-submit.mjs --urls <url1,url2,...>              Submit specific URLs for indexing
  node gsc-submit.mjs --sitemap <url>                      Submit a sitemap
  node gsc-submit.mjs --file <path>                        Submit URLs from a file (one per line)
  node gsc-submit.mjs --help                               Show this help

Options:
  --type <URL_UPDATED|URL_DELETED>  Type of notification (default: URL_UPDATED)
  --config <path>                   Path to gsc-config.json (optional)

Config:
  Create gsc-config.json in the project root or scripts/seo/:
  {
    "client_email": "your-service-account@project.iam.gserviceaccount.com",
    "private_key": "-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----",
    "site_url": "https://yourbrand.com"
  }

  Or set env vars: GSC_CLIENT_EMAIL, GSC_PRIVATE_KEY, GSC_SITE_URL

  To get credentials:
  1. Go to https://console.cloud.google.com/
  2. Enable "Indexing API" for your project
  3. Create a service account, download JSON key
  4. Add the service account email as an owner in GSC property settings

Examples:
  node gsc-submit.mjs --urls "https://site.com/blog/post1,https://site.com/blog/post2"
  node gsc-submit.mjs --urls "https://site.com/blog/post1" --type URL_UPDATED
  node gsc-submit.mjs --sitemap "https://site.com/sitemap.xml"
  node gsc-submit.mjs --file ./urls-to-index.txt
`);
}

export { submitUrlForIndexing, submitSitemap, loadConfig, getAccessToken };

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    showHelp();
    return;
  }

  const urlArgIdx = args.indexOf('--urls');
  const sitemapArgIdx = args.indexOf('--sitemap');
  const fileArgIdx = args.indexOf('--file');
  const typeIdx = args.indexOf('--type');

  const type = typeIdx !== -1 && args[typeIdx + 1] ? args[typeIdx + 1] : 'URL_UPDATED';

  if (!['URL_UPDATED', 'URL_DELETED'].includes(type)) {
    console.error('Invalid type. Use URL_UPDATED or URL_DELETED.');
    process.exit(1);
  }

  const config = loadConfig();
  const baseSite = config.site_url;

  console.log(`GSC Submit — Starting for ${baseSite}\n`);

  let accessToken;
  try {
    accessToken = await getAccessToken(config.client_email, config.private_key);
    console.log('✓ OAuth token obtained\n');
  } catch (err) {
    console.error(`✗ Failed to get access token: ${err.message}`);
    process.exit(1);
  }

  const results = { success: [], failed: [] };

  if (urlArgIdx !== -1 && args[urlArgIdx + 1]) {
    const urls = args[urlArgIdx + 1].split(',').map((u) => u.trim());

    console.log(`Submitting ${urls.length} URLs for indexing (type: ${type}):\n`);

    for (const url of urls) {
      const siteMatch = extractBaseSite(url);
      if (!siteMatch) {
        console.warn(`  ⚠ Invalid URL: ${url}`);
        results.failed.push({ url, error: 'Invalid URL' });
        continue;
      }

      try {
        const result = await submitUrlForIndexing(accessToken, url, type);
        if (result.status === 200) {
          console.log(`  ✓ ${url}`);
          results.success.push(url);
        } else {
          const parsed = JSON.parse(result.body);
          console.warn(`  ✗ ${url}: ${parsed.error?.message || result.body}`);
          results.failed.push({ url, error: parsed.error?.message || result.body });
        }
      } catch (err) {
        console.warn(`  ✗ ${url}: ${err.message}`);
        results.failed.push({ url, error: err.message });
      }

      if (urls.length > 1) {
        await new Promise((r) => setTimeout(r, 200));
      }
    }
  }

  if (sitemapArgIdx !== -1 && args[sitemapArgIdx + 1]) {
    const sitemapUrl = args[sitemapArgIdx + 1];
    console.log(`Submitting sitemap: ${sitemapUrl}\n`);

    try {
      const result = await submitSitemap(accessToken, baseSite, sitemapUrl);
      if (result.status === 200) {
        console.log(`  ✓ Sitemap submitted: ${sitemapUrl}`);
        results.success.push(`sitemap:${sitemapUrl}`);
      } else {
        const parsed = JSON.parse(result.body);
        console.warn(`  ✗ Sitemap failed: ${parsed.error?.message || result.body}`);
        results.failed.push({ url: sitemapUrl, error: parsed.error?.message || result.body });
      }
    } catch (err) {
      console.warn(`  ✗ Sitemap failed: ${err.message}`);
      results.failed.push({ url: sitemapUrl, error: err.message });
    }
  }

  if (fileArgIdx !== -1 && args[fileArgIdx + 1]) {
    const filePath = args[fileArgIdx + 1];
    if (!existsSync(filePath)) {
      console.error(`  ✗ File not found: ${filePath}`);
      process.exit(1);
    }

    const urls = readFileSync(filePath, 'utf8')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('#'));

    console.log(`Submitting ${urls.length} URLs from ${filePath}:\n`);

    for (const url of urls) {
      try {
        const result = await submitUrlForIndexing(accessToken, url, type);
        if (result.status === 200) {
          console.log(`  ✓ ${url}`);
          results.success.push(url);
        } else {
          const parsed = JSON.parse(result.body);
          console.warn(`  ✗ ${url}: ${parsed.error?.message || result.body}`);
          results.failed.push({ url, error: parsed.error?.message || result.body });
        }
      } catch (err) {
        console.warn(`  ✗ ${url}: ${err.message}`);
        results.failed.push({ url, error: err.message });
      }

      await new Promise((r) => setTimeout(r, 100));
    }
  }

  console.log(`\n=== Summary ===`);
  console.log(`  ✓ Success: ${results.success.length}`);
  console.log(`  ✗ Failed:  ${results.failed.length}`);

  if (results.failed.length > 0) {
    console.log(`\nFailed URLs:`);
    for (const f of results.failed) {
      console.log(`  - ${f.url}: ${f.error}`);
    }
  }
}

main().catch((err) => {
  console.error(`Fatal error: ${err.message}`);
  process.exit(1);
});
