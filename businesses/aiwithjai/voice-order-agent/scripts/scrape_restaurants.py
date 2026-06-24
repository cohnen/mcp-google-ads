#!/usr/bin/env python3
"""
Google Maps Restaurant Scraper for Voice Order Agent cold outreach.

Scrapes independent restaurants from Google Maps via SerpAPI,
filters out chains, and outputs qualified leads as CSV.

Usage:
    python scrape_restaurants.py --city "Austin, TX"
    python scrape_restaurants.py --city "Miami, FL" --count 100 --output leads/miami.csv
    python scrape_restaurants.py --cities-file cities.txt
"""

import argparse
import csv
import json
import os
import re
import sys
import time
from pathlib import Path

try:
    from serpapi import GoogleSearch
except ImportError:
    print("Install dependency: pip install serpapi google-search-results")
    sys.exit(1)

CHAIN_KEYWORDS = [
    "mcdonald", "burger king", "wendy", "subway", "taco bell",
    "kfc", "pizza hut", "domino", "chipotle", "panera",
    "starbucks", "dunkin", "chick-fil-a", "popeye", "jack in the box",
    "sonic", "arby", "dairy queen", "whataburger", "in-n-out",
    "five guys", "shake shack", "chili", "applebee", "olive garden",
    "red lobster", "outback", "tgi fridays", "buffalo wild wings",
    "cracker barrel", "denny", "ihop", "waffle house",
    "cheesecake factory", "pf chang", "noodles & company",
    "panera bread", "jersey mike", "jimmy john", "firehouse subs",
    "raising cane", "wingstop", "rutabegore", "zaxby",
    " Rubio", "el pollo loco", "church", "boston market",
    "perkins", "village inn", "bob evans", "big boy",
]

TARGET_CATEGORIES = [
    "restaurant", "mexican restaurant", "italian restaurant",
    "chinese restaurant", "thai restaurant", "indian restaurant",
    "japanese restaurant", "korean restaurant", "vietnamese restaurant",
    "greek restaurant", "mediterranean restaurant", "american restaurant",
    "seafood restaurant", "bbq joint", "pizza restaurant",
    "burger restaurant", "sandwich shop", "breakfast restaurant",
    "brunch restaurant", "soul food restaurant", "cajun restaurant",
    "cuban restaurant", "peruvian restaurant", "brazilian restaurant",
    "middle eastern restaurant", "tex-mex restaurant",
    "family restaurant", "takeout restaurant",
    "chicken restaurant", "wings restaurant",
]

MIN_RATING = 3.5
MIN_REVIEWS = 20
MAX_RESULTS_DEFAULT = 200
RESULTS_PER_PAGE = 20


def is_chain(name: str) -> bool:
    name_lower = name.lower()
    return any(kw in name_lower for kw in CHAIN_KEYWORDS)


def qualifies(place: dict) -> bool:
    if not place.get("phone"):
        return False
    if is_chain(place.get("title", "")):
        return False
    rating = place.get("rating", 0) or 0
    if rating < MIN_RATING:
        return False
    reviews = place.get("reviews", 0) or 0
    if reviews < MIN_REVIEWS:
        return False
    return True


def extract_phone(place: dict) -> str:
    phone = place.get("phone", "")
    if phone:
        digits = re.sub(r"\D", "", phone)
        if len(digits) == 11 and digits.startswith("1"):
            digits = digits[1:]
        if len(digits) == 10:
            return f"({digits[:3]}) {digits[3:6]}-{digits[6:]}"
    return phone


