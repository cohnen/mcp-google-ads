import { readFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';

const __dirname = dirname(fileURLToPath(import.meta.url));

function main() {
  const args = process.argv.slice(2);
  const brandIdx = args.indexOf('--brand');
  const brand = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : null;

  if (!brand) {
    console.error('Usage: node init-db.mjs --brand <brand>');
    process.exit(1);
  }

  const brandDir = join(__dirname, '..', brand, 'smm-automation', 'medium-posting-queue');
  const draftsDir = join(brandDir, 'drafts');
  const dbPath = join(brandDir, 'medium-post-queue.db');

  if (!existsSync(brandDir)) mkdirSync(brandDir, { recursive: true });
  if (!existsSync(draftsDir)) mkdirSync(draftsDir, { recursive: true });

  if (existsSync(dbPath)) {
    console.log(`[${brand}] Queue already exists at ${dbPath}`);
    return;
  }

  const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf8');
  const db = new Database(dbPath);
  db.exec(schema);
  db.close();

  console.log(`[${brand}] Initialized queue at ${dbPath}`);
}

main();
