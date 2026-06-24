#!/usr/bin/env python3
"""
Hippocampus Memory Sync Script
Run with: python3 scripts/hippocampus-sync.py

Syncs memory files to SQLite with embeddings.
"""
import os
import sys
import json
import sqlite3
import hashlib
import glob
import time
from datetime import datetime
from urllib.request import Request, urlopen
from urllib.error import URLError
import urllib.parse

WORKSPACE = '/Users/clawdbot/clawd'
MEMORY_DIR = os.path.join(WORKSPACE, 'memory')
MEMORIES_DIR = os.path.join(WORKSPACE, 'memory/memories')
WIKI_ENTITIES_DIR = os.path.join(WORKSPACE, 'wiki/entities')
WIKI_CONCEPTS_DIR = os.path.join(WORKSPACE, 'wiki/concepts')
DB_PATH = os.path.join(WORKSPACE, 'memory/memory.sqlite')

MEMORY_FILE = 'MEMORY.md'
CHUNK_SIZE_LINES = 40
OLLAMA_URL = 'http://localhost:11434'
OLLAMA_MODEL = 'nomic-embed-text'
EMBED_TIMEOUT = 30

conn = None

def hash_content(content):
    return hashlib.sha256(content.encode('utf-8')).hexdigest()

def count_lines(content):
    return len(content.split('\n'))

def chunk_text(text, size_lines):
    lines = text.split('\n')
    return [('\n'.join(lines[i:i+size_lines])) for i in range(0, len(lines), size_lines)]

def db_init(db_path):
    global conn
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def ensure_schema(db):
    db.execute('''
        CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)
    ''')
    db.execute('''
        CREATE TABLE IF NOT EXISTS files (
            path TEXT PRIMARY KEY,
            source TEXT NOT NULL DEFAULT 'memory',
            hash TEXT NOT NULL,
            mtime INTEGER NOT NULL,
            size INTEGER NOT NULL
        )
    ''')
    db.execute('''
        CREATE TABLE IF NOT EXISTS chunks (
            id TEXT PRIMARY KEY,
            path TEXT NOT NULL,
            source TEXT NOT NULL DEFAULT 'memory',
            start_line INTEGER NOT NULL,
            end_line INTEGER NOT NULL,
            hash TEXT NOT NULL,
            model TEXT NOT NULL,
            text TEXT NOT NULL,
            embedding TEXT,
            updated_at INTEGER NOT NULL
        )
    ''')
    db.execute('CREATE INDEX IF NOT EXISTS idx_chunks_path ON chunks(path)')
    db.execute('CREATE INDEX IF NOT EXISTS idx_chunks_source ON chunks(source)')
    
    # Try FTS table
    try:
        db.execute('''
            CREATE VIRTUAL TABLE IF NOT EXISTS chunks_fts USING fts5(
                text, id, path, source, model, start_line, end_line
            )
        ''')
    except sqlite3.OperationalError:
        pass
    
    db.execute('''
        CREATE TABLE IF NOT EXISTS memory_relations (
            id TEXT PRIMARY KEY,
            from_chunk_id TEXT NOT NULL,
            to_chunk_id TEXT NOT NULL,
            relation_type TEXT NOT NULL DEFAULT 'references',
            weight REAL NOT NULL DEFAULT 1.0,
            created_at INTEGER NOT NULL
        )
    ''')
    db.execute('''
        CREATE TABLE IF NOT EXISTS memory_decay (
            chunk_id TEXT PRIMARY KEY,
            decay_score REAL NOT NULL DEFAULT 1.0,
            access_count INTEGER NOT NULL DEFAULT 0,
            last_access INTEGER NOT NULL,
            created_at INTEGER NOT NULL
        )
    ''')
    db.execute('''
        CREATE TABLE IF NOT EXISTS embedding_cache (
            provider TEXT NOT NULL,
            model TEXT NOT NULL,
            provider_key TEXT NOT NULL,
            hash TEXT NOT NULL,
            embedding TEXT NOT NULL,
            dims INTEGER,
            updated_at INTEGER NOT NULL,
            PRIMARY KEY(provider, model, provider_key, hash)
        )
    ''')