def scrape_city(
    city: str,
    api_key: str,
    max_results: int = MAX_RESULTS_DEFAULT,
    restaurant_type: str = "",
) -> list[dict]:
    query = f"{restaurant_type + ' ' if restaurant_type else ''}restaurants in {city}"
    print(f"Scraping: {query} (target: {max_results} results)")

    leads = []
    seen_names = set()
    next_page_token = None
    page = 0

    while len(leads) < max_results:
        page += 1
        params = {
            "engine": "google_maps",
            "q": query,
            "type": "search",
            "api_key": api_key,
            "hl": "en",
            "gl": "us",
            "num": RESULTS_PER_PAGE,
        }
        if next_page_token:
            params["start"] = (page - 1) * RESULTS_PER_PAGE
            params["token"] = next_page_token

        try:
            search = GoogleSearch(params)
            results = search.get_dict()
        except Exception as e:
            print(f"  Error on page {page}: {e}")
            break

        local_results = results.get("local_results", [])
        if not local_results:
            print(f"  Page {page}: no results, stopping")
            break

        for place in local_results:
            name = place.get("title", "")
            if not name or name in seen_names:
                continue
            seen_names.add(name)

            if not qualifies(place):
                continue

            gps = place.get("gps_coordinates", {})
            lead = {
                "name": name,
                "phone": extract_phone(place),
                "address": place.get("address", ""),
                "rating": place.get("rating", ""),
                "reviews": place.get("reviews", ""),
                "category": place.get("type", ""),
                "latitude": gps.get("latitude", ""),
                "longitude": gps.get("longitude", ""),
                "google_maps_url": place.get("link", ""),
                "website": place.get("website", ""),
                "city": city,
            }
            leads.append(lead)

        print(f"  Page {page}: {len(local_results)} results, {len(leads)} qualified so far")

        serpapi_pagination = results.get("serpapi_pagination", {})
        next_page_token = serpapi_pagination.get("next_page_token")
        if not next_page_token:
            print("  No more pages")
            break

        time.sleep(1.5)

    print(f"  Total qualified leads: {len(leads)}")
    return leads


def write_csv(leads: list[dict], output_path: str):
    if not leads:
        print("No leads to write")
        return

    Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    fieldnames = [
        "name", "phone", "address", "rating", "reviews",
        "category", "latitude", "longitude", "google_maps_url",
        "website", "city",
    ]
    with open(output_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(leads)

    print(f"Wrote {len(leads)} leads to {output_path}")


def main():
    parser = argparse.ArgumentParser(
        description="Scrape independent restaurants from Google Maps for cold outreach"
    )
    parser.add_argument("--city", help='City to scrape, e.g. "Austin, TX"')
    parser.add_argument(
        "--cities-file",
        help="File with one city per line",
    )
    parser.add_argument(
        "--count",
        type=int,
        default=MAX_RESULTS_DEFAULT,
        help=f"Max results per city (default: {MAX_RESULTS_DEFAULT})",
    )
    parser.add_argument(
        "--output",
        default="leads/output.csv",
        help="Output CSV path (default: leads/output.csv)",
    )
    parser.add_argument(
        "--type",
        default="",
        help="Restaurant type filter, e.g. 'pizza', 'mexican'",
    )
    args = parser.parse_args()

    api_key = os.environ.get("SERPAPI_KEY")
    if not api_key:
        print("Set SERPAPI_KEY env var with your SerpAPI key")
        sys.exit(1)

    cities = []
    if args.cities_file:
        with open(args.cities_file) as f:
            cities = [line.strip() for line in f if line.strip()]
    elif args.city:
        cities = [args.city]
    else:
        parser.print_help()
        sys.exit(1)

    all_leads = []
    base_dir = Path(args.output).parent

    for city in cities:
        city_slug = re.sub(r"[^a-z0-9]+", "-", city.lower()).strip("-")
        leads = scrape_city(city, api_key, args.count, args.type)
        all_leads.extend(leads)

        if len(cities) > 1 and leads:
            city_output = str(base_dir / f"{city_slug}.csv")
            write_csv(leads, city_output)

        time.sleep(2)

    if all_leads:
        write_csv(all_leads, args.output)
        print(f"\nDone. {len(all_leads)} total qualified leads across {len(cities)} cities")

        avg_rating = sum(float(l.get("rating", 0) or 0) for l in all_leads) / len(all_leads)
        avg_reviews = sum(int(l.get("reviews", 0) or 0) for l in all_leads) / len(all_leads)
        with_phone = sum(1 for l in all_leads if l.get("phone"))
        with_website = sum(1 for l in all_leads if l.get("website"))

        print(f"\nStats:")
        print(f"  Avg rating: {avg_rating:.1f}")
        print(f"  Avg reviews: {avg_reviews:.0f}")
        print(f"  With phone: {with_phone}/{len(all_leads)} ({100*with_phone//len(all_leads)}%)")
        print(f"  With website: {with_website}/{len(all_leads)} ({100*with_website//len(all_leads)}%)")
    else:
        print("No qualified leads found")


if __name__ == "__main__":
    main()
