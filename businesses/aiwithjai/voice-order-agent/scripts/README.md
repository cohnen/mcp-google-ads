# Voice Order Agent — Lead Scraping Scripts

## Google Maps Restaurant Scraper

`scrape_restaurants.py` — Scrapes independent restaurants from Google Maps for cold outreach.

### Setup

```bash
pip install serpapi google-search-results
```

Set your SerpAPI key:
```bash
export SERPAPI_KEY="your_key_here"
```

### Usage

```bash
# Scrape restaurants in a city (default: 200 results)
python scrape_restaurants.py --city "Austin, TX"

# Custom count and output
python scrape_restaurants.py --city "Miami, FL" --count 100 --output leads/miami.csv

# Filter by cuisine type
python scrape_restaurants.py --city "Austin, TX" --type "pizza"

# Multiple cities from a file (one city per line)
python scrape_restaurants.py --cities-file cities.txt
```

### Output

CSV with columns: name, phone, address, rating, reviews, category, latitude, longitude, google_maps_url, website

### Qualification Criteria

The script filters for:
- Independent restaurants (excludes chains with 10+ locations)
- Has a phone number
- 3.5+ stars (quality establishments)
- 20+ reviews (established businesses)