def list_markdown_files(dir_path):
    if not os.path.exists(dir_path):
        return []
    return sorted([f for f in os.listdir(dir_path) if f.endswith('.md')])

def get_embedding(text, project_dir):
    """Get embedding from Ollama or return zero vector."""
    cache_key = hash_content(text)
    
    # Check cache
    cached = conn.execute(
        'SELECT embedding FROM embedding_cache WHERE hash = ?',
        [cache_key]
    ).fetchone()
    if cached:
        return json.loads(cached[0])
    
    # Try Ollama
    try:
        req = Request(
            f'{OLLAMA_URL}/api/embeddings',
            data=json.dumps({'model': OLLAMA_MODEL, 'prompt': text}).encode('utf-8'),
            headers={'Content-Type': 'application/json'}
        )
        with urlopen(req, timeout=EMBED_TIMEOUT) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            emb = data.get('embedding', [])
            if emb:
                conn.execute(
                    'INSERT OR REPLACE INTO embedding_cache VALUES (?, ?, ?, ?, ?, ?, ?)',
                    ['ollama', OLLAMA_MODEL, 'default', cache_key, json.dumps(emb), len(emb), int(time.time()*1000)]
                )
                return emb
    except (URLError, Exception) as e:
        pass
    
    # Fallback: zero vector
    print(f'  [warn] No embedding for: {text[:50]}...')
    return []

def discover_memory_sources(project_dir):
    sources = []
    
    # MEMORY.md
    memory_path = os.path.join(project_dir, MEMORY_FILE)
    if os.path.exists(memory_path):
        sources.append({'filePath': memory_path, 'sourceType': 'memory', 'label': MEMORY_FILE})
    
    # Identity files
    for f in ['AGENTS.md', 'SOUL.md', 'IDENTITY.md', 'HEARTBEAT.md', 'TASKS.md', 'COS_PROTOCOLS.md']:
        fp = os.path.join(project_dir, f)
        if os.path.exists(fp):
            sources.append({'filePath': fp, 'sourceType': 'identity', 'label': f})
    
    # Daily logs
    daily_dir = os.path.join(project_dir, MEMORY_DIR)
    for f in list_markdown_files(daily_dir):
        if f.startswith('20') and '-' in f and f.endswith('.md'):
            sources.append({
                'filePath': os.path.join(daily_dir, f),
                'sourceType': 'daily_log',
                'label': f'memory/{f}'
            })
    
    # Structured memories
    structured_dir = os.path.join(project_dir, MEMORIES_DIR)
    for f in list_markdown_files(structured_dir):
        sources.append({
            'filePath': os.path.join(structured_dir, f),
            'sourceType': 'structured_memory',
            'label': f'memory/memories/{f}'
        })
    
    # Wiki entities
    wiki_ent_dir = os.path.join(project_dir, WIKI_ENTITIES_DIR)
    for f in list_markdown_files(wiki_ent_dir):
        sources.append({
            'filePath': os.path.join(wiki_ent_dir, f),
            'sourceType': 'wiki_entity',
            'label': f'wiki/entities/{f}'
        })
    
    # Wiki concepts
    wiki_con_dir = os.path.join(project_dir, WIKI_CONCEPTS_DIR)
    for f in list_markdown_files(wiki_con_dir):
        sources.append({
            'filePath': os.path.join(wiki_con_dir, f),
            'sourceType': 'wiki_concept',
            'label': f'wiki/concepts/{f}'
        })
    
    return sources

