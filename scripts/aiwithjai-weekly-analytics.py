#!/usr/bin/env python3
"""Weekly analytics feedback loop for @AIwithJai.

Fetches recent @AIwithJai tweets with Bird, classifies them into the
AIwithJai content taxonomy, and writes a markdown report plus JSON snapshot.

Revenue attribution:
- UTM link detection in tweet text
- Stripe payment lookup (when STRIPE_API_KEY is set)
- Calendly booking lookup (when CALENDLY_TOKEN is set)

Rolling comparison:
- Compares current window vs prior 21-day baseline with deltas

Safe behavior:
- read-only X access via `bird user-tweets`
- no posting, replying, deleting, liking, or external writes
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
from collections import Counter, defaultdict
from dataclasses import dataclass, asdict, field
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from statistics import median
from typing import Any

ROOT = Path("/Users/clawdbot/clawd")
OUT_ROOT = ROOT / "businesses" / "aiwithjai" / "analytics"
SNAPSHOT_DIR = OUT_ROOT / "snapshots"
REPORT_DIR = OUT_ROOT / "reports"
CONTENT_QUEUE_DIR = ROOT / "businesses" / "aiwithjai" / "content" / "queues"
HOOK_INTEL_DIR = ROOT / "businesses" / "aiwithjai" / "content-systems"
SHARED_HOOK_DIR = Path("/Users/Shared/clawd/newsletter/brands/ai.withjai/content/06-analytics")
BIRD = "/opt/homebrew/bin/bird"
ACCOUNT = "AIwithJai"

PAIN_RULES: list[tuple[str, list[str]]] = [
    ("tool_overload", ["tool", "tools", "bookmarks", "tabs", "app", "apps", "saas"]),
    ("manual_loops", ["copy", "pasting", "data entry", "manual", "between apps", "spreadsheet"]),
    ("founder_router", ["router", "decision", "decisions", "operator", "founder", "desk"]),
    ("unfinished_workflow", ["workflow", "unfinished", "wired", "wiring", "pipeline", "last 30"]),
    ("proof_test", ["demo", "friday", "48", "test", "experiment", "live"]),
    ("context_bloat", ["context", "config", "prompt", "instructions", "memory", "forget"]),
    ("template_confusion", ["template", "templates", "skills", "defaults", "starter pack"]),
    ("expensive_mistake", ["runaway", "wrong", "cost", "overrun", "security", "dry run", "broken"]),
    ("agent_lifestyle", ["ai employee", "ai employees", "ai worker", "monday", "hiring ai", "automate"]),
    ("market_signal", ["trend", "shift", "everyone is", "nobody", "the future", "new normal"]),
    ("vertical_law", ["law", "legal", "billable", "case", "client intake"]),
    ("vertical_real_estate", ["real estate", "showing", "listing", "lead goes cold", "offer"]),
]

PATTERN_RULES: list[tuple[str, list[str]]] = [
    ("direct_value", ["here is", "checklist", "prompt", "save", "use this", "exact"]),
    ("pain_pill", ["$", "cost", "year", "month", "leaking", "bleeding", "line item"]),
    ("contrarian", ["rarely the problem", "wrong", "stop", "do not", "don't", "instead"]),
    ("first_person", ["i ", "my ", "we ", "i've", "i watched", "i built"]),
    ("warning", ["danger", "warning", "costs more", "wrong", "break", "fails"]),
    ("identity", ["founder", "operator", "employee", "job", "business"]),
    ("experiment", ["test", "experiment", "48", "friday", "try"]),
    ("curiosity", ["the thing", "secret", "nobody", "hidden", "rarely"]),
]

CTA_RULES: list[tuple[str, list[str]]] = [
    ("reply_link", ["link", "↓", "ai.withjai.com", "audit/"]),
    ("lead_magnet", ["checklist", "download", "free"]),
    ("offer", ["$999", "setup", "live in 48", "by thursday", "ai employee"]),
    ("conversation", ["reply", "dm", "tell me", "comment"]),
]


@dataclass
class TweetMetric:
    id: str
    url: str
    created_at: str
    text: str
    hook: str
    likes: int
    replies: int
    reposts: int
    engagement: int
    pain_angle: str
    hook_pattern: str
    cta_type: str
    lesson: str
    utm_source: str = ""
    utm_medium: str = ""
    utm_campaign: str = ""
    utm_content: str = ""
    has_cta_link: bool = False
    revenue_usd: float = 0.0
    revenue_source: str = ""


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Collect @AIwithJai weekly content analytics")
    parser.add_argument("--days", type=int, default=14, help="Analyze tweets from the last N days")
    parser.add_argument("--limit", type=int, default=80, help="Number of recent tweets to fetch")
    parser.add_argument("--account", default=ACCOUNT, help="X handle to fetch")
    parser.add_argument("--baseline-days", type=int, default=21, help="Rolling baseline window in days (default 21)")
    return parser.parse_args()


def parse_bird_json(output: str) -> list[dict[str, Any]]:
    """Bird may print info lines before JSON and may return either list or {tweets: list}."""
    text = output.strip()
    if text.startswith("{"):
        parsed = json.loads(text)
        if isinstance(parsed, dict) and isinstance(parsed.get("tweets"), list):
            return parsed["tweets"]
        if isinstance(parsed, dict) and isinstance(parsed.get("data"), list):
            return parsed["data"]
        raise ValueError("Bird JSON object did not contain tweets/data list")

    candidates = [
        output.find("\n[\n {"),
        output.find("\n[\r\n {"),
        output.find("\n[]"),
    ]
    candidates = [idx + 1 for idx in candidates if idx >= 0]
    if not candidates and output.lstrip().startswith("["):
        candidates = [len(output) - len(output.lstrip())]
    if not candidates:
        preview = output[:300].replace("\n", "\\n")
        raise ValueError(f"Could not find JSON array in bird output. Preview: {preview}")
    parsed = json.loads(output[min(candidates):])
    if isinstance(parsed, dict) and isinstance(parsed.get("tweets"), list):
        return parsed["tweets"]
    return parsed


def fetch_tweets(account: str, limit: int) -> list[dict[str, Any]]:
    env = os.environ.copy()
    env["PATH"] = "/opt/homebrew/bin:/Users/clawdbot/.npm-global/bin:/Users/clawdbot/.bun/bin:" + env.get("PATH", "")
    cmd = [BIRD, "user-tweets", account, "-n", str(limit), "--json", "--plain"]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=60, env=env)
    if result.returncode != 0:
        raise RuntimeError(result.stderr or result.stdout or "bird user-tweets failed")
    return parse_bird_json(result.stdout)


def parse_created_at(value: str) -> datetime | None:
    if not value:
        return None
    try:
        return parsedate_to_datetime(value).astimezone(timezone.utc)
    except Exception:
        try:
            return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(timezone.utc)
        except Exception:
            return None


def first_line(text: str) -> str:
    for line in text.splitlines():
        clean = line.strip()
        if clean:
            return clean[:220]
    return ""


def classify(text: str, rules: list[tuple[str, list[str]]], default: str) -> str:
    lower = text.lower()
    scores: Counter[str] = Counter()
    for tag, keywords in rules:
        for keyword in keywords:
            if keyword in lower:
                scores[tag] += 1
    if not scores:
        return default
    return scores.most_common(1)[0][0]


def classify_cta(text: str) -> str:
    lower = text.lower()
    scores: Counter[str] = Counter()
    for tag, keywords in CTA_RULES:
        for keyword in keywords:
            if keyword in lower:
                scores[tag] += 1
    if not scores:
        return "none"
    if scores["offer"]:
        return "offer"
    return scores.most_common(1)[0][0]


def lesson_for(tweet: TweetMetric, median_engagement: float) -> str:
    if median_engagement <= 0:
        median_engagement = 1
    ratio = tweet.engagement / median_engagement
    if ratio >= 2 and tweet.replies > 0:
        return "double down: strong engagement plus replies"
    if ratio >= 2:
        return "double down: hook/angle beat median"
    if tweet.replies > 0 and tweet.likes <= median_engagement:
        return "split: replies suggest a sub-point may be stronger than the hook"
    if ratio < 0.5:
        return "revise or kill: below half median"
    return "keep testing: around median"


# ---------------------------------------------------------------------------
# UTM parsing
# ---------------------------------------------------------------------------

def parse_utm(text: str) -> tuple[str, str, str, str, bool]:
    """Extract UTM params from URLs in tweet text. Returns (source, medium, campaign, content, has_cta_link)."""
    utm_source = utm_medium = utm_campaign = utm_content = ""
    has_cta = False

    url_pattern = re.compile(r'https?://[^\s)]+')
    utm_re = re.compile(r'[?&]utm_(\w+)=([^\s&]+)')

    for url in url_pattern.findall(text):
        if "ai.withjai.com" in url or "audit/" in url or "utm_" in url:
            has_cta = True
        for key, val in utm_re.findall(url):
            key_lower = key.lower()
            if key_lower == "source":
                utm_source = val
            elif key_lower == "medium":
                utm_medium = val
            elif key_lower == "campaign":
                utm_campaign = val
            elif key_lower == "content":
                utm_content = val

    return utm_source, utm_medium, utm_campaign, utm_content, has_cta


# ---------------------------------------------------------------------------
# Revenue attribution: Stripe
# ---------------------------------------------------------------------------

def fetch_stripe_payments(days: int) -> dict[str, int]:
    """Fetch Stripe payments with UTM content metadata. Returns {utm_content: amount_cents}."""
    if not os.environ.get("STRIPE_API_KEY"):
        return {}

    try:
        since = int((datetime.now(timezone.utc) - timedelta(days=days)).timestamp())
        cmd = [
            "/opt/homebrew/bin/stripe", "payments", "list",
            "--created[gte]", str(since),
            "--limit", "100",
            "--format", "json",
        ]
        env = os.environ.copy()
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30, env=env)
        if result.returncode != 0:
            return {}

        data = json.loads(result.stdout)
        payments: dict[str, int] = defaultdict(int)
        for charge in data.get("data", []):
            metadata = charge.get("metadata", {})
            uc = metadata.get("utm_content", "")
            amount = charge.get("amount", 0)
            if uc and amount:
                payments[uc] += amount
        return dict(payments)
    except Exception:
        return {}


# ---------------------------------------------------------------------------
# Revenue attribution: Calendly
# ---------------------------------------------------------------------------

def fetch_calendly_bookings(days: int) -> dict[str, int]:
    """Fetch Calendly bookings with UTM content. Returns {utm_content: booking_count}."""
    token = os.environ.get("CALENDLY_TOKEN")
    if not token:
        return {}

    try:
        since = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
        cmd = [
            "curl", "-s", "-H", f"Authorization: Bearer {token}",
            f"https://api.calendly.com/scheduled_events?min_start_time={since}&status=active",
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        if result.returncode != 0:
            return {}

        data = json.loads(result.stdout)
        bookings: dict[str, int] = defaultdict(int)
        for event in data.get("collection", []):
            tracking = event.get("tracking", {})
            uc = tracking.get("utm_content", "")
            if uc:
                bookings[uc] += 1
        return dict(bookings)
    except Exception:
        return {}


def _revenue_by_campaign(rows: list[TweetMetric]) -> dict[str, float]:
    """Aggregate revenue by UTM campaign."""
    by_cam: dict[str, float] = defaultdict(float)
    for r in rows:
        if r.revenue_usd > 0 and r.utm_campaign:
            by_cam[r.utm_campaign] += r.revenue_usd
    return dict(by_cam)


# ---------------------------------------------------------------------------
# Build metrics
# ---------------------------------------------------------------------------

def build_metrics(raw: list[dict[str, Any]], days: int, account: str) -> list[TweetMetric]:
    now = datetime.now(timezone.utc)
    rows: list[TweetMetric] = []
    for item in raw:
        created = parse_created_at(item.get("createdAt", ""))
        if not created:
            continue
        age_days = (now - created).total_seconds() / 86400
        if age_days > days:
            continue
        text = item.get("text", "") or ""
        if not text.strip():
            continue
        tid = str(item.get("id", ""))
        likes = int(item.get("likeCount") or 0)
        replies = int(item.get("replyCount") or 0)
        reposts = int(item.get("retweetCount") or 0)
        engagement = likes + (2 * replies) + (2 * reposts)

        utm_src, utm_med, utm_cam, utm_con, has_cta = parse_utm(text)

        rows.append(TweetMetric(
            id=tid,
            url=f"https://x.com/{account}/status/{tid}",
            created_at=created.isoformat(),
            text=text,
            hook=first_line(text),
            likes=likes,
            replies=replies,
            reposts=reposts,
            engagement=engagement,
            pain_angle=classify(text, PAIN_RULES, "unclassified"),
            hook_pattern=classify(text, PATTERN_RULES, "unclassified"),
            cta_type=classify_cta(text),
            lesson="",
            utm_source=utm_src,
            utm_medium=utm_med,
            utm_campaign=utm_cam,
            utm_content=utm_con,
            has_cta_link=has_cta,
        ))

    # Revenue attribution
    stripe_payments = fetch_stripe_payments(days)
    calendly_bookings = fetch_calendly_bookings(days)

    for row in rows:
        if row.id in stripe_payments:
            row.revenue_usd += stripe_payments[row.id] / 100.0
            row.revenue_source = "stripe"
        if row.id in calendly_bookings:
            row.revenue_usd += 999.0 * calendly_bookings[row.id]
            row.revenue_source = row.revenue_source or "calendly"

    med = median([r.engagement for r in rows]) if rows else 0
    for row in rows:
        row.lesson = lesson_for(row, med)
    rows.sort(key=lambda r: (r.engagement, r.likes), reverse=True)
    return rows


# ---------------------------------------------------------------------------
# Rolling comparison
# ---------------------------------------------------------------------------

def load_prior_snapshots(baseline_days: int) -> list[dict[str, Any]]:
    """Load the most recent snapshot from within the baseline window."""
    if not SNAPSHOT_DIR.exists():
        return []

    cutoff = datetime.now(timezone.utc) - timedelta(days=baseline_days)
    best_path = None
    best_time = None

    for p in SNAPSHOT_DIR.glob("x_metrics_*.json"):
        # Parse timestamp from filename: x_metrics_20260517_183152.json
        ts_match = re.search(r"(\d{8}_\d{6})", p.name)
        if not ts_match:
            continue
        ts_str = ts_match.group(1)
        try:
            ts = datetime.strptime(ts_str, "%Y%m%d_%H%M%S").replace(tzinfo=timezone.utc)
        except ValueError:
            continue
        if ts < cutoff:
            continue
        if best_time is None or ts > best_time:
            best_time = ts
            best_path = p

    if best_path is None:
        return []

    try:
        with open(best_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []


def compute_rolling_deltas(
    current_rows: list[TweetMetric],
    prior_data: list[dict[str, Any]],
) -> dict[str, Any]:
    """Compare current window metrics vs prior baseline snapshot."""
    if not prior_data:
        return {"available": False, "reason": "No prior snapshot within baseline window"}

    # Aggregate current
    cur_engagements = [r.engagement for r in current_rows]
    cur_med = median(cur_engagements) if cur_engagements else 0
    cur_avg = (sum(cur_engagements) / len(cur_engagements)) if cur_engagements else 0
    cur_total = sum(cur_engagements)
    cur_posts = len(current_rows)

    # Pain angle averages
    cur_pain: dict[str, list[int]] = defaultdict(list)
    for r in current_rows:
        cur_pain[r.pain_angle].append(r.engagement)
    cur_pain_avg = {k: sum(v) / len(v) for k, v in cur_pain.items()}

    # Aggregate prior
    prior_engagements = [p.get("engagement", 0) for p in prior_data if "engagement" in p]
    prior_med = median(prior_engagements) if prior_engagements else 0
    prior_avg = (sum(prior_engagements) / len(prior_engagements)) if prior_engagements else 0
    prior_total = sum(prior_engagements)
    prior_posts = len(prior_data)

    prior_pain: dict[str, list[int]] = defaultdict(list)
    for p in prior_data:
        pa = p.get("pain_angle", "unclassified")
        eng = p.get("engagement", 0)
        prior_pain[pa].append(eng)
    prior_pain_avg = {k: sum(v) / len(v) for k, v in prior_pain.items()}

    def delta(cur, prev):
        if prev == 0:
            return "N/A" if cur == 0 else "+∞"
        pct = ((cur - prev) / prev) * 100
        sign = "+" if pct >= 0 else ""
        return f"{sign}{pct:.0f}%"

    pain_deltas = {}
    all_pains = set(list(cur_pain_avg.keys()) + list(prior_pain_avg.keys()))
    for pa in all_pains:
        c = cur_pain_avg.get(pa, 0)
        p = prior_pain_avg.get(pa, 0)
        pain_deltas[pa] = {"current_avg": c, "prior_avg": p, "delta": delta(c, p)}

    # Find biggest movers
    biggest_up = max(pain_deltas.items(), key=lambda x: float("inf") if x[1]["delta"] == "+∞" else (float(x[1]["delta"].replace("+", "").replace("%", "")) if x[1]["delta"] not in ("N/A",) else float("-inf")), default=None)
    biggest_down = min(pain_deltas.items(), key=lambda x: float("-inf") if x[1]["delta"] == "-∞" else (float(x[1]["delta"].replace("+", "").replace("%", "")) if x[1]["delta"] not in ("N/A",) else float("inf")), default=None)

    return {
        "available": True,
        "current_posts": cur_posts,
        "prior_posts": prior_posts,
        "metrics": {
            "median_engagement": {"current": cur_med, "prior": prior_med, "delta": delta(cur_med, prior_med)},
            "avg_engagement": {"current": cur_avg, "prior": prior_avg, "delta": delta(cur_avg, prior_avg)},
            "total_engagement": {"current": cur_total, "prior": prior_total, "delta": delta(cur_total, prior_total)},
            "post_count": {"current": cur_posts, "prior": prior_posts, "delta": delta(cur_posts, prior_posts)},
        },
        "pain_deltas": pain_deltas,
        "biggest_up": biggest_up,
        "biggest_down": biggest_down,
    }


# ---------------------------------------------------------------------------
# Report formatting
# ---------------------------------------------------------------------------

def top_counter(rows: list[TweetMetric], attr: str) -> list[tuple[str, int, float]]:
    grouped: dict[str, list[int]] = defaultdict(list)
    for r in rows:
        grouped[getattr(r, attr)].append(r.engagement)
    out = []
    for tag, values in grouped.items():
        out.append((tag, len(values), sum(values) / len(values)))
    return sorted(out, key=lambda x: x[2], reverse=True)


def md_table(rows: list[TweetMetric], limit: int = 10) -> str:
    lines = ["| Rank | Hook | Pain | Pattern | CTA | Likes | Replies | Reposts | Lesson | URL |",
             "|---:|---|---|---|---|---:|---:|---:|---|---|"]
    for i, r in enumerate(rows[:limit], 1):
        hook = r.hook.replace("|", "\\|")[:90]
        lines.append(f"| {i} | {hook} | `{r.pain_angle}` | `{r.hook_pattern}` | `{r.cta_type}` | {r.likes} | {r.replies} | {r.reposts} | {r.lesson} | [tweet]({r.url}) |")
    return "\n".join(lines)


def format_report(
    rows: list[TweetMetric],
    days: int,
    account: str,
    rolling: dict[str, Any] | None = None,
) -> str:
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    engagements = [r.engagement for r in rows]
    med_eng = median(engagements) if engagements else 0
    pain_rank = top_counter(rows, "pain_angle")
    pattern_rank = top_counter(rows, "hook_pattern")
    cta_rank = top_counter(rows, "cta_type")
    best_pain = pain_rank[0][0] if pain_rank else "n/a"
    best_pattern = pattern_rank[0][0] if pattern_rank else "n/a"
    best_cta = cta_rank[0][0] if cta_rank else "n/a"

    low = [r for r in rows if r.engagement < (med_eng * 0.5 if med_eng else 1)]
    double = [r for r in rows if "double down" in r.lesson]
    revise = [r for r in rows if "revise" in r.lesson]
    split = [r for r in rows if "split" in r.lesson]

    # Revenue stats
    cta_posts = [r for r in rows if r.has_cta_link]
    utm_posts = [r for r in cta_posts if r.utm_source]
    rev_rows = [r for r in rows if r.revenue_usd > 0]
    total_rev = sum(r.revenue_usd for r in rows)
    stripe_connected = any(r.revenue_source == "stripe" for r in rows)
    calendly_connected = any(r.revenue_source == "calendly" for r in rows)

    lines = [
        f"# AIwithJai Weekly Content Analytics - {now}",
        "",
        "## Summary",
        f"- Account: @{account}",
        f"- Window: last {days} days",
        f"- Posts analyzed: {len(rows)}",
        f"- Median weighted engagement: {med_eng}",
        f"- Best pain angle by average engagement: `{best_pain}`",
        f"- Best hook pattern by average engagement: `{best_pattern}`",
        f"- Best CTA type by average engagement: `{best_cta}`",
        f"- Revenue attribution: UTM detection active. Stripe/Calendly attribution ready when connected.",
        "",
        "Weighted engagement = likes + 2×replies + 2×reposts. Replies and reposts count more than passive likes.",
        "",
    ]

    # Rolling comparison section
    if rolling and rolling.get("available"):
        m = rolling["metrics"]
        lines.extend([
            "## Rolling Comparison (vs prior baseline)",
            f"| Metric | Current ({days}d) | Prior baseline | Delta |",
            "|---|---:|---:|---|",
            f"| Median engagement | {m['median_engagement']['current']:.1f} | {m['median_engagement']['prior']:.1f} | {m['median_engagement']['delta']} |",
            f"| Avg engagement | {m['avg_engagement']['current']:.1f} | {m['avg_engagement']['prior']:.1f} | {m['avg_engagement']['delta']} |",
            f"| Total engagement | {m['total_engagement']['current']} | {m['total_engagement']['prior']} | {m['total_engagement']['delta']} |",
            f"| Post count | {m['post_count']['current']} | {m['post_count']['prior']} | {m['post_count']['delta']} |",
            "",
            "### Pain angle movement",
            "| Pain | Current avg | Prior avg | Delta |",
            "|---|---:|---:|---|",
        ])
        for pa, d in sorted(rolling["pain_deltas"].items(), key=lambda x: x[1]["current_avg"], reverse=True):
            lines.append(f"| `{pa}` | {d['current_avg']:.1f} | {d['prior_avg']:.1f} | {d['delta']} |")
        if rolling.get("biggest_up") and rolling["biggest_up"][1]["delta"] not in ("N/A",):
            bu = rolling["biggest_up"]
            lines.append(f"\n**Biggest gainer**: `{bu[0]}` ({bu[1]['delta']})")
        if rolling.get("biggest_down") and rolling["biggest_down"][1]["delta"] not in ("N/A",):
            bd = rolling["biggest_down"]
            lines.append(f"**Biggest decliner**: `{bd[0]}` ({bd[1]['delta']})")
        lines.append("")

    lines.extend([
        "## Top posts",
        md_table(rows, 10) if rows else "No posts found.",
        "",
        "## Group performance",
        "",
        "### Pain angles",
        "| Pain | Posts | Avg weighted engagement |",
        "|---|---:|---:|",
    ])
    for tag, count, avg in pain_rank:
        lines.append(f"| `{tag}` | {count} | {avg:.1f} |")
    lines.extend(["", "### Hook patterns", "| Pattern | Posts | Avg weighted engagement |", "|---|---:|---:|"])
    for tag, count, avg in pattern_rank:
        lines.append(f"| `{tag}` | {count} | {avg:.1f} |")
    lines.extend(["", "### CTA types", "| CTA | Posts | Avg weighted engagement |", "|---|---:|---:|"])
    for tag, count, avg in cta_rank:
        lines.append(f"| `{tag}` | {count} | {avg:.1f} |")

    # Revenue attribution section
    lines.extend([
        "",
        "## Revenue attribution",
        f"- Posts with CTA links: {len(cta_posts)}/{len(rows)}",
        f"- Posts with UTM-tagged links: {len(utm_posts)}/{len(cta_posts)} CTA posts",
        f"- Posts with attributed revenue: {len(rev_rows)}",
        f"- Total attributed revenue: ${total_rev:.2f}",
    ])
    if not cta_posts:
        lines.append("- No CTA links found in this window. Add UTM-tagged links to CTA replies to enable revenue tracking.")
    elif not utm_posts:
        lines.append("- No UTM-tagged links found. Add UTM params to CTA replies to enable revenue tracking.")
    elif not rev_rows:
        lines.append("- UTM links detected but no Stripe/Calendly data matched. Connect Stripe webhook or Calendly API for attribution.")
    else:
        lines.append("")
        lines.append("| Tweet | UTM Campaign | Revenue | Source |")
        lines.append("|---|---|---:|---|")
        for r in rev_rows[:10]:
            hook_short = r.hook.replace("|", "\\|")[:60]
            lines.append(f"| {hook_short} | `{r.utm_campaign or 'n/a'}` | ${r.revenue_usd:.2f} | {r.revenue_source} |")

    lines.extend([
        "",
        "## Decisions",
        "",
        "### Double down",
    ])
    if double:
        for r in double[:5]:
            lines.append(f"- `{r.pain_angle}` / `{r.hook_pattern}`: {r.hook} ({r.engagement} weighted) -> {r.url}")
    else:
        lines.append("- No 2x median winner yet. Keep collecting or widen window.")

    lines.append("\n### Split")
    if split:
        for r in split[:5]:
            lines.append(f"- {r.hook} -> replies indicate a possible sub-topic: {r.url}")
    else:
        lines.append("- No reply-heavy underperformers detected.")

    lines.append("\n### Revise or kill")
    if revise or low:
        for r in (revise or low)[:5]:
            lines.append(f"- {r.hook} ({r.engagement} weighted) -> strengthen pain/proof or kill: {r.url}")
    else:
        lines.append("- No clear losers in this window.")

    lines.extend([
        "",
        "## Next-week queue prompts",
        f"1. Write 2 new posts using best pain angle `{best_pain}` with a different proof/body.",
        f"2. Write 2 new posts using best hook pattern `{best_pattern}` on AI Employee offer pain.",
        "3. Rerun the weakest strategic post through `aiwithjai-hook-intelligence` using Reddit pain language.",
        "4. Ensure all CTA reply links include UTM parameters (see cta-reply-tweets.md for format).",
    ])
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# Hook intelligence JSON
# ---------------------------------------------------------------------------

def build_hook_intelligence(rows: list[TweetMetric]) -> dict[str, Any]:
    pain_rank = top_counter(rows, "pain_angle")
    pattern_rank = top_counter(rows, "hook_pattern")
    cta_rank = top_counter(rows, "cta_type")

    stripe_connected = any(r.revenue_source == "stripe" for r in rows)
    calendly_connected = any(r.revenue_source == "calendly" for r in rows)
    total_rev = sum(r.revenue_usd for r in rows)
    rev_by_cam = _revenue_by_campaign(rows)

    return {
        "version": "1.0",
        "last_updated": datetime.now(timezone.utc).isoformat(),
        "hooks": {
            "by_pain_angle": [{"tag": t, "posts": c, "avg_engagement": round(a, 1)} for t, c, a in pain_rank],
            "by_hook_pattern": [{"tag": t, "posts": c, "avg_engagement": round(a, 1)} for t, c, a in pattern_rank],
            "by_cta_type": [{"tag": t, "posts": c, "avg_engagement": round(a, 1)} for t, c, a in cta_rank],
        },
        "top_hooks": [
            {"rank": i + 1, "hook": r.hook, "pain": r.pain_angle, "pattern": r.hook_pattern,
             "engagement": r.engagement, "likes": r.likes, "replies": r.replies, "url": r.url}
            for i, r in enumerate(rows[:10])
        ],
        "revenue_attribution": {
            "stripe_connected": stripe_connected,
            "calendly_connected": calendly_connected,
            "total_attributed_revenue_usd": round(total_rev, 2),
            "revenue_by_campaign": rev_by_cam,
        },
        "total_posts_analyzed": len(rows),
    }


# ---------------------------------------------------------------------------
# Content queue
# ---------------------------------------------------------------------------

def build_content_queue(rows: list[TweetMetric]) -> str:
    pain_rank = top_counter(rows, "pain_angle")
    pattern_rank = top_counter(rows, "hook_pattern")
    best_pain = pain_rank[0][0] if pain_rank else "unclassified"
    best_pattern = pattern_rank[0][0] if pattern_rank else "unclassified"

    double = [r for r in rows if "double down" in r.lesson]
    revise = [r for r in rows if "revise" in r.lesson]

    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    lines = [
        f"# Content Queue - {now}",
        "",
        "## Priority 1: Double down on winners",
    ]
    if double:
        for r in double[:3]:
            lines.append(f"- **Pain**: `{r.pain_angle}` | **Pattern**: `{r.hook_pattern}` | Hook: _{r.hook}_ ({r.engagement} weighted)")
            lines.append(f"  -> Write a variation with different proof/body but same angle+pattern")
    else:
        lines.append("- Keep collecting data. No clear 2x winners yet.")

    lines.extend([
        "",
        "## Priority 2: Test best angle with new pattern",
        f"- Write 2 posts using pain angle `{best_pain}` with a pattern you haven't tried yet",
        f"- Write 2 posts using pattern `{best_pattern}` on the AI Employee offer pain",
        "",
        "## Priority 3: Revive or kill underperformers",
    ])
    if revise:
        for r in revise[:3]:
            lines.append(f"- Consider killing or rewriting: _{r.hook}_ ({r.engagement} weighted, `{r.pain_angle}`)")
    else:
        lines.append("- No clear underperformers to kill this cycle.")

    lines.extend([
        "",
        "## CTA reminder",
        "- All CTA reply links must include UTM parameters",
        "- Format: `?utm_source=x&utm_medium=reply&utm_campaign={pain_angle}&utm_content={parent_tweet_id}`",
    ])
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# Save outputs
# ---------------------------------------------------------------------------

def save_outputs(
    rows: list[TweetMetric],
    report: str,
    content_queue: str,
    hook_intel: dict[str, Any],
    days: int,
    account: str,
) -> tuple[Path, Path, Path, Path]:
    SNAPSHOT_DIR.mkdir(parents=True, exist_ok=True)
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    CONTENT_QUEUE_DIR.mkdir(parents=True, exist_ok=True)
    HOOK_INTEL_DIR.mkdir(parents=True, exist_ok=True)
    SHARED_HOOK_DIR.mkdir(parents=True, exist_ok=True)

    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    snapshot_path = SNAPSHOT_DIR / f"x_metrics_{ts}.json"
    report_path = REPORT_DIR / f"weekly_report_{ts}.md"
    queue_path = CONTENT_QUEUE_DIR / f"content_queue_{ts}.md"
    intel_path = HOOK_INTEL_DIR / "latest-hook-performance-intelligence.json"
    shared_intel_path = SHARED_HOOK_DIR / "hook-performance.json"

    snapshot_path.write_text(json.dumps([asdict(r) for r in rows], indent=2, ensure_ascii=False), encoding="utf-8")
    report_path.write_text(report, encoding="utf-8")
    queue_path.write_text(content_queue, encoding="utf-8")
    intel_path.write_text(json.dumps(hook_intel, indent=2, ensure_ascii=False), encoding="utf-8")
    shared_intel_path.write_text(json.dumps(hook_intel, indent=2, ensure_ascii=False), encoding="utf-8")

    return snapshot_path, report_path, queue_path, intel_path


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    args = parse_args()
    raw = fetch_tweets(args.account, args.limit)
    rows = build_metrics(raw, args.days, args.account)

    # Rolling comparison
    prior_data = load_prior_snapshots(args.baseline_days)
    rolling = compute_rolling_deltas(rows, prior_data)

    report = format_report(rows, args.days, args.account, rolling=rolling)
    content_queue = build_content_queue(rows)
    hook_intel = build_hook_intelligence(rows)

    snapshot_path, report_path, queue_path, intel_path = save_outputs(
        rows, report, content_queue, hook_intel, args.days, args.account
    )

    print(report)
    print(f"\nSnapshot: {snapshot_path}")
    print(f"Report: {report_path}")
    print(f"Content queue: {queue_path}")
    print(f"Hook intelligence: {intel_path}")


if __name__ == "__main__":
    main()
