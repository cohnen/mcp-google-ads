#!/usr/bin/env python3
"""
Content Radar Draft Generator for @AIwithJai
Takes top signals and generates draft tweets using proven engagement patterns.
"""
import json
import os
import sys
import subprocess
from datetime import datetime, timezone

CONFIG = {
    "output_path": os.path.expanduser("~/clawd/content-radar/"),
    "top_n": 3,  # Generate drafts for top N signals
    "bird_path": "/opt/homebrew/bin/bird",
    "bird_auth_token": os.environ.get("BIRD_AUTH_TOKEN", ""),
    "bird_ct0": os.environ.get("BIRD_CT0", ""),
    "aiwithjai_account_id": "30160358",
}

# Engagement-proven archetypes from analysis of 110 high-performing tweets
TEMPLATES = {
    "contrarian_tutorial": {
        "weight": 3,  # Higher weight = more likely to be used
        "avg_likes": 2365,
        "structure": [
            "CONTRARIAN HOOK: challenge conventional wisdom about the topic",
            "REVEAL: show the counterintuitive approach that works better",
            "NUMBERED STEPS: 3-7 actionable steps with specific details",
            "PROOF/CREDENTIAL: mention a result, metric, or authority",
            "CTA: save/bookmark/reply keyword for more",
        ],
        "hook_formulas": [
            "I don't understand why people aren't using {topic} to {benefit}.",
            "Everyone talks about {topic}. Nobody mentions {counterintuitive_angle}.",
            "The most underrated {tool_type} for {audience} right now: {tool_name}.",
            "You're {action} entirely wrong. Here's what actually works:",
            "People sleep on {topic}. Big mistake. Here's why:",
        ],
    },
    "copy_paste_prompt": {
        "weight": 2,
        "avg_likes": 1580,
        "structure": [
            "HOOK: bold claim about what the prompt/command achieves",
            "CONTEXT: why this matters, what problem it solves",
            "THE GOODS: actual copy-paste content in quotes or code block",
            "EXPLANATION: brief breakdown of why each part works",
            "CTA: save this, you'll need it",
        ],
        "hook_formulas": [
            "bookmark this immediately. {tool_name} just {achievement}.",
            "{topic} tip most people miss: add this to your {config_file}:",
            "I've been using this {topic} prompt for {timeframe}. Results are insane:",
            "Save this {topic} setup. Takes 5 minutes, saves you {time_saved}:",
            "Drop this into your {tool}: {one_liner_result}",
        ],
    },
    "numbered_tutorial": {
        "weight": 3,
        "avg_likes": 2099,
        "structure": [
            "TITLE HOOK: How to [achieve specific result] in [timeframe]",
            "PAIN POINT: why most people fail at this",
            "STEPS: numbered list with ☑ or 1. 2. 3. format",
            "RESULT: specific outcome achievable",
            "CTA: follow for more / link to full guide",
        ],
        "hook_formulas": [
            "How to {achieve_result} in {timeframe}:",
            "How to {achieve_result} (even if {objection}):",
            "{timeframe} steps to {achieve_result}:",
            "The complete guide to {topic} nobody asked for but everyone needs:",
        ],
    },
    "news_breaking": {
        "weight": 2,
        "avg_likes": 1401,
        "structure": [
            "NEWS HOOK: 🚨 BREAKING / Someone just {action}",
            "WHAT IT IS: name the tool/person/thing",
            "WHY IT MATTERS: what it replaces or enables",
            "HOW TO USE IT: 3-5 quick actionable points",
            "CTA: like + bookmark / reply for link",
        ],
        "hook_formulas": [
            "🚨 BREAKING: {description_of_what_happened}.",
            "Someone just {achievement} and dropped it for free.",
            "{person/company} just launched {thing}. Here's why it changes everything for {audience}:",
            "R.I.P {old_thing}. {new_thing} just made it obsolete.",
        ],
    },
    "personal_results": {
        "weight": 1,
        "avg_likes": 1012,
        "structure": [
            "RESULT HOOK: I [did something specific] for [cost/time]",
            "THE SETUP: what I used / what I did",
            "THE PROCESS: brief walkthrough of steps",
            "THE NUMBERS: specific metrics, results, costs",
            "TAKEAWAY: what others can learn from this",
        ],
        "hook_formulas": [
            "I {action} for ${cost} ({caveat}). Here's the full breakdown:",
            "My {tool_stack} runs {result} every {timeframe}. Zero manual work.",
            "I just replaced my ${cost}/month {role} with {alternative}. Here's how:",
            "Last {timeframe} I {action}. The results were {reaction}:",
        ],
    },
}


