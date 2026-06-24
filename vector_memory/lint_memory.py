#!/usr/bin/env python3
"""
lint_memory.py — Memory Wiki features for Kimaki
- Parses YAML frontmatter from MEMORY.md and memory/*.md
- Extracts structured claims
- Evaluates freshness (30 days = aging, 90 days = stale)
- Detects contradictions and contested claims
"""

import os
import sys
import yaml
import glob
import json
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
WORKSPACE_DIR = os.path.dirname(SCRIPT_DIR)

WIKI_AGING_DAYS = 30
WIKI_STALE_DAYS = 90
CONTESTED_STATUSES = {"contested", "contradicted", "refuted", "superseded"}

def extract_frontmatter_and_content(path: str):
    """Extract YAML frontmatter and the rest of the markdown."""
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    if content.startswith("---"):
        parts = content.split("---", 2)
        if len(parts) >= 3:
            try:
                frontmatter = yaml.safe_load(parts[1])
                return frontmatter or {}, parts[2].strip()
            except yaml.YAMLError:
                pass
    return {}, content

def calculate_freshness(updated_at_str: str) -> dict:
    if not updated_at_str:
        return {"level": "unknown", "reason": "missing updatedAt"}
    try:
        # Assuming YYYY-MM-DD
        dt = datetime.strptime(str(updated_at_str), "%Y-%m-%d").replace(tzinfo=timezone.utc)
        now = datetime.now(timezone.utc)
        days = (now - dt).days
        if days >= WIKI_STALE_DAYS:
            return {"level": "stale", "days": days}
        elif days >= WIKI_AGING_DAYS:
            return {"level": "aging", "days": days}
        else:
            return {"level": "fresh", "days": days}
    except ValueError:
        return {"level": "unknown", "reason": f"invalid date format: {updated_at_str}"}

def lint_memory_files():
    files_to_check = [os.path.join(WORKSPACE_DIR, "MEMORY.md")]
    memory_dir = os.path.join(WORKSPACE_DIR, "memory")
    if os.path.isdir(memory_dir):
        files_to_check.extend(glob.glob(os.path.join(memory_dir, "*.md")))

    claims_by_id = {}
    issues = []

    for path in files_to_check:
        if not os.path.exists(path):
            continue
        
        rel_path = os.path.relpath(path, WORKSPACE_DIR)
        frontmatter, _ = extract_frontmatter_and_content(path)
        
        claims = frontmatter.get("claims", [])
        if not isinstance(claims, list):
            issues.append(f"[ERROR] {rel_path}: 'claims' should be a list")
            continue

        for claim in claims:
            cid = claim.get("id")
            text = claim.get("text", "")
            status = claim.get("status", "supported").lower()
            updated_at = claim.get("updatedAt", "")

            if not cid:
                issues.append(f"[ERROR] {rel_path}: Claim missing 'id'")
                continue

            freshness = calculate_freshness(updated_at)
            if freshness["level"] in ("aging", "stale"):
                issues.append(f"[WARNING] {rel_path}: Claim '{cid}' is {freshness['level']} ({freshness.get('days')} days old)")

            if status in CONTESTED_STATUSES:
                issues.append(f"[WARNING] {rel_path}: Claim '{cid}' is contested (status: {status})")

            claim_data = {
                "id": cid,
                "text": text,
                "status": status,
                "updatedAt": updated_at,
                "freshness": freshness,
                "path": rel_path
            }

            if cid not in claims_by_id:
                claims_by_id[cid] = []
            claims_by_id[cid].append(claim_data)

    # Detect contradictions
    for cid, entries in claims_by_id.items():
        if len(entries) < 2:
            continue
        
        texts = {e["text"].strip().lower() for e in entries}
        statuses = {e["status"] for e in entries}
        
        if len(texts) > 1 or len(statuses) > 1:
            paths = [e["path"] for e in entries]
            issues.append(f"[CONTRADICTION] Claim '{cid}' has conflicting text or status across {', '.join(paths)}")

    return claims_by_id, issues

if __name__ == "__main__":
    claims, issues = lint_memory_files()
    if issues:
        print("## Wiki Lint Issues")
        for issue in issues:
            print(f"- {issue}")
    else:
        print("✅ No wiki lint issues found. Memory is fresh and consistent.")
    
    # Save a digest for the agent
    digest_path = os.path.join(SCRIPT_DIR, "memory_digest.json")
    
    # Flatten claims, taking the most recently updated one as truth, but mark if contradiction exists
    digest_claims = []
    for cid, entries in claims.items():
        # Sort by updated_at if possible
        sorted_entries = sorted(entries, key=lambda x: str(x.get("updatedAt", "")), reverse=True)
        primary = sorted_entries[0]
        
        # Check if there's a contradiction
        texts = {e["text"].strip().lower() for e in entries}
        statuses = {e["status"] for e in entries}
        is_contradicted = len(texts) > 1 or len(statuses) > 1
        
        digest_claims.append({
            "id": primary["id"],
            "text": primary["text"],
            "status": primary["status"],
            "updatedAt": primary["updatedAt"],
            "freshness": primary["freshness"]["level"],
            "isContradicted": is_contradicted,
            "paths": list(set([e["path"] for e in entries]))
        })
        
    with open(digest_path, "w", encoding="utf-8") as f:
        json.dump({"claims": digest_claims}, f, indent=2)
    print(f"\n[lint] Saved {len(digest_claims)} unique claims to memory_digest.json")
