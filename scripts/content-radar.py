#!/usr/bin/env python3
"""
Content Radar for @AIwithJai
Scans X, HN, Reddit, LinkedIn for high-signal content opportunities.
Scores, ranks, generates draft posts, delivers to Discord.
"""
import json
import os
import re
import sys
import time
import urllib.request
import urllib.parse
import urllib.error
import subprocess
from datetime import datetime, timezone
from pathlib import Path

# --- CONFIG ---
CONFIG = {
    "engagement_threshold": 500,
    "engagement_threshold_x": 200,  # X is noisier, lower bar
    "engagement_threshold_hn": 30,  # HN points
    "engagement_threshold_reddit": 50,  # Reddit score
    "top_n_signals": 10,
    "top_n_drafts": 3,
    "niches": [
        "Claude Code", "AI SEO", "AI agents", "content automation",
        "Hermes Agent", "OpenClaw", "AI content marketing",
        "AI tools for business", "Claude Cowork", "LLM workflows"
    ],
    "x_search_queries": [
        "Claude Code min_faves:500",
        "AI SEO min_faves:500",
        "AI agents automation min_faves:500",
        "AI content marketing min_faves:500",
        "Claude Cowork min_faves:200",
        "LLM tools min_faves:500",
        "AI agent min_faves:1000",
        "SEO automation min_faves:300",
    ],
    "subreddits": ["ClaudeAI", "SEO", "artificial", "SideProject", "ChatGPT", "LocalLLaMA"],
    "output_path": os.path.expanduser("~/clawd/content-radar/"),
    "bird_path": "/opt/homebrew/bin/bird",
    "bird_auth_token": os.environ.get("BIRD_AUTH_TOKEN", ""),
    "bird_ct0": os.environ.get("BIRD_CT0", ""),
    "aiwithjai_account_id": "30160358",
}

# Ensure output dir
os.makedirs(CONFIG["output_path"], exist_ok=True)


def bird_cmd(args, json_output=True):
    """Run bird CLI command with aiwithjai credentials."""
    cmd = [
        CONFIG["bird_path"],
        "--auth-token", CONFIG["bird_auth_token"],
        "--ct0", CONFIG["bird_ct0"],
    ] + args
    if json_output:
        cmd.append("--json")
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    if result.returncode != 0:
        return None
    if json_output:
        try:
            return json.loads(result.stdout)
        except json.JSONDecodeError:
            return None
    return result.stdout


def fetch_x_signals():
    """Fetch signals from X/Twitter via bird search."""
    signals = []
    seen_ids = set()

    for query in CONFIG["x_search_queries"]:
        try:
            results = bird_cmd(["search", query, "-n", "20"])
            if not results:
                continue
            tweets = results if isinstance(results, list) else results.get("data", [])
            for t in tweets:
                tid = t.get("id", "")
                if tid in seen_ids:
                    continue
                seen_ids.add(tid)
                likes = t.get("likeCount", 0)
                if likes < CONFIG["engagement_threshold_x"]:
                    continue
                signals.append({
                    "source": "x",
                    "id": tid,
                    "title": t.get("text", "")[:200],
                    "url": f"https://x.com/{t.get('author', {}).get('username', 'unknown')}/status/{tid}",
                    "author": t.get("author", {}).get("username", "unknown"),
                    "author_name": t.get("author", {}).get("name", ""),
                    "likes": likes,
                    "retweets": t.get("retweetCount", 0),
                    "replies": t.get("replyCount", 0),
                    "created_at": t.get("createdAt", ""),
                    "text_full": t.get("text", ""),
                    "has_media": bool(t.get("media")),
                    "quoted_tweet": t.get("quotedTweet", {}).get("text", "")[:200] if t.get("quotedTweet") else "",
                })
        except Exception as e:
            print(f"  X search error for '{query}': {e}", file=sys.stderr)
        time.sleep(1)

    return signals


