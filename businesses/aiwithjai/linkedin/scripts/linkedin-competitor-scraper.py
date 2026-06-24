#!/usr/bin/env python3
"""
LinkedIn Competitor Scraper using Playwriter browser automation.
Scrapes recent posts from tracked LinkedIn creators.

Usage:
    python3 linkedin-competitor-scraper.py [--limit 5] [--headless]

Requires:
    - Playwriter CLI installed (npx playwright-browser)
    - LinkedIn session cookies (stored in ~/clawd/linkedin-cookies.json)

Output:
    - Weekly scrape JSON file in competitor-data/weekly-scrapes/
    - Updated analysis files in competitor-data/analysis/
"""

import json
import sys
import os
import subprocess
import re
from datetime import datetime, timedelta
from pathlib import Path

DATA_DIR = Path("/Users/clawdbot/clawd/businesses/aiwithjai/linkedin/competitor-data")
COMPETITORS_FILE = DATA_DIR / "competitors.json"
SCRAPES_DIR = DATA_DIR / "weekly-scrapes"
ANALYSIS_DIR = DATA_DIR / "analysis"

def load_competitors():
    with open(COMPETITORS_FILE) as f:
        return json.load(f)

def get_week_label():
    now = datetime.now()
    return f"{now.year}-W{now.isocalendar()[1]:02d}"

def scrape_competitor_posts(linkedin_url, limit=5):
    """
    Scrape recent posts from a LinkedIn profile using Playwriter.
    Returns list of post dicts.
    
    Note: This is a template. Actual Playwriter commands need to be
    adapted based on the current LinkedIn DOM structure.
    """
    # Playwriter scraping approach:
    # 1. Navigate to the competitor's recent activity page
    # 2. Extract post content, format, and engagement
    
    activity_url = linkedin_url.rstrip("/") + "/recent-activity/"
    
    posts = []
    
    # This is a placeholder for the Playwriter integration.
    # The actual implementation requires:
    #   - Authenticated LinkedIn session (cookies)
    #   - Playwriter browser automation script
    #   - DOM selectors for LinkedIn post elements
    #
    # Current LinkedIn DOM selectors (subject to change):
    #   - Post container: .feed-shared-update-v2
    #   - Post text: .break-words
    #   - Like count: button[aria-label*="like"] span
    #   - Comment count: button[aria-label*="comment"] span
    #   - Repost count: button[aria-label*="repost"] span
    
    print(f"  Would scrape: {activity_url}")
    print(f"  Limit: {limit} posts")
    
    return posts

def categorize_post(text):
    """Categorize a post by content type."""
    text_lower = text.lower()
    
    if any(w in text_lower for w in ["how to", "steps", "step 1", "guide"]):
        return "tutorial"
    elif any(w in text_lower for w in ["i built", "i made", "we shipped", "launched"]):
        return "personal_story"
    elif any(w in text_lower for w in ["opinion", "unpopular", "hot take", "contrarian"]):
        return "opinion"
    elif any(w in text_lower for w in ["breaking", "just announced", "new release"]):
        return "news"
    elif any(w in text_lower for w in ["tool", "app", "platform", "framework"]):
        return "tool_review"
    elif re.search(r'\d+\.', text) and re.search(r'\n', text):
        return "list"
    else:
        return "other"

def analyze_format_performance(scrape_data):
    """Analyze which formats perform best across all scraped posts."""
    format_stats = {}
    
    for post in scrape_data:
        fmt = post.get("format", "text")
        engagement = post.get("likes", 0) + post.get("comments", 0) * 3 + post.get("reposts", 0) * 2
        
        if fmt not in format_stats:
            format_stats[fmt] = {"count": 0, "total_engagement": 0}
        format_stats[fmt]["count"] += 1
        format_stats[fmt]["total_engagement"] += engagement
    
    for fmt in format_stats:
        if format_stats[fmt]["count"] > 0:
            format_stats[fmt]["avg_engagement"] = format_stats[fmt]["total_engagement"] / format_stats[fmt]["count"]
    
    return format_stats