def get_recent_aiwithjai_tweets(limit=20):
    """Fetch recent @AIwithJai tweets to avoid repeating topics."""
    creds = _load_creds()
    if not creds:
        return []
    cmd = [
        CONFIG["bird_path"],
        "--auth-token", creds["auth_token"],
        "--ct0", creds["ct0"],
        "user-tweets", CONFIG["aiwithjai_account_id"],
        "-n", str(limit), "--json",
    ]
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        if result.returncode == 0:
            return json.loads(result.stdout)
    except Exception:
        pass
    return []


def _load_creds():
    if CONFIG["bird_auth_token"] and CONFIG["bird_ct0"]:
        return {"auth_token": CONFIG["bird_auth_token"], "ct0": CONFIG["bird_ct0"]}
    cookies_path = os.path.expanduser("~/clawd/x-cookies.json")
    if os.path.exists(cookies_path):
        with open(cookies_path) as f:
            cookies = json.load(f)
        creds = {}
        for c in cookies:
            if c.get("name") == "auth_token":
                creds["auth_token"] = c["value"]
            if c.get("name") == "ct0":
                creds["ct0"] = c["value"]
        if len(creds) == 2:
            CONFIG["bird_auth_token"] = creds["auth_token"]
            CONFIG["bird_ct0"] = creds["ct0"]
            return creds
    return None


def extract_topic_angles(signal):
    """Extract key topic angles from a signal for template filling."""
    text = (signal.get("title", "") + " " + signal.get("text_full", "")).lower()
    
    # Detect what this signal is about
    topics = []
    if "claude" in text:
        topics.append("Claude")
    if "seo" in text or "search" in text:
        topics.append("SEO")
    if "agent" in text or "agentic" in text:
        topics.append("AI agents")
    if "content" in text:
        topics.append("content marketing")
    if "automation" in text or "automate" in text:
        topics.append("automation")
    if "hermes" in text:
        topics.append("Hermes Agent")
    if "openclaw" in text:
        topics.append("OpenClaw")
    if "code" in text:
        topics.append("coding")
    if "memory" in text:
        topics.append("AI memory")
    
    return topics if topics else ["AI tools"]


def select_template(signal):
    """Select the best template for a signal based on its content."""
    text = (signal.get("title", "") + " " + signal.get("text_full", "")).lower()
    
    # Score each template for fit
    scores = {}
    
    # News/breaking: if the signal is about a new tool, launch, or announcement
    news_signals = ["launch", "released", "dropped", "announc", "new", "breaking", "just built", "open sourced"]
    if any(kw in text for kw in news_signals):
        scores["news_breaking"] = scores.get("news_breaking", 0) + 5
    
    # Tutorial: if the signal has how-to, steps, guide content
    tutorial_signals = ["how to", "step by step", "guide", "setup", "configure", "install", "tutorial"]
    if any(kw in text for kw in tutorial_signals):
        scores["numbered_tutorial"] = scores.get("numbered_tutorial", 0) + 5
    
    # Copy-paste: if the signal has code, prompts, configs
    copy_signals = ["prompt", "command", "config", "skill", "add this", ".md", "yaml"]
    if any(kw in text for kw in copy_signals):
        scores["copy_paste_prompt"] = scores.get("copy_paste_prompt", 0) + 5
    
    # Personal results: if the signal is about someone's personal experience
    personal_signals = ["i built", "i made", "i just", "my agent", "results", "saved me", "replaced"]
    if any(kw in text for kw in personal_signals):
        scores["personal_results"] = scores.get("personal_results", 0) + 5
    
    # Add weight bias
    for name, tmpl in TEMPLATES.items():
        scores[name] = scores.get(name, 0) + tmpl["weight"]
    
    # Pick highest scoring
    if scores:
        best = max(scores, key=scores.get)
        return best
    
    # Default to contrarian_tutorial (highest avg engagement)
    return "contrarian_tutorial"


