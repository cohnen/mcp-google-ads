#!/usr/bin/env python3
"""
Hippocampus v2 Migration: Chunks → Structured Markdown Files
=============================================================
Converts existing SQLite chunks into structured memory files
with YAML frontmatter under memory/memories/.

Usage:
    python3 scripts/migrate-to-structured.py [--dry-run] [--verbose]
"""

import sqlite3
import os
import sys
import json
import hashlib
import re
from pathlib import Path
from datetime import datetime, timezone
from collections import defaultdict

PROJECT_DIR = Path(os.environ.get("PROJECT_DIR", "/Users/Shared/clawd/newsletter"))
HIPPOCAMPUS_DB = PROJECT_DIR / "memory" / "memory.sqlite"
MEMORIES_DIR = PROJECT_DIR / "memory" / "memories"

CATEGORY_KEYWORDS = {
    "decision": ["decided", "decision", "chose", "choosing", "going with", "switched to", "migrated to", "will use", "settled on"],
    "preference": ["prefer", "preference", "like better", "always use", "default to", "favorite", "best approach"],
    "correction": ["fix", "bug", "error", "wrong", "correction", "don't use", "avoid", "never use", "broken", "issue"],
    "principle": ["principle", "rule", "guideline", "always", "never", "must", "should", "standard", "protocol"],
    "skill": ["skill", "workflow", "pipeline", "process", "step", "how to", "recipe", "procedure", "method"],
    "relationship": ["partner", "client", "supplier", "vendor", "customer", "contact", "collaboration", "relationship"],
    "commitment": ["deadline", "schedule", "commitment", "promise", "plan to", "will deliver", "timeline"],
    "moment": ["milestone", "launched", "achieved", "celebrated", "hit", "reached", "completed", "shipped"],
}

PRIORITY_TO_CONFIDENCE = {
    "critical": 0.95,
    "high": 0.85,
    "medium": 0.7,
    "low": 0.5,
}


def classify_category(text: str) -> str:
    text_lower = text.lower()
    scores = {}
    for cat, keywords in CATEGORY_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        scores[cat] = score
    best = max(scores, key=scores.get)
    if scores[best] == 0:
        return "fact"
    return best


def extract_tags(text: str, brand: str, chunk_type: str) -> list:
    tags = []
    if brand and brand != "all":
        tags.append(brand)
    if chunk_type and chunk_type != "general":
        tags.append(chunk_type)
    
    patterns = [
        r'(?:ai\.withjai|aiwithjai|enchantents|xelite|voxcoach|linkedgraphix|nomadixgear)',
        r'(?:twitter|instagram|linkedin|tiktok|newsletter|wordpress)',
        r'(?:notebooklm|remotion|playwright|claude|gemini|openai)',
        r'(?:voice|tone|brand|content|social|marketing|seo)',
    ]
    for pat in patterns:
        found = re.findall(pat, text.lower())
        for f in found:
            if f not in tags:
                tags.append(f)
    
    return tags[:10]


def generate_slug(text: str) -> str:
    slug = re.sub(r'[^a-z0-9\s-]', '', text.lower())
    words = slug.split()[:6]
    return '-'.join(words)[:50]


def serialize_frontmatter(fm: dict) -> str:
    lines = ["---"]
    lines.append(f"id: {fm['id']}")
    lines.append(f"category: {fm['category']}")
    lines.append(f"confidence: {fm['confidence']}")
    lines.append(f"tags: [{', '.join(repr(t) for t in fm['tags'])}]")
    lines.append(f"lifecycle: {fm['lifecycle']}")
    lines.append(f"created: {fm['created']}")
    lines.append(f"last_accessed: {fm['last_accessed']}")
    lines.append(f"access_count: {fm['access_count']}")
    lines.append("---")
    return "\n".join(lines)