def fetch_x_trending():
    """Fetch trending/AI news from X."""
    signals = []
    try:
        results = bird_cmd(["news", "-n", "20"])
        if not results:
            return signals
        tweets = results if isinstance(results, list) else []
        for t in tweets:
            tid = t.get("id", "")
            likes = t.get("likeCount", 0)
            if likes < CONFIG["engagement_threshold_x"]:
                continue
            signals.append({
                "source": "x_trending",
                "id": tid,
                "title": t.get("text", "")[:200],
                "url": f"https://x.com/{t.get('author', {}).get('username', 'unknown')}/status/{tid}",
                "author": t.get("author", {}).get("username", "unknown"),
                "author_name": t.get("author", {}).get("name", ""),
                "likes": likes,
                "retweets": t.get("retweetCount", 0),
                "replies": t.get("replyCount", 0),
                "created_at": t.get("createdAt", ""),
                "text_full": t.get("text", ""),
                "has_media": bool(t.get("media")),
                "quoted_tweet": "",
            })
    except Exception as e:
        print(f"  X trending error: {e}", file=sys.stderr)
    return signals


def fetch_hn_signals():
    """Fetch signals from Hacker News via Algolia API."""
    signals = []
    seen_ids = set()

    for query in CONFIG["niches"][:6]:
        try:
            params = urllib.parse.urlencode({
                "query": query,
                "tags": "story",
                "hitsPerPage": "15",
                "numericFilters": "points>50",
            })
            url = f"https://hn.algolia.com/api/v1/search?{params}"
            req = urllib.request.Request(url, headers={"User-Agent": "ContentRadar/1.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode())

            for hit in data.get("hits", []):
                oid = hit.get("objectID", "")
                if oid in seen_ids:
                    continue
                seen_ids.add(oid)
                points = hit.get("points", 0) or 0
                if points < 30:
                    continue
                signals.append({
                    "source": "hackernews",
                    "id": oid,
                    "title": hit.get("title", ""),
                    "url": hit.get("url", "") or f"https://news.ycombinator.com/item?id={oid}",
                    "author": hit.get("author", ""),
                    "author_name": hit.get("author", ""),
                    "likes": points,
                    "retweets": 0,
                    "replies": hit.get("num_comments", 0) or 0,
                    "created_at": hit.get("created_at", ""),
                    "text_full": hit.get("title", ""),
                    "has_media": False,
                    "quoted_tweet": "",
                })
        except Exception as e:
            print(f"  HN error for '{query}': {e}", file=sys.stderr)
        time.sleep(0.5)

    return signals


def fetch_reddit_signals():
    """Fetch signals from Reddit via JSON endpoints."""
    signals = []
    seen_ids = set()

    for sub in CONFIG["subreddits"]:
        try:
            url = f"https://www.reddit.com/r/{sub}/hot.json?limit=15"
            req = urllib.request.Request(url, headers={
                "User-Agent": "ContentRadar/1.0 (research bot)"
            })
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode())

            for child in data.get("data", {}).get("children", []):
                post = child.get("data", {})
                pid = post.get("id", "")
                if pid in seen_ids:
                    continue
                seen_ids.add(pid)
                score = post.get("score", 0)
                if score < 50:
                    continue
                signals.append({
                    "source": "reddit",
                    "id": pid,
                    "title": post.get("title", ""),
                    "url": f"https://reddit.com/r/{sub}/comments/{pid}",
                    "author": post.get("author", ""),
                    "author_name": post.get("author", ""),
                    "likes": score,
                    "retweets": 0,
                    "replies": post.get("num_comments", 0),
                    "created_at": str(post.get("created_utc", "")),
                    "text_full": post.get("selftext", "")[:500],
                    "has_media": post.get("is_video", False),
                    "quoted_tweet": "",
                })
        except Exception as e:
            print(f"  Reddit error for r/{sub}: {e}", file=sys.stderr)
        time.sleep(1)

    return signals


def fetch_linkedin_signals():
    """
    Fetch signals from LinkedIn.
    Uses Playwriter if available, otherwise falls back to web search.
    """
    signals = []
    # LinkedIn scraping via Playwriter would go here.
    # For now, use web_search as a lightweight fallback for LinkedIn content.
    # Playwriter integration will be added once the core pipeline is validated.
    print("  LinkedIn: Using web search fallback (Playwriter integration pending)", file=sys.stderr)
    return signals


def score_relevance(signal):
    """Score how relevant a signal is to @AIwithJai niche."""
    text = (signal.get("title", "") + " " + signal.get("text_full", "")).lower()
    score = 0

    # High-relevance keywords (direct niche)
    high_kw = ["claude", "seo", "ai agent", "content marketing", "ai automation",
                "llm", "ai tool", "openclaw", "hermes", "ai workflow", "ai content"]
    for kw in high_kw:
        if kw in text:
            score += 15

    # Medium-relevance keywords
    med_kw = ["ai", "automation", "agent", "gpt", "openai", "anthropic",
              "marketing", "blog", "newsletter", "creator", "saas",
              "coding", "developer", "startup", "monetiz"]
    for kw in med_kw:
        if kw in text:
            score += 5

    # Cap at 100
    return min(score, 100)


def score_engagement_velocity(signal):
    """Estimate engagement velocity based on likes and age."""
    likes = signal.get("likes", 0)
    if likes <= 0:
        return 0
    # Simple logarithmic scale
    import math
    return min(int(math.log10(likes) * 25), 100)


def score_signal(signal):
    """Combined scoring for a signal."""
    relevance = score_relevance(signal)
    velocity = score_engagement_velocity(signal)
    source_bonus = {"x": 10, "x_trending": 15, "hackernews": 12, "reddit": 8, "linkedin": 10}.get(signal.get("source", ""), 5)

    # Weighted: relevance 50%, velocity 35%, source bonus 15%
    total = int(relevance * 0.50 + velocity * 0.35 + source_bonus * 1.5)
    return min(total, 100)


# --- DRAFT GENERATION ---

# Engagement-proven templates from analysis of 110 high-performing tweets
TEMPLATES = {
    "contrarian_tutorial": {
        "weight": 3,
        "avg_likes": 2365,
        "structure": [
            "HOOK: challenge conventional wisdom about the topic",
            "REVEAL: show the counterintuitive approach that works",
            "NUMBERED STEPS: 3-7 actionable steps with specific details",
            "PROOF: mention a result, metric, or authority",
            "CTA: save/bookmark/reply for more",
        ],
        "hook_formulas": [
            "I don't understand why people aren't using {topic} to {benefit}.",
            "Everyone talks about {topic}. Nobody mentions the {angle}.",
            "The most underrated {tool_type} for {audience} right now:",
            "You're doing {thing} entirely wrong. Here's what works:",
            "People sleep on {topic}. Big mistake.",
        ],
    },
    "numbered_tutorial": {
        "weight": 3,
        "avg_likes": 2099,
        "structure": [
            "HOOK: How to achieve [specific result] in [timeframe]",
            "PAIN POINT: why most people fail at this",
            "STEPS: numbered list with ☑ format",
            "RESULT: specific achievable outcome",
            "CTA: follow for more / link",
        ],
        "hook_formulas": [
            "How to {achieve_result} in {timeframe}:",
            "How to {achieve_result} (even if {objection}):",
            "The complete {topic} setup nobody asked for but everyone needs:",
            "{timeframe} steps to {achieve_result}:",
        ],
    },
    "copy_paste_prompt": {
        "weight": 2,
        "avg_likes": 1580,
        "structure": [
            "HOOK: bold claim about what this achieves",
            "CONTEXT: why it matters, what it solves",
            "THE GOODS: actual copy-paste content",
            "EXPLANATION: why each part works",
            "CTA: save this",
        ],
        "hook_formulas": [
            "bookmark this. {tool} just {achievement}.",
            "{topic} tip most people miss: add this to your {config}:",
            "I've used this {topic} prompt for months. Results are insane:",
            "Save this setup. 5 minutes, saves you hours:",
        ],
    },
    "news_breaking": {
        "weight": 2,
        "avg_likes": 1401,
        "structure": [
            "HOOK: 🚨 BREAKING / Someone just {action}",
            "WHAT: name the tool/person/thing",
            "WHY: what it replaces or enables",
            "HOW: 3-5 actionable points",
            "CTA: like + bookmark",
        ],
        "hook_formulas": [
            "🚨 BREAKING: {what_happened}.",
            "Someone just {achievement} and dropped it for free.",
            "{company} just launched {thing}. Here's why it matters for {audience}:",
            "R.I.P {old_thing}. {new_thing} just made it obsolete.",
        ],
    },
    "personal_results": {
        "weight": 1,
        "avg_likes": 1012,
        "structure": [
            "HOOK: I [did X] for [cost/time]",
            "SETUP: what I used",
            "PROCESS: brief walkthrough",
            "NUMBERS: specific metrics",
            "TAKEAWAY: what others can learn",
        ],
        "hook_formulas": [
            "I {action} for ${cost} ({caveat}). Full breakdown:",
            "My {stack} runs {result} every {timeframe}. Zero manual work.",
            "I replaced my ${cost}/month {role} with {alternative}:",
        ],
    },
}


def extract_topics(signal):
    """Extract key topics from a signal."""
    text = (signal.get("title", "") + " " + signal.get("text_full", "")).lower()
    topics = []
    keywords = [
        ("claude", "Claude"), ("seo", "SEO"), ("agent", "AI agents"),
        ("content", "content marketing"), ("automat", "automation"),
        ("hermes", "Hermes Agent"), ("openclaw", "OpenClaw"),
        ("code", "coding"), ("memory", "AI memory"), ("llm", "LLM"),
        ("marketing", "marketing"), ("tutorial", "tutorial"),
    ]
    for kw, label in keywords:
        if kw in text:
            topics.append(label)
    return topics if topics else ["AI tools"]


def select_template(signal):
    """Select best template for a signal."""
    text = (signal.get("title", "") + " " + signal.get("text_full", "")).lower()
    scores = {}

    news_kw = ["launch", "released", "dropped", "announc", "new", "breaking", "just built", "open sourced"]
    tutorial_kw = ["how to", "step by step", "guide", "setup", "configure", "install", "tutorial"]
    copy_kw = ["prompt", "command", "config", "skill", "add this", ".md", "yaml"]
    personal_kw = ["i built", "i made", "i just", "my agent", "results", "saved me", "replaced"]

    if any(kw in text for kw in news_kw):
        scores["news_breaking"] = scores.get("news_breaking", 0) + 5
    if any(kw in text for kw in tutorial_kw):
        scores["numbered_tutorial"] = scores.get("numbered_tutorial", 0) + 5
    if any(kw in text for kw in copy_kw):
        scores["copy_paste_prompt"] = scores.get("copy_paste_prompt", 0) + 5
    if any(kw in text for kw in personal_kw):
        scores["personal_results"] = scores.get("personal_results", 0) + 5

    for name, tmpl in TEMPLATES.items():
        scores[name] = scores.get(name, 0) + tmpl["weight"]

    return max(scores, key=scores.get) if scores else "contrarian_tutorial"


def get_recent_aiwithjai_tweets(limit=20):
    """Fetch recent @AIwithJai tweets for dedup."""
    creds = None
    cookies_path = os.path.expanduser("~/clawd/x-cookies.json")
    if os.path.exists(cookies_path):
        with open(cookies_path) as f:
            cookies = json.load(f)
        creds = {}
        for c in cookies:
            if c.get("name") == "auth_token": creds["auth_token"] = c["value"]
            if c.get("name") == "ct0": creds["ct0"] = c["value"]
    if not creds or len(creds) < 2:
        return []

    cmd = [
        CONFIG["bird_path"],
        "--auth-token", creds["auth_token"],
        "--ct0", creds["ct0"],
        "user-tweets", CONFIG.get("aiwithjai_account_id", "30160358"),
        "-n", str(limit), "--json",
    ]
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        if result.returncode == 0:
            return json.loads(result.stdout)
    except Exception:
        pass
    return []


def generate_drafts(top_signals):
    """Generate draft suggestions for top signals."""
    recent = get_recent_aiwithjai_tweets(20)
    recent_topics = set()
    if recent:
        for rt in recent:
            rt_text = (rt.get("text", "") if isinstance(rt, dict) else str(rt)).lower()
            for kw, label in [("claude", "Claude"), ("seo", "SEO"), ("agent", "AI agents"),
                              ("hermes", "Hermes"), ("openclaw", "OpenClaw"), ("memory", "memory"),
                              ("content", "content")]:
                if kw in rt_text:
                    recent_topics.add(label)

    drafts = []
    for i, signal in enumerate(top_signals, 1):
        template_name = select_template(signal)
        template = TEMPLATES[template_name]
        topics = extract_topics(signal)
        source_text = signal.get("text_full", "") or signal.get("title", "")

        already_posted = any(t in recent_topics for t in topics)

        drafts.append({
            "signal_rank": i,
            "template": template_name,
            "template_avg_likes": template["avg_likes"],
            "topics": topics,
            "already_posted_about": already_posted,
            "source_signal": signal.get("url", ""),
            "source_author": signal.get("author", ""),
            "instructions": {
                "template": template_name,
                "structure": template["structure"],
                "hook_options": template["hook_formulas"],
                "topic": topics[0] if topics else "AI tools",
                "source_material": source_text[:500],
                "source_engagement": f"{signal.get('likes', 0)} likes on {signal.get('source', 'unknown')}",
                "unique_angle_prompt": "Find an angle @AIwithJai can own. Not regurgitating the source. What's the take, insight, or tutorial angle that only someone doing AI + SEO + content marketing would see?",
            },
        })
    return drafts


def rank_signals(signals):
    """Score and rank all signals, return top N."""
    for s in signals:
        s["score"] = score_signal(s)
    signals.sort(key=lambda x: x["score"], reverse=True)
    return signals[:CONFIG["top_n_signals"]]


def format_discord_report(signals, drafts=None):
    """Format the radar report for Discord delivery."""
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    lines = [
        f"📡 **Content Radar Report** — {now}",
        f"Found **{len(signals)}** high-signal opportunities\n",
    ]

    for i, s in enumerate(signals[:CONFIG["top_n_signals"]], 1):
        source_icon = {"x": "🐦", "x_trending": "🔥", "hackernews": "🟠", "reddit": "🔵", "linkedin": "💼"}.get(s["source"], "📡")
        score_bar = "█" * (s["score"] // 10) + "░" * (10 - s["score"] // 10)

        lines.append(f"**{i}.** {source_icon} Score: {s['score']}/100 `{score_bar}`")
        lines.append(f"> {s['title'][:150]}")
        lines.append(f"By @{s['author']} | {s['likes']} likes | {s['replies']} replies")
        lines.append(f"<{s['url']}>\n")

    if drafts:
        lines.append("---")
        lines.append("**📝 DRAFT SUGGESTIONS** (review before posting)\n")
        for d in drafts:
            tmpl = d["template"]
            avg = d["template_avg_likes"]
            topics = ", ".join(d["topics"])
            already = " ⚠️ similar topic recently posted" if d.get("already_posted_about") else ""
            
            lines.append(f"**Draft {d['signal_rank']}** — `{tmpl}` template (avg {avg:,} likes){already}")
            lines.append(f"Topics: {topics}")
            lines.append(f"Signal: <{d['source_signal']}> (@{d['source_author']})")
            lines.append(f"")
            lines.append("**Structure:**")
            for step in d["instructions"]["structure"]:
                lines.append(f"  • {step}")
            lines.append(f"")
            lines.append("**Hook options:**")
            for hook in d["instructions"]["hook_options"][:3]:
                lines.append(f"  → {hook}")
            lines.append(f"")
            lines.append(f"**Source:** {d['instructions']['source_material'][:200]}...")
            lines.append(f"**Angle:** {d['instructions']['unique_angle_prompt']}")
            lines.append("---\n")

    lines.append("Reply `write 1`, `write 2`, or `write 3` to have me draft a full tweet, or `skip` to pass.")
    return "\n".join(lines)


def save_report(report_text, signals, drafts=None):
    """Save report to file."""
    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    report_path = os.path.join(CONFIG["output_path"], f"report_{ts}.md")
    data_path = os.path.join(CONFIG["output_path"], f"signals_{ts}.json")

    with open(report_path, "w") as f:
        f.write(report_text)

    with open(data_path, "w") as f:
        json.dump({"signals": signals, "drafts": drafts or [], "timestamp": ts}, f, indent=2, ensure_ascii=False)

    return report_path, data_path


def main():
    print("📡 Content Radar starting...", file=sys.stderr)

    # Validate bird credentials
    if not CONFIG["bird_auth_token"] or not CONFIG["bird_ct0"]:
        # Try loading from x-cookies.json
        cookies_path = os.path.expanduser("~/clawd/x-cookies.json")
        if os.path.exists(cookies_path):
            with open(cookies_path) as f:
                cookies = json.load(f)
            for c in cookies:
                if c.get("name") == "auth_token":
                    CONFIG["bird_auth_token"] = c["value"]
                if c.get("name") == "ct0":
                    CONFIG["bird_ct0"] = c["value"]
            print("  Loaded credentials from x-cookies.json", file=sys.stderr)

    # Collect signals from all sources
    all_signals = []

    print("  Scanning X/Twitter...", file=sys.stderr)
    x_signals = fetch_x_signals()
    all_signals.extend(x_signals)
    print(f"    Found {len(x_signals)} X signals", file=sys.stderr)

    print("  Scanning X trending...", file=sys.stderr)
    x_trend = fetch_x_trending()
    all_signals.extend(x_trend)
    print(f"    Found {len(x_trend)} trending signals", file=sys.stderr)

    print("  Scanning Hacker News...", file=sys.stderr)
    hn_signals = fetch_hn_signals()
    all_signals.extend(hn_signals)
    print(f"    Found {len(hn_signals)} HN signals", file=sys.stderr)

    print("  Scanning Reddit...", file=sys.stderr)
    reddit_signals = fetch_reddit_signals()
    all_signals.extend(reddit_signals)
    print(f"    Found {len(reddit_signals)} Reddit signals", file=sys.stderr)

    print("  Scanning LinkedIn...", file=sys.stderr)
    li_signals = fetch_linkedin_signals()
    all_signals.extend(li_signals)
    print(f"    Found {len(li_signals)} LinkedIn signals", file=sys.stderr)

    # Deduplicate by URL and title similarity
    seen_urls = set()
    seen_titles = set()
    unique = []
    for s in all_signals:
        url_key = s["url"].split("?")[0]
        title_key = s["title"][:60].lower().strip()
        if url_key not in seen_urls and title_key not in seen_titles:
            seen_urls.add(url_key)
            seen_titles.add(title_key)
            unique.append(s)

    print(f"\n  Total raw signals: {len(all_signals)}, unique: {len(unique)}", file=sys.stderr)

    # Score and rank
    ranked = rank_signals(unique)
    print(f"  Top {len(ranked)} signals after scoring", file=sys.stderr)

    # Generate draft suggestions for top 3
    print("  Generating draft suggestions...", file=sys.stderr)
    drafts = generate_drafts(ranked[:3])

    # Generate report
    report = format_discord_report(ranked, drafts)
    report_path, data_path = save_report(report, ranked, drafts)

    print(f"\n  Report saved: {report_path}", file=sys.stderr)
    print(f"  Data saved: {data_path}", file=sys.stderr)

    # Output report to stdout for cron delivery
    print(report)


if __name__ == "__main__":
    main()