def sync_memory_index(project_dir):
    ensure_schema(conn)
    
    sources = discover_memory_sources(project_dir)
    print(f'[sync] Discovered {len(sources)} memory sources')
    
    total_indexed = 0
    total_skipped = 0
    total_errors = 0
    now = int(time.time() * 1000)
    
    for src in sources:
        try:
            with open(src['filePath'], 'r', encoding='utf-8') as f:
                content = f.read()
            
            stat = os.stat(src['filePath'])
            content_hash = hash_content(content)
            
            existing = conn.execute('SELECT hash FROM files WHERE path = ?', [src['filePath']]).fetchone()
            if existing and existing[0] == content_hash:
                total_skipped += 1
                continue
            
            chunks = chunk_text(content, CHUNK_SIZE_LINES)
            embeddings = [get_embedding(c, project_dir) for c in chunks]
            chunk_ids = []
            
            # Delete old chunks
            conn.execute('DELETE FROM chunks WHERE path = ?', [src['filePath']])
            try:
                conn.execute("DELETE FROM chunks_fts WHERE path = ?", [src['filePath']])
            except sqlite3.OperationalError:
                pass
            
            # Clean decay rows
            for row in conn.execute("SELECT chunk_id FROM memory_decay WHERE chunk_id LIKE ?", [f"{src['filePath']}::%"]).fetchall():
                conn.execute('DELETE FROM memory_relations WHERE from_chunk_id = ? OR to_chunk_id = ?', [row[0], row[0]])
                conn.execute('DELETE FROM memory_decay WHERE chunk_id = ?', [row[0]])
            
            for i, chunk_content in enumerate(chunks):
                chunk_hash = hash_content(chunk_content)
                chunk_id = f"{src['filePath']}::{i}"
                start_line = i * CHUNK_SIZE_LINES + 1
                end_line = min((i + 1) * CHUNK_SIZE_LINES, count_lines(content))
                embedding_json = json.dumps(embeddings[i]) if embeddings[i] else None
                chunk_ids.append(chunk_id)
                
                conn.execute(
                    '''INSERT OR REPLACE INTO chunks 
                       (id, path, source, start_line, end_line, hash, model, text, embedding, updated_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                    [chunk_id, src['filePath'], src['sourceType'], start_line, end_line, 
                     chunk_hash, 'local', chunk_content, embedding_json, now]
                )
                
                try:
                    conn.execute(
                        'INSERT INTO chunks_fts (text, id, path, source, model, start_line, end_line) VALUES (?, ?, ?, ?, ?, ?, ?)',
                        [chunk_content, chunk_id, src['filePath'], src['sourceType'], 'local', start_line, end_line]
                    )
                except sqlite3.OperationalError:
                    pass
            
            # Ensure decay rows
            for chunk_id in chunk_ids:
                conn.execute(
                    'INSERT OR IGNORE INTO memory_decay (chunk_id, decay_score, access_count, last_access, created_at) VALUES (?, 1.0, 0, ?, ?)',
                    [chunk_id, now, now]
                )
            
            conn.execute(
                'INSERT OR REPLACE INTO files (path, source, hash, mtime, size) VALUES (?, ?, ?, ?, ?)',
                [src['filePath'], src['sourceType'], content_hash, int(stat.st_mtime), stat.st_size]
            )
            
            total_indexed += len(chunks)
            print(f"  ✓ {src['label']}: {len(chunks)} chunks")
            
        except Exception as e:
            total_errors += 1
            print(f"  ✗ {src['label']}: {str(e)}")
    
    conn.commit()
    
    # Cleanup deleted files
    for row in conn.execute('SELECT path FROM files').fetchall():
        if not os.path.exists(row[0]):
            conn.execute('DELETE FROM chunks WHERE path = ?', [row[0]])
            try:
                conn.execute('DELETE FROM chunks_fts WHERE path = ?', [row[0]])
            except:
                pass
            conn.execute('DELETE FROM files WHERE path = ?', [row[0]])
            print(f"  - Removed: {row[0]}")
    
    conn.commit()
    
    print(f"\n=== Sync Complete ===")
    print(f"  Indexed: {total_indexed} chunks")
    print(f"  Skipped: {total_skipped} (unchanged)")
    print(f"  Errors:  {total_errors}")
    
    # Stats
    print(f"\n  Chunk breakdown:")
    for row in conn.execute('SELECT source, COUNT(*) as count FROM chunks GROUP BY source ORDER BY count DESC'):
        print(f"    {row[0]}: {row[1]}")
    
    total = conn.execute('SELECT COUNT(*) FROM chunks').fetchone()[0]
    print(f"    TOTAL: {total}")
    
    return total_indexed, total_skipped, total_errors

def main():
    print(f"[hippocampus-sync] Starting sync for {WORKSPACE}")
    print(f"[hippocampus-sync] DB: {DB_PATH}\n")
    
    db_init(DB_PATH)
    sync_memory_index(WORKSPACE)
    
    conn.close()
    print("\n[hippocampus-sync] Done.")

if __name__ == '__main__':
    main()