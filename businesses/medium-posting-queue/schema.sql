PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_file TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  hook TEXT,
  body TEXT NOT NULL DEFAULT '',
  tags TEXT DEFAULT '[]',
  publish_status TEXT DEFAULT 'unlisted' CHECK (publish_status IN ('draft','unlisted','public')),
  char_count INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','scheduled','publishing','published','failed','killed')),
  scheduled_at TEXT,
  published_at TEXT,
  medium_url TEXT,
  error TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_scheduled ON posts(scheduled_at);
