-- AIwithJai Social Content Database
-- Location: /Users/clawdbot/clawd/businesses/aiwithjai/social/social.db
-- Purpose: Single source of truth for all social content: drafts, scheduled, published, idea dumps, and performance

PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;

-- Content sources (sessions, podcasts, articles, videos, idea dumps)
CREATE TABLE IF NOT EXISTS sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK(type IN ('session', 'podcast', 'video', 'article', 'idea_dump', 'voice_note', 'content_radar', 'manual')),
    url TEXT,
    title TEXT,
    description TEXT,
    transcript_excerpt TEXT,
    mined_at TEXT DEFAULT (datetime('now')),
    mining_status TEXT DEFAULT 'pending' CHECK(mining_status IN ('pending', 'mined', 'skipped', 'failed')),
    mining_notes TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

-- Content drafts (before they go anywhere)
CREATE TABLE IF NOT EXISTS drafts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_id INTEGER REFERENCES sources(id),
    title TEXT NOT NULL,
    hook_type TEXT, -- pain_pill, expensive_mistake, contrarian, market_signal, lived_story, reaction
    pain_angle TEXT,
    platform TEXT DEFAULT 'x' CHECK(platform IN ('x', 'linkedin', 'both')),
    thread_text TEXT NOT NULL, -- full thread with --- separators
    tweet_count INTEGER,
    cta_text TEXT, -- reply tweet CTA
    cta_url TEXT,
    humanizer_pass BOOLEAN DEFAULT FALSE,
    spellcheck_pass BOOLEAN DEFAULT FALSE,
    status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'in_review', 'approved', 'rejected', 'archived')),
    jairo_feedback TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Scheduled posts (managed by Hermes crons, NOT Typefully)
CREATE TABLE IF NOT EXISTS scheduled (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    draft_id INTEGER REFERENCES drafts(id),
    platform TEXT DEFAULT 'x',
    scheduled_at TEXT NOT NULL, -- ISO datetime
    posted_at TEXT,
    post_url TEXT, -- X post URL after publishing
    post_id TEXT, -- X tweet ID
    status TEXT DEFAULT 'scheduled' CHECK(status IN ('scheduled', 'posting', 'posted', 'failed')),
    error_message TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

-- Published post performance (pulled from bird/analytics)
CREATE TABLE IF NOT EXISTS performance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_url TEXT UNIQUE,
    post_id TEXT,
    platform TEXT DEFAULT 'x',
    impressions INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    replies INTEGER DEFAULT 0,
    reposts INTEGER DEFAULT 0,
    bookmarks INTEGER DEFAULT 0,
    profile_clicks INTEGER DEFAULT 0,
    link_clicks INTEGER DEFAULT 0,
    weighted_score INTEGER DEFAULT 0, -- likes + 2*replies + reposts
    hook_type TEXT,
    pain_angle TEXT,
    captured_at TEXT DEFAULT (datetime('now'))
);

-- Idea dumps (Jairo drops raw material here)
CREATE TABLE IF NOT EXISTS idea_dumps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK(type IN ('podcast', 'video', 'article', 'thought', 'voice_note')),
    url TEXT,
    raw_text TEXT,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'mined', 'drafted', 'skipped')),
    draft_id INTEGER REFERENCES drafts(id),
    created_at TEXT DEFAULT (datetime('now'))
);

-- Competitor tracking
CREATE TABLE IF NOT EXISTS competitors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    handle TEXT UNIQUE NOT NULL,
    platform TEXT DEFAULT 'x',
    display_name TEXT,
    bio TEXT,
    follower_count INTEGER,
    notes TEXT, -- what they do well, gaps to exploit
    last_audited TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

-- Streak tracking (for consistency cron)
CREATE TABLE IF NOT EXISTS streaks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE, -- YYYY-MM-DD
    posts_count INTEGER DEFAULT 0,
    post_urls TEXT, -- JSON array of URLs
    streak_days INTEGER DEFAULT 0, -- running count
    created_at TEXT DEFAULT (datetime('now'))
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_drafts_status ON drafts(status);
CREATE INDEX IF NOT EXISTS idx_scheduled_status ON scheduled(status);
CREATE INDEX IF NOT EXISTS idx_scheduled_at ON scheduled(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_idea_dumps_status ON idea_dumps(status);
CREATE INDEX IF NOT EXISTS idx_performance_captured ON performance(captured_at);
CREATE INDEX IF NOT EXISTS idx_sources_type ON sources(type);
