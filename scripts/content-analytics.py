#!/usr/bin/env python3
"""Brand-agnostic weekly content analytics engine.

Fetches recent posts (X via Bird, with stubs for LinkedIn/Medium/Bluesky),
classifies them using a per-brand taxonomy loaded from JSON, and writes:
  - Markdown report with rolling comparison
  - Content queue with prioritized next-post prompts
  - Hook intelligence JSON (consumed by hook-generator skill and queue refill)
  - Metric snapshot JSON

Auto-discovery: clusters unclassified posts and proposes new taxonomy entries
when 3+ posts with above-median engagement share a keyword cluster.

Usage:
  python content-analytics.py --brand aiwithjai
  python content-analytics.py --brand nomadixgear --days 7
  python content-analytics.py --config /path/to/custom-taxonomy.json

Revenue attribution:
  - UTM link detection in post text
  - Stripe payment lookup (when STRIPE_API_KEY is set)
  - Calendly booking lookup (when CALENDLY_TOKEN is set)
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
from collections import Counter, defaultdict
from dataclasses import dataclass, asdict
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from statistics import median
from typing import Any

ROOT = Path("/Users/clawdbot/clawd")
BIRD = "/opt/homebrew/bin/bird"

DEFAULT_TAXONOMY_DIR = ROOT / "scripts" / "taxonomies"

PROPOSAL_THRESHOLD = 3
PROPOSAL_ENGAGEMENT_MULTIPLIER = 1.0


def load_taxonomy(config_path: str | None, brand: str | None) -> dict[str, Any]:
    if config_path:
        p = Path(config_path)
        if not p.exists():
            raise FileNotFoundError(f"Taxonomy config not found: {config_path}")
        with open(p, "r", encoding="utf-8") as f:
            return json.load(f)

    if not brand:
        raise ValueError("Must specify --brand or --config")

    candidates = [
        ROOT / "businesses" / brand / "analytics" / "taxonomy.json",
        DEFAULT_TAXONOMY_DIR / f"{brand}.json",
    ]
    for c in candidates:
        if c.exists():
            with open(c, "r", encoding="utf-8") as f:
                return json.load(f)

    raise FileNotFoundError(
        f"No taxonomy.json found for brand '{brand}'. Searched:\n"
        + "\n".join(f"  - {c}" for c in candidates)
    )


def _rules_from_taxonomy(tax: dict[str, Any], section: str) -> list[tuple[str, list[str]]]:
    data = tax.get(section, {})
    return [(k, v) for k, v in data.items()]


def _paths_from_taxonomy(tax: dict[str, Any]) -> dict[str, Path | None]:
    out: dict[str, Path | None] = {}
    for key, val in tax.get("paths", {}).items():
        out[key] = Path(val) if val else None
    return out


@dataclass
class PostMetric:
    id: str
    url: str
    created_at: str
    text: str
    hook: str
    likes: int
    replies: int
    reposts: int
    engagement: int
    platform: str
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
    parser = argparse.ArgumentParser(description="Brand-agnostic weekly content analytics")
    brand_group = parser.add_mutually_exclusive_group(required=True)
    brand_group.add_argument("--brand", help="Brand name (loads taxonomy from businesses/<brand>/analytics/taxonomy.json)")
    brand_group.add_argument("--config", help="Path to custom taxonomy.json")
    parser.add_argument("--days", type=int, default=14, help="Analyze posts from the last N days")
    parser.add_argument("--limit", type=int, default=80, help="Number of recent posts to fetch per platform")
    parser.add_argument("--baseline-days", type=int, default=21, help="Rolling baseline window in days")
    parser.add_argument("--platforms", default="x", help="Comma-separated platforms to fetch (default: x)")
    parser.add_argument("--dry-run", action="store_true", help="Run classification but skip writes")
    return parser.parse_args()


def parse_bird_json(output: str) -> list[dict[str, Any]]:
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


def fetch_x_tweets(account: str, limit: int) -> list[dict[str, Any]]:
    if not account:
        return []
    env = os.environ.copy()
    env["PATH"] = "/opt/homebrew/bin:/Users/clawdbot/.npm-global/bin:/Users/clawdbot/.bun/bin:" + env.get("PATH", "")
    result = subprocess.run(
        [BIRD, "user-tweets", account, "--limit", str(limit)],
        capture_output=True, text=True, timeout=60, env=env,
    )
    if result.returncode != 0:
        print(f"[WARN] bird user-tweets failed (rc={result.returncode}): {result.stderr[:300]}")
        return []
    return parse_bird_json(result.stdout)


def fetch_linkedin_posts(account: str, limit: int) -> list[dict[str, Any]]:
    if not account:
        return []
    print(f"[INFO] LinkedIn fetch not yet implemented for @{account}")
    return []


def fetch_medium_posts(account: str, limit: int) -> list[dict[str, Any]]:
    if not account:
        return []
    print(f"[INFO] Medium fetch not yet implemented for @{account}")
    return []


def fetch_bluesky_posts(account: str, limit: int) -> list[dict[str, Any]]:
    if not account:
        return []
    print(f"[INFO] Bluesky fetch not yet implemented for @{account}")
    return []


PLATFORM_FETCHERS: dict[str, callable] = {
    "x": fetch_x_tweets,
    "linkedin": fetch_linkedin_posts,
    "medium": fetch_medium_posts,
    "bluesky": fetch_bluesky_posts,
}


def parse_created_at(value: str) -> datetime | None:
    if not value:
        return None
    for fmt in ("%Y-%m-%dT%H:%M:%S.%fZ", "%Y-%m-%dT%H:%M:%SZ", "%a, %d %b %Y %H:%M:%S %Z"):
        try:
            return datetime.strptime(value, fmt).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    try:
        return parsedate_to_datetime(value)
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


def classify_cta(text: str, cta_rules: list[tuple[str, list[str]]]) -> str:
    lower = text.lower()
    scores: Counter[str] = Counter()
    for tag, keywords in cta_rules:
        for keyword in keywords:
            if keyword in lower:
                scores[tag] += 1
    if not scores:
        return "none"
    if scores.get("offer"):
        return "offer"
    return scores.most_common(1)[0][0]


def lesson_for(post: PostMetric, median_engagement: float) -> str:
    if median_engagement <= 0:
        median_engagement = 1
    ratio = post.engagement / median_engagement
    if ratio >= 2 and post.replies > 0:
        return "double down: strong engagement plus replies"
    if ratio >= 2:
        return "double down: hook/angle beat median"
    if post.replies > 0 and post.likes <= median_engagement:
        return "split: replies suggest a sub-point may be stronger than the hook"
    if ratio < 0.5:
        return "revise or kill: below half median"
    return "keep testing: around median"


def parse_utm(text: str, cta_domains: list[str]) -> tuple[str, str, str, str, bool]:
    utm_source = utm_medium = utm_campaign = utm_content = ""
    has_cta = False

    url_pattern = re.compile(r'https?://[^\s)]+')
    utm_re = re.compile(r'[?&]utm_(\w+)=([^\s&]+)')

    for url in url_pattern.findall(text):
        lower_url = url.lower()
        if any(d.lower() in lower_url for d in cta_domains) or "utm_" in url:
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


def fetch_stripe_payments(days: int) -> dict[str, int]:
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
        out: dict[str, int] = {}
        for payment in data.get("data", []):
            metadata = payment.get("metadata", {})
            utm_content = metadata.get("utm_content", "")
            amount = payment.get("amount", 0)
            if utm_content and amount:
                out[utm_content] = out.get(utm_content, 0) + amount
        return out
    except Exception:
        return {}


def fetch_calendly_bookings(days: int) -> dict[str, int]:
    if not os.environ.get("CALENDLY_TOKEN"):
        return {}

    try:
        since = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
        cmd = [
            "/opt/homebrew/bin/calendly", "list-events",
            "--min-start-time", since,
            "--format", "json",
        ]
        env = os.environ.copy()
        env["CALENDLY_TOKEN"] = os.environ["CALENDLY_TOKEN"]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30, env=env)
        if result.returncode != 0:
            return {}

        data = json.loads(result.stdout)
        bookings: dict[str, int] = defaultdict(int)
        for event in data.get("events", []):
            tracking = event.get("tracking", {})
            utm_content = tracking.get("utm_content", "")
            if utm_content:
                bookings[utm_content] += 1
        return dict(bookings)
    except Exception:
        return {}


def _revenue_by_campaign(rows: list[PostMetric]) -> dict[str, float]:
    by_cam: dict[str, float] = defaultdict(float)
    for r in rows:
        if r.revenue_usd > 0:
            key = r.utm_campaign or r.pain_angle
            by_cam[key] += r.revenue_usd
    return dict(by_cam)


def build_metrics(
    raw: list[dict[str, Any]],
    days: int,
    account: str,
    platform: str,
    tax: dict[str, Any],
) -> list[PostMetric]:
    pain_rules = _rules_from_taxonomy(tax, "pain_angles")
    pattern_rules = _rules_from_taxonomy(tax, "hook_patterns")
    cta_rules = _rules_from_taxonomy(tax, "cta_types")
    cta_domains = tax.get("cta_domains", [])

    if not cta_domains:
        brand_domain = tax.get("brand_domain", "")
        if brand_domain:
            cta_domains = [brand_domain]

    now = datetime.now(timezone.utc)
    rows: list[PostMetric] = []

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

        utm_src, utm_med, utm_cam, utm_con, has_cta = parse_utm(text, cta_domains)

        rows.append(PostMetric(
            id=tid,
            url=f"https://x.com/{account}/status/{tid}" if platform == "x" else f"https://{platform}.com/{account}/{tid}",
            created_at=created.isoformat(),
            text=text,
            hook=first_line(text),
            likes=likes,
            replies=replies,
            reposts=reposts,
            engagement=engagement,
            platform=platform,
            pain_angle=classify(text, pain_rules, "unclassified"),
            hook_pattern=classify(text, pattern_rules, "unclassified"),
            cta_type=classify_cta(text, cta_rules),
            lesson="",
            utm_source=utm_src,
            utm_medium=utm_med,
            utm_campaign=utm_cam,
            utm_content=utm_con,
            has_cta_link=has_cta,
        ))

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


def load_prior_snapshots(snapshot_dir: Path | None, baseline_days: int) -> list[dict[str, Any]]:
    if not snapshot_dir or not snapshot_dir.exists():
        return []

    cutoff = datetime.now(timezone.utc) - timedelta(days=baseline_days)
    best_path = None
    best_time = None

    for p in snapshot_dir.glob("*_metrics_*.json"):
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
    current_rows: list[PostMetric],
    prior_data: list[dict[str, Any]],
) -> dict[str, Any]:
    if not prior_data:
        return {"available": False, "reason": "No prior snapshot within baseline window"}

    cur_engagements = [r.engagement for r in current_rows]
    cur_med = median(cur_engagements) if cur_engagements else 0
    cur_avg = (sum(cur_engagements) / len(cur_engagements)) if cur_engagements else 0
    cur_total = sum(cur_engagements)
    cur_posts = len(current_rows)

    cur_pain: dict[str, list[int]] = defaultdict(list)
    for r in current_rows:
        cur_pain[r.pain_angle].append(r.engagement)
    cur_pain_avg = {k: sum(v) / len(v) for k, v in cur_pain.items()}

    cur_pattern: dict[str, list[int]] = defaultdict(list)
    for r in current_rows:
        cur_pattern[r.hook_pattern].append(r.engagement)
    cur_pattern_avg = {k: sum(v) / len(v) for k, v in cur_pattern.items()}

    prior_engagements = [p.get("engagement", 0) for p in prior_data]
    pri_med = median(prior_engagements) if prior_engagements else 0
    pri_avg = (sum(prior_engagements) / len(prior_engagements)) if prior_engagements else 0
    pri_total = sum(prior_engagements)
    pri_posts = len(prior_data)

    prior_pain: dict[str, list[int]] = defaultdict(list)
    for p in prior_data:
        pa = p.get("pain_angle", "unclassified")
        prior_pain[pa].append(p.get("engagement", 0))
    pri_pain_avg = {k: sum(v) / len(v) for k, v in prior_pain.items()}

    def _delta(cur: float, pri: float) -> str:
        if pri == 0:
            return "N/A"
        pct = (cur - pri) / pri * 100
        return f"{pct:+.0f}%"

    metrics_delta = {
        "median_engagement": {"current": cur_med, "prior": pri_med, "delta": _delta(cur_med, pri_med)},
        "avg_engagement": {"current": cur_avg, "prior": pri_avg, "delta": _delta(cur_avg, pri_avg)},
        "total_engagement": {"current": cur_total, "prior": pri_total, "delta": _delta(float(cur_total), float(pri_total))},
        "post_count": {"current": cur_posts, "prior": pri_posts, "delta": _delta(float(cur_posts), float(pri_posts))},
    }

    all_pains = sorted(set(list(cur_pain_avg.keys()) + list(pri_pain_avg.keys())))
    pain_deltas: dict[str, dict[str, Any]] = {}
    biggest_up = None
    biggest_down = None

    for pa in all_pains:
        c = cur_pain_avg.get(pa, 0)
        p = pri_pain_avg.get(pa, 0)
        d = _delta(c, p)
        pain_deltas[pa] = {"current_avg": c, "prior_avg": p, "delta": d}
        if d not in ("N/A",):
            pct_val = float(d.replace("%", "").replace("+", ""))
            if biggest_up is None or pct_val > biggest_up[1]:
                biggest_up = (pa, pain_deltas[pa])
            if biggest_down is None or pct_val < biggest_down[1]:
                biggest_down = (pa, pain_deltas[pa])

    all_patterns = sorted(set(list(cur_pattern_avg.keys()) + list(pri_pattern_avg.keys())))
    pattern_deltas: dict[str, dict[str, Any]] = {}
    for pat in all_patterns:
        c = cur_pattern_avg.get(pat, 0)
        p = pri_pattern_avg.get(pat, 0)
        d = _delta(c, p)
        pattern_deltas[pat] = {"current_avg": c, "prior_avg": p, "delta": d}

    return {
        "available": True,
        "metrics": metrics_delta,
        "pain_deltas": pain_deltas,
        "pattern_deltas": pattern_deltas,
        "biggest_up": biggest_up,
        "biggest_down": biggest_down,
    }


def top_counter(rows: list[PostMetric], attr: str) -> list[tuple[str, int, float]]:
    grouped: dict[str, list[int]] = defaultdict(list)
    for r in rows:
        grouped[getattr(r, attr)].append(r.engagement)
    out = []
    for tag, values in grouped.items():
        out.append((tag, len(values), sum(values) / len(values)))
    return sorted(out, key=lambda x: x[2], reverse=True)


def md_table(rows: list[PostMetric], limit: int = 10) -> str:
    lines = ["| Rank | Hook | Pain | Pattern | CTA | Likes | Replies | Reposts | Lesson | URL |",
             "|---:|---|---|---|---|---:|---:|---:|---|---|"]
    for i, r in enumerate(rows[:limit], 1):
        hook = r.hook.replace("|", "\\|")[:90]
        lines.append(f"| {i} | {hook} | `{r.pain_angle}` | `{r.hook_pattern}` | `{r.cta_type}` | {r.likes} | {r.replies} | {r.reposts} | {r.lesson} | [link]({r.url}) |")
    return "\n".join(lines)


def format_report(
    rows: list[PostMetric],
    days: int,
    tax: dict[str, Any],
    rolling: dict[str, Any] | None = None,
) -> str:
    brand_name = tax.get("display_name", tax.get("brand", "Unknown"))
    account = tax.get("accounts", {}).get("x", "n/a")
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

    cta_posts = [r for r in rows if r.has_cta_link]
    utm_posts = [r for r in cta_posts if r.utm_source]
    rev_rows = [r for r in rows if r.revenue_usd > 0]
    total_rev = sum(r.revenue_usd for r in rows)
    stripe_connected = any(r.revenue_source == "stripe" for r in rows)
    calendly_connected = any(r.revenue_source == "calendly" for r in rows)

    platforms = sorted(set(r.platform for r in rows)) if rows else ["x"]

    lines = [
        f"# {brand_name} Weekly Content Analytics - {now}",
        "",
        "## Summary",
        f"- Brand: {brand_name}",
        f"- Account: @{account}" if account != "n/a" else "",
        f"- Platforms: {', '.join(platforms)}",
        f"- Window: last {days} days",
        f"- Posts analyzed: {len(rows)}",
        f"- Median weighted engagement: {med_eng}",
        f"- Best pain angle by average engagement: `{best_pain}`",
        f"- Best hook pattern by average engagement: `{best_pattern}`",
        f"- Best CTA type by average engagement: `{best_cta}`",
        f"- Revenue attribution: UTM detection active. Stripe/Calendly attribution ready when connected.",
        "",
        "Weighted engagement = likes + 2x replies + 2x reposts. Replies and reposts count more than passive likes.",
        "",
    ]
    lines = [l for l in lines if l is not None and l != ""]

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

        if rolling.get("pattern_deltas"):
            lines.extend([
                "",
                "### Hook pattern movement",
                "| Pattern | Current avg | Prior avg | Delta |",
                "|---|---:|---:|---|",
            ])
            for pat, d in sorted(rolling["pattern_deltas"].items(), key=lambda x: x[1]["current_avg"], reverse=True):
                lines.append(f"| `{pat}` | {d['current_avg']:.1f} | {d['prior_avg']:.1f} | {d['delta']} |")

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

    lines.extend([
        "", "### Platform breakdown",
        "| Platform | Posts | Avg engagement |",
        "|---|---:|---:|",
    ])
    for plat in platforms:
        plat_rows = [r for r in rows if r.platform == plat]
        plat_avg = sum(r.engagement for r in plat_rows) / len(plat_rows) if plat_rows else 0
        lines.append(f"| {plat} | {len(plat_rows)} | {plat_avg:.1f} |")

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
        lines.append("| Post | UTM Campaign | Revenue | Source |")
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
        f"2. Write 2 new posts using best hook pattern `{best_pattern}` on the top-performing pain angle.",
        "3. Rerun the weakest strategic post through the hook-intelligence pipeline using fresh pain language.",
        "4. Ensure all CTA reply links include UTM parameters.",
    ])
    return "\n".join(lines) + "\n"


def cluster_unclassified(rows: list[PostMetric], median_engagement: float) -> list[dict[str, Any]]:
    unclassified = [r for r in rows if r.pain_angle == "unclassified"]
    if not unclassified:
        return []

    word_freq: dict[str, list[PostMetric]] = defaultdict(list)
    stop_words = {
        "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
        "have", "has", "had", "do", "does", "did", "will", "would", "could",
        "should", "may", "might", "shall", "can", "need", "dare", "ought",
        "used", "to", "of", "in", "for", "on", "with", "at", "by", "from",
        "as", "into", "through", "during", "before", "after", "above", "below",
        "between", "out", "off", "over", "under", "again", "further", "then",
        "once", "and", "but", "or", "nor", "not", "so", "yet", "both", "either",
        "neither", "each", "every", "all", "any", "few", "more", "most", "other",
        "some", "such", "no", "only", "own", "same", "than", "too", "very",
        "just", "because", "if", "when", "where", "how", "what", "which", "who",
        "this", "that", "these", "those", "i", "me", "my", "we", "our", "you",
        "your", "it", "its", "he", "she", "they", "them", "their", "here",
        "there", "about", "up", "also", "like", "get", "got", "much", "many",
        "going", "really", "thing", "things", "way", "something", "everything",
        "nothing", "already", "still", "even", "back", "make", "made", "new",
        "one", "two", "first", "last", "next", "now", "don't", "doesn't",
        "isn't", "wasn't", "aren't", "won't", "can't", "couldn't", "shouldn't",
    }

    for r in unclassified:
        words = re.findall(r'[a-z]{3,}', r.text.lower())
        for w in words:
            if w not in stop_words:
                word_freq[w].append(r)

    clusters: list[dict[str, Any]] = []
    seen_words: set[str] = set()

    for word, posts in sorted(word_freq.items(), key=lambda x: len(x[1]), reverse=True):
        if word in seen_words:
            continue
        if len(posts) < PROPOSAL_THRESHOLD:
            continue

        avg_eng = sum(p.engagement for p in posts) / len(posts)
        if avg_eng < median_engagement * PROPOSAL_ENGAGEMENT_MULTIPLIER:
            continue

        co_occurring: Counter[str] = Counter()
        for p in posts:
            for w in re.findall(r'[a-z]{3,}', p.text.lower()):
                if w not in stop_words and w != word:
                    co_occurring[w] += 1

        related = [w for w, c in co_occurring.most_common(5) if c >= max(2, len(posts) * 0.3)]
        all_keywords = [word] + related

        seen_words.update(all_keywords)

        sample_hooks = [p.hook[:100] for p in posts[:3]]

        clusters.append({
            "proposed_tag": f"auto_{word}",
            "keywords": all_keywords,
            "post_count": len(posts),
            "avg_engagement": round(avg_eng, 1),
            "median_engagement": round(median_engagement, 1),
            "above_median": avg_eng > median_engagement,
            "sample_hooks": sample_hooks,
        })

    return clusters


def build_hook_intelligence(rows: list[PostMetric], tax: dict[str, Any], proposals: list[dict[str, Any]]) -> dict[str, Any]:
    pain_rank = top_counter(rows, "pain_angle")
    pattern_rank = top_counter(rows, "hook_pattern")
    cta_rank = top_counter(rows, "cta_type")

    stripe_connected = any(r.revenue_source == "stripe" for r in rows)
    calendly_connected = any(r.revenue_source == "calendly" for r in rows)
    total_rev = sum(r.revenue_usd for r in rows)
    rev_by_cam = _revenue_by_campaign(rows)

    intel: dict[str, Any] = {
        "version": "2.0",
        "brand": tax.get("brand", "unknown"),
        "last_updated": datetime.now(timezone.utc).isoformat(),
        "hooks": {
            "by_pain_angle": [{"tag": t, "posts": c, "avg_engagement": round(a, 1)} for t, c, a in pain_rank],
            "by_hook_pattern": [{"tag": t, "posts": c, "avg_engagement": round(a, 1)} for t, c, a in pattern_rank],
            "by_cta_type": [{"tag": t, "posts": c, "avg_engagement": round(a, 1)} for t, c, a in cta_rank],
        },
        "top_hooks": [
            {"rank": i + 1, "hook": r.hook, "pain": r.pain_angle, "pattern": r.hook_pattern,
             "engagement": r.engagement, "likes": r.likes, "replies": r.replies, "url": r.url, "platform": r.platform}
            for i, r in enumerate(rows[:10])
        ],
        "revenue_attribution": {
            "stripe_connected": stripe_connected,
            "calendly_connected": calendly_connected,
            "total_attributed_revenue_usd": round(total_rev, 2),
            "revenue_by_campaign": rev_by_cam,
        },
        "taxonomy_proposals": proposals,
        "total_posts_analyzed": len(rows),
    }
    return intel


def build_content_queue(rows: list[PostMetric], tax: dict[str, Any], proposals: list[dict[str, Any]]) -> str:
    pain_rank = top_counter(rows, "pain_angle")
    pattern_rank = top_counter(rows, "hook_pattern")
    best_pain = pain_rank[0][0] if pain_rank else "unclassified"
    best_pattern = pattern_rank[0][0] if pattern_rank else "unclassified"
    brand_name = tax.get("display_name", tax.get("brand", "Unknown"))

    double = [r for r in rows if "double down" in r.lesson]
    revise = [r for r in rows if "revise" in r.lesson]

    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    lines = [
        f"# Content Queue - {brand_name} - {now}",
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
        f"- Write 2 posts using pattern `{best_pattern}` on the top-performing pain angle",
        "",
        "## Priority 3: Revive or kill underperformers",
    ])
    if revise:
        for r in revise[:3]:
            lines.append(f"- Consider killing or rewriting: _{r.hook}_ ({r.engagement} weighted, `{r.pain_angle}`)")
    else:
        lines.append("- No clear underperformers to kill this cycle.")

    if proposals:
        lines.extend([
            "",
            "## Priority 4: Review taxonomy proposals",
            "The following unclassified clusters show above-median engagement. Consider adding to taxonomy.json:",
            "",
        ])
        for p in proposals:
            status = "ABOVE" if p["above_median"] else "below"
            lines.append(f"- **`{p['proposed_tag']}`** ({p['post_count']} posts, avg eng {p['avg_engagement']} vs median {p['median_engagement']}, {status})")
            lines.append(f"  Keywords: {', '.join(f'`{k}`' for k in p['keywords'])}")
            lines.append(f"  Samples: {'; '.join(p['sample_hooks'])}")

    lines.extend([
        "",
        "## CTA reminder",
        "- All CTA reply links must include UTM parameters",
        f"- Format: `?utm_source=x&utm_medium=reply&utm_campaign={{pain_angle}}&utm_content={{parent_tweet_id}}`",
    ])
    return "\n".join(lines) + "\n"


def save_outputs(
    rows: list[PostMetric],
    report: str,
    content_queue: str,
    hook_intel: dict[str, Any],
    days: int,
    tax: dict[str, Any],
    dry_run: bool = False,
) -> tuple[Path | None, Path | None, Path | None, Path | None]:
    paths = _paths_from_taxonomy(tax)

    snapshot_dir = paths.get("snapshots_dir")
    report_dir = paths.get("reports_dir")
    content_queue_dir = paths.get("content_queue_dir")
    hook_intel_dir = paths.get("hook_intel_dir")
    shared_hook_dir = paths.get("shared_hook_dir")

    if dry_run:
        print("[DRY RUN] Would write outputs to:")
        if snapshot_dir:
            print(f"  Snapshot: {snapshot_dir}")
        if report_dir:
            print(f"  Report: {report_dir}")
        if content_queue_dir:
            print(f"  Queue: {content_queue_dir}")
        if hook_intel_dir:
            print(f"  Intel: {hook_intel_dir}")
        return None, None, None, None

    for d in [snapshot_dir, report_dir, content_queue_dir, hook_intel_dir, shared_hook_dir]:
        if d:
            d.mkdir(parents=True, exist_ok=True)

    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    brand = tax.get("brand", "unknown")

    snapshot_path = snapshot_dir / f"{brand}_metrics_{ts}.json" if snapshot_dir else None
    report_path = report_dir / f"weekly_report_{ts}.md" if report_dir else None
    queue_path = content_queue_dir / f"content_queue_{ts}.md" if content_queue_dir else None
    intel_path = hook_intel_dir / "latest-hook-performance-intelligence.json" if hook_intel_dir else None
    shared_intel_path = shared_hook_dir / "hook-performance.json" if shared_hook_dir else None

    if snapshot_path:
        snapshot_path.write_text(json.dumps([asdict(r) for r in rows], indent=2, ensure_ascii=False), encoding="utf-8")
    if report_path:
        report_path.write_text(report, encoding="utf-8")
    if queue_path:
        queue_path.write_text(content_queue, encoding="utf-8")
    if intel_path:
        intel_path.write_text(json.dumps(hook_intel, indent=2, ensure_ascii=False), encoding="utf-8")
    if shared_intel_path:
        shared_intel_path.write_text(json.dumps(hook_intel, indent=2, ensure_ascii=False), encoding="utf-8")

    return snapshot_path, report_path, queue_path, intel_path


def main() -> None:
    args = parse_args()
    tax = load_taxonomy(args.config, args.brand)

    pain_rules = _rules_from_taxonomy(tax, "pain_angles")
    platform_list = [p.strip() for p in args.platforms.split(",")]

    accounts = tax.get("accounts", {})
    all_raw: list[dict[str, Any]] = []

    for platform in platform_list:
        fetcher = PLATFORM_FETCHERS.get(platform)
        if not fetcher:
            print(f"[WARN] No fetcher for platform '{platform}', skipping")
            continue
        account = accounts.get(platform, "")
        if not account:
            print(f"[INFO] No account configured for {platform}, skipping")
            continue
        raw = fetcher(account, args.limit)
        for item in raw:
            item["_platform"] = platform
            item["_account"] = account
        all_raw.extend(raw)

    rows: list[PostMetric] = []
    for platform in platform_list:
        platform_raw = [r for r in all_raw if r.get("_platform") == platform]
        account = accounts.get(platform, "")
        if platform_raw:
            platform_rows = build_metrics(platform_raw, args.days, account, platform, tax)
            rows.extend(platform_rows)

    snapshot_dir = _paths_from_taxonomy(tax).get("snapshots_dir")
    prior_data = load_prior_snapshots(snapshot_dir, args.baseline_days)
    rolling = compute_rolling_deltas(rows, prior_data)

    med_eng = median([r.engagement for r in rows]) if rows else 0
    proposals = cluster_unclassified(rows, med_eng)

    report = format_report(rows, args.days, tax, rolling=rolling)
    content_queue = build_content_queue(rows, tax, proposals)
    hook_intel = build_hook_intelligence(rows, tax, proposals)

    snapshot_path, report_path, queue_path, intel_path = save_outputs(
        rows, report, content_queue, hook_intel, args.days, tax, dry_run=args.dry_run,
    )

    print(report)
    if snapshot_path:
        print(f"\nSnapshot: {snapshot_path}")
    if report_path:
        print(f"Report: {report_path}")
    if queue_path:
        print(f"Content queue: {queue_path}")
    if intel_path:
        print(f"Hook intelligence: {intel_path}")

    if proposals:
        print(f"\n--- Taxonomy Proposals ({len(proposals)}) ---")
        for p in proposals:
            print(f"  {p['proposed_tag']}: {p['post_count']} posts, avg eng {p['avg_engagement']} (median {p['median_engagement']})")
            print(f"    Keywords: {', '.join(p['keywords'])}")
    else:
        print("\nNo taxonomy proposals this cycle.")


if __name__ == "__main__":
    main()