def analyze_topic_trends(scrape_data):
    """Identify trending topics from scraped posts."""
    # Simple keyword extraction for topic clustering
    topic_keywords = {
        "AI Agents": ["agent", "autonomous", "workflow", "automation"],
        "AI Employees": ["employee", "hire", "team", "staff", "assistant"],
        "Prompt Engineering": ["prompt", "instruction", "system prompt"],
        "Small Business AI": ["small business", "smb", "founder", "entrepreneur"],
        "AI Tools": ["claude", "gpt", "gemini", "copilot", "cursor"],
        "Memory/RAG": ["memory", "rag", "context", "retrieval"],
        "MCP/Integration": ["mcp", "integration", "api", "connect"],
        "Content AI": ["content", "writing", "seo", "blog"],
    }
    
    topic_counts = {}
    for post in scrape_data:
        text_lower = post.get("text", "").lower()
        for topic, keywords in topic_keywords.items():
            if any(kw in text_lower for kw in keywords):
                if topic not in topic_counts:
                    topic_counts[topic] = {"count": 0, "total_engagement": 0}
                topic_counts[topic]["count"] += 1
                engagement = post.get("likes", 0) + post.get("comments", 0) * 3
                topic_counts[topic]["total_engagement"] += engagement
    
    return topic_counts

def generate_analysis(scrape_data):
    """Generate analysis markdown from scraped data."""
    format_perf = analyze_format_performance(scrape_data)
    topic_trends = analyze_topic_trends(scrape_data)
    
    md = f"# LinkedIn Competitor Analysis\n"
    md += f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}\n"
    md += f"Posts analyzed: {len(scrape_data)}\n\n"
    
    md += "## Format Performance\n"
    for fmt, stats in sorted(format_perf.items(), key=lambda x: x[1].get("avg_engagement", 0), reverse=True):
        avg = stats.get("avg_engagement", 0)
        md += f"- **{fmt}**: avg engagement {avg:.0f} ({stats['count']} posts)\n"
    
    md += "\n## Topic Trends\n"
    for topic, stats in sorted(topic_trends.items(), key=lambda x: x[1]["total_engagement"], reverse=True):
        md += f"- **{topic}**: {stats['count']} posts, total engagement {stats['total_engagement']}\n"
    
    md += "\n## Recommendations\n"
    md += "- Based on competitor data, focus on formats with highest avg engagement\n"
    md += "- Target topic clusters that competitors cover but with AIwithJai's unique angle\n"
    
    return md

def main():
    limit = int(os.environ.get("SCRAPE_LIMIT", "5"))
    competitors = load_competitors()
    
    all_posts = []
    week_label = get_week_label()
    
    print(f"LinkedIn Competitor Scraper - Week {week_label}")
    print(f"Tracking {len(competitors['competitors'])} competitors")
    print(f"Limit per competitor: {limit} posts")
    print()
    
    for comp in competitors["competitors"]:
        print(f"Scraping: {comp['name']}")
        posts = scrape_competitor_posts(comp["linkedin_url"], limit)
        for post in posts:
            post["competitor"] = comp["name"]
            post["scraped_at"] = datetime.now().isoformat()
        all_posts.extend(posts)
        print(f"  Found {len(posts)} posts")
    
    # Save scrape data
    scrape_file = SCRAPES_DIR / f"{week_label}.json"
    with open(scrape_file, "w") as f:
        json.dump({"week": week_label, "scraped_at": datetime.now().isoformat(), "posts": all_posts}, f, indent=2)
    print(f"\nSaved scrape data to: {scrape_file}")
    
    # Generate analysis
    if all_posts:
        analysis_md = generate_analysis(all_posts)
        analysis_file = ANALYSIS_DIR / "format-performance.md"
        with open(analysis_file, "w") as f:
            f.write(analysis_md)
        print(f"Updated analysis: {analysis_file}")
    else:
        print("\nNo posts scraped. LinkedIn Playwriter integration needs setup.")
        print("To set up LinkedIn scraping:")
        print("1. Install Playwriter: npm install -g @anthropic-ai/playwriter")
        print("2. Authenticate LinkedIn session via Playwriter")
        print("3. Update this script with actual Playwriter commands")
    
    print(f"\nTotal posts scraped: {len(all_posts)}")

if __name__ == "__main__":
    main()
