import { readFileSync, existsSync, mkdirSync } from 'fs';
import Database from 'better-sqlite3';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function main() {
  const args = process.argv.slice(2);
  const brandIdx = args.indexOf('--brand');
  const brand = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : null;

  if (!brand) {
    console.error('Usage: node init-db.mjs --brand <brand>');
    process.exit(1);
  }

  const dir = join(__dirname, '..', brand, 'smm-automation', 'linkedin-posting-queue');
  const dbPath = join(dir, 'linkedin-post-queue.db');

  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  const db = new Database(dbPath);
  const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schema);
  db.close();

  console.log(`LinkedIn post queue initialized for [${brand}] at ${dbPath}`);
}

main();