def generate_draft_for_signal(signal, signal_rank, recent_tweets=None):
    """Generate a draft tweet for a signal using the best matching template."""
    template_name = select_template(signal)
    template = TEMPLATES[template_name]
    topics = extract_topic_angles(signal)
    
    # Build context for the draft
    source_text = signal.get("text_full", "") or signal.get("title", "")
    source_title = signal.get("title", "")
    source_url = signal.get("url", "")
    source_author = signal.get("author", "")
    source_likes = signal.get("likes", 0)
    main_topic = topics[0] if topics else "AI tools"
    
    # Check if @AIwithJai recently posted about similar topic
    already_posted = False
    if recent_tweets:
        for rt in recent_tweets:
            rt_text = rt.get("text", "").lower() if isinstance(rt, dict) else str(rt).lower()
            for topic in topics:
                if topic.lower() in rt_text:
                    already_posted = True
                    break
    
    # Build the draft using template structure
    draft = {
        "signal_rank": signal_rank,
        "template": template_name,
        "template_avg_likes": template["avg_likes"],
        "topics": topics,
        "already_posted_about": already_posted,
        "source_signal": source_url,
        "source_author": source_author,
    }
    
    # Generate the actual tweet text based on template
    # We provide the structure and context; the actual creative writing
    # would be done by the LLM when this is called from the cron job
    draft["instructions"] = {
        "template": template_name,
        "structure": template["structure"],
        "hook_options": template["hook_formulas"],
        "topic": main_topic,
        "source_material": source_text[:500],
        "source_engagement": f"{source_likes} likes on {signal.get('source', 'unknown')}",
        "unique_angle_prompt": f"Find an angle that @AIwithJai can own. Not regurgitating the source. What's the take, insight, or tutorial angle that only someone doing AI + SEO + content marketing would see?",
        "avoid_topics": [t for t in topics] if already_posted else [],
    }
    
    return draft


def format_draft_report(drafts, signals):
    """Format drafts into a Discord-ready report with generation instructions."""
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    lines = [
        f"📝 **Content Radar — Draft Suggestions** — {now}",
        f"Based on top {len(drafts)} signals from latest scan\n",
    ]
    
    for i, d in enumerate(drafts, 1):
        template = d["template"]
        avg = d["template_avg_likes"]
        topics = ", ".join(d["topics"])
        src = d["source_signal"]
        author = d["source_author"]
        already = " ⚠️ RECENTLY POSTED" if d["already_posted_about"] else ""
        
        lines.append(f"**Draft {i}** — `{template}` template (avg {avg:,} likes){already}")
        lines.append(f"Topics: {topics}")
        lines.append(f"Signal: {src} (@{author})")
        lines.append(f"")
        
        # Structure guidance
        lines.append("**Structure to follow:**")
        for step in d["instructions"]["structure"]:
            lines.append(f"  {step}")
        
        lines.append(f"")
        lines.append("**Hook options (pick one):**")
        for hook in d["instructions"]["hook_options"][:3]:
            lines.append(f"  → {hook}")
        
        lines.append(f"")
        lines.append(f"**Source material:** {d['instructions']['source_material'][:200]}...")
        lines.append(f"**Engagement proof:** {d['instructions']['source_engagement']}")
        lines.append(f"**Key instruction:** {d['instructions']['unique_angle_prompt']}")
        lines.append("---\n")
    
    lines.append("Review these and tell me to write, edit, or skip any draft.")
    return "\n".join(lines)


def main():
    # Load latest signals
    output_path = CONFIG["output_path"]
    signal_files = sorted([f for f in os.listdir(output_path) if f.startswith("signals_")])
    if not signal_files:
        print("No signal data found. Run content-radar.py first.", file=sys.stderr)
        sys.exit(1)
    
    latest_signals_file = os.path.join(output_path, signal_files[-1])
    with open(latest_signals_file) as f:
        data = json.load(f)
    
    signals = data.get("signals", [])
    if not signals:
        print("No signals in data file.", file=sys.stderr)
        sys.exit(1)
    
    print(f"Loaded {len(signals)} signals from {signal_files[-1]}", file=sys.stderr)
    
    # Get recent @AIwithJai tweets for dedup
    print("Fetching recent @AIwithJai tweets for dedup...", file=sys.stderr)
    recent = get_recent_aiwithjai_tweets(20)
    if recent:
        print(f"  Found {len(recent)} recent tweets", file=sys.stderr)
    else:
        print("  Could not fetch recent tweets (continuing without dedup)", file=sys.stderr)
    
    # Generate drafts for top N signals
    drafts = []
    for i, signal in enumerate(signals[:CONFIG["top_n"]], 1):
        draft = generate_draft_for_signal(signal, i, recent)
        drafts.append(draft)
        print(f"  Draft {i}: {draft['template']} template for topics {draft['topics']}", file=sys.stderr)
    
    # Format and save
    report = format_draft_report(drafts, signals)
    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    draft_path = os.path.join(output_path, f"drafts_{ts}.md")
    with open(draft_path, "w") as f:
        f.write(report)
    
    # Save structured data
    draft_data_path = os.path.join(output_path, f"draft_data_{ts}.json")
    with open(draft_data_path, "w") as f:
        json.dump(drafts, f, indent=2, ensure_ascii=False)
    
    print(f"\n  Drafts saved: {draft_path}", file=sys.stderr)
    print(report)


if __name__ == "__main__":
    main()