def main():
    dry_run = "--dry-run" in sys.argv
    verbose = "--verbose" in sys.argv
    
    print("=" * 60)
    print("Hippocampus v2: Chunks → Structured Markdown")
    print("=" * 60)
    print(f"Project: {PROJECT_DIR}")
    print(f"Database: {HIPPOCAMPUS_DB}")
    print(f"Output: {MEMORIES_DIR}")
    print(f"Mode: {'DRY RUN' if dry_run else 'LIVE'}")
    print()
    
    if not HIPPOCAMPUS_DB.exists():
        print(f"ERROR: Database not found at {HIPPOCAMPUS_DB}")
        sys.exit(1)
    
    conn = sqlite3.connect(str(HIPPOCAMPUS_DB))
    chunks = conn.execute("""
        SELECT c.id, c.path, c.start_line, c.end_line, c.text,
               c.brand, c.type, c.priority, c.source
        FROM chunks c
        ORDER BY c.path, c.start_line
    """).fetchall()
    conn.close()
    
    print(f"Found {len(chunks)} chunks in database")
    
    if not dry_run:
        MEMORIES_DIR.mkdir(parents=True, exist_ok=True)
    
    category_counts = defaultdict(int)
    created = 0
    skipped = 0
    merged_groups = 0
    
    grouped = defaultdict(list)
    for row in chunks:
        chunk_id, path, start_line, end_line, text, brand, chunk_type, priority, source = row
        if not text or not text.strip():
            skipped += 1
            continue
        key = f"{brand}:{chunk_type}:{path}"
        grouped[key].append(row)
    
    for key, group in grouped.items():
        brand, chunk_type, path = key.split(":", 2)
        
        if len(group) > 3:
            combined_text = "\n\n".join(row[4][:300] for row in group[:5])
            merged_groups += 1
        else:
            combined_text = group[0][4]
        
        category = classify_category(combined_text)
        if chunk_type in ("voice", "voice-guide", "voice-dna", "voice-dna-structured"):
            category = "fact"
        elif chunk_type in ("workflow", "pipeline", "production"):
            category = "skill"
        elif chunk_type in ("error-log",):
            category = "correction"
        elif chunk_type in ("learning",):
            category = "fact"
        
        confidence = PRIORITY_TO_CONFIDENCE.get(priority or "medium", 0.7)
        tags = extract_tags(combined_text, brand, chunk_type)
        slug = generate_slug(combined_text)
        now = datetime.now(timezone.utc).isoformat()
        
        max_access = 0
        lifecycle = "validated" if max_access >= 3 else "active"
        
        chunk_hash = hashlib.sha256(combined_text.encode()).hexdigest()[:8]
        mem_id = f"{category}-{int(datetime.now(timezone.utc).timestamp())}-{chunk_hash}"
        
        filename = f"{category}-{slug[:40]}-{chunk_hash}.md"
        filepath = MEMORIES_DIR / filename
        
        fm = {
            "id": mem_id,
            "category": category,
            "confidence": confidence,
            "tags": tags,
            "lifecycle": lifecycle,
            "created": now,
            "last_accessed": now,
            "access_count": max_access,
        }
        
        if dry_run:
            if verbose:
                print(f"  [DRY RUN] {filename} [{category}/{lifecycle}] tags={tags[:3]} ({len(group)} chunks)")
            created += 1
            category_counts[category] += 1
            continue
        
        content = serialize_frontmatter(fm) + "\n" + combined_text.strip() + "\n"
        filepath.write_text(content, encoding="utf-8")
        created += 1
        category_counts[category] += 1
    
    print(f"\n{'=' * 60}")
    print("Migration Summary")
    print(f"{'=' * 60}")
    print(f"  Created: {created} structured memory files")
    print(f"  Skipped: {skipped} empty chunks")
    print(f"  Merged: {merged_groups} groups of related chunks")
    print(f"\n  By category:")
    for cat, count in sorted(category_counts.items(), key=lambda x: -x[1]):
        print(f"    {cat}: {count}")
    
    if not dry_run:
        existing = list(MEMORIES_DIR.glob("*.md"))
        print(f"\n  Total files in {MEMORIES_DIR}: {len(existing)}")
    
    if dry_run:
        print("\n  DRY RUN - no files were written.")
        print("  Run without --dry-run to execute.")
    
    print()


if __name__ == "__main__":
    main()
