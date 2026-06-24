#!/usr/bin/env python3
"""
Signal Monitor for Nomadixgear Lead Pipeline
Monitors for new glamping prospects by searching for recent news and announcements.
"""

import json
import os
import re
import time
from datetime import datetime, timedelta
from hermes_tools import web_search

# Paths
LEADS_PATH = '/Users/clawdbot/clawd/nomadixgear/data/leads-master-list.json'
LAST_RUN_PATH = '/Users/clawdbot/clawd/nomadixgear/data/signal_monitor_last_run.txt'

# Search queries for glamping signals
SEARCH_QUERIES = [
    "new glamping resort opens 2026",
    "glamping project announcement",
    "glamping tent installation completed",
    "luxury glamping site opening",
    "glamping resort development news",
    "glamping business expansion",
    "glamping investment news",
    "glamping site development"
]

# Keywords to look for in potential resort/site names
NAME_KEYWORDS = ['Resort', 'Glamping', 'Camp', 'Retreat', 'Lodge', 'Site', 'Grounds', 'Park', 'Village', 'Escape', 'Haven']

def load_leads():
    """Load leads from JSON file"""
    try:
        with open(LEADS_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        # Return default structure if file doesn't exist
        return {
            "last_updated": "",
            "total_leads": 0,
            "stats": {"high_priority": 0, "medium_priority": 0, "low_priority": 0},
            "leads": []
        }
    except json.JSONDecodeError:
        print("Error: leads file is corrupted")
        return {"leads": []}

def save_leads(data):
    """Save leads to JSON file"""
    data['last_updated'] = datetime.now().isoformat()
    with open(LEADS_PATH, 'w') as f:
        json.dump(data, f, indent=2)

def load_last_run():
    """Load the last run timestamp"""
    try:
        with open(LAST_RUN_PATH, 'r') as f:
            return f.read().strip()
    except FileNotFoundError:
        # Default to 7 days ago if no last run
        return (datetime.now() - timedelta(days=7)).isoformat()

def save_last_run(timestamp):
    """Save the last run timestamp"""
    with open(LAST_RUN_PATH, 'w') as f:
        f.write(timestamp)

def extract_company_name(title, snippet):
    """
    Extract a potential company/resort name from title and snippet
    Uses heuristics to find names containing glamping-related keywords
    """
    text = f"{title} {snippet}"
    
    # Look for patterns: [Word] [Word] Resort/Glamping/etc.
    # We'll try to find sequences of 2-4 words that end with a keyword
    words = re.findall(r'\b[A-Z][a-zA-Z]*\b', text)  # Capitalized words
    
    # Try to find a sequence ending with a keyword
    for i in range(len(words)):
        for j in range(i+2, min(i+5, len(words)+1)):  # 2-4 word sequences
            sequence = ' '.join(words[i:j])
            if any(keyword in sequence for keyword in NAME_KEYWORDS):
                # Clean up: remove any trailing punctuation
                sequence = re.sub(r'[^\w\s]', '', sequence)
                return sequence.strip()
    
    # Fallback: look for any capitalized phrase that contains a keyword
    for keyword in NAME_KEYWORDS:
        pattern = rf'[A-Z][a-zA-Z\s]*{keyword}[A-Z][a-zA-Z\s]*'
        matches = re.findall(pattern, text)
        if matches:
            # Take the first match and clean
            name = matches[0].strip()
            name = re.sub(r'[^\w\s]', '', name)
            return name
    
    return None

def is_duplicate_lead(leads, company_name):
    """Check if a lead with similar company name already exists"""
    company_lower = company_name.lower().strip()
    
    for lead in leads:
        existing_company = lead.get('company', '').lower().strip()
        # Also check if the name field might contain the company (though unlikely for signals)
        existing_name = lead.get('name', '').lower().strip()
        
        if (company_lower == existing_company or 
            company_lower == existing_name or
            (existing_company and company_lower in existing_company) or
            (existing_name and company_lower in existing_name)):
            return True
    
    return False

def create_signal_lead(company_name, source_url, source_title):
    """Create a new lead entry from a signal"""
    return {
        "name": "",  # No contact person from signal
        "email": "",
        "company": company_name,
        "bigin_contact_id": "",
        "lead_quality_score": 50,  # Medium quality for signals
        "priority_tier": "MEDIUM",
        "budget_expectation": "To be determined - needs enrichment",
        "tent_recommendations": "To be determined after enrichment",
        "next_steps": [
            "Enrich lead with contact information and details",
            "Verify glamping project legitimacy",
            "Determine budget and timeline"
        ],
        "status": "NEW",
        "last_contact_date": None,
        "notes": f"Discovered via signal monitor: {source_title}. Source: {source_url}",
        "enriched": False,
        "enrichment_sources": [source_url],
        "enrichment_timestamp": None,
        "role": "",
        "website": "",
        "linkedin": ""
    }

def update_stats(data, new_leads_count):
    """Update the stats in the leads data"""
    data['total_leads'] = len(data['leads'])
    # Recalculate stats based on priority_tier
    stats = {"high_priority": 0, "medium_priority": 0, "low_priority": 0}
    for lead in data['leads']:
        tier = lead.get('priority_tier', '').upper()
        if tier == "HIGH":
            stats["high_priority"] += 1
        elif tier == "MEDIUM":
            stats["medium_priority"] += 1
        elif tier == "LOW":
            stats["low_priority"] += 1
    data['stats'] = stats

def main():
    print("Starting Nomadixgear Signal Monitor...")
    
    # Load existing leads
    data = load_leads()
    leads = data.get('leads', [])
    print(f"Loaded {len(leads)} existing leads")
    
    # Determine last run time
    last_run_str = load_last_run()
    try:
        last_run = datetime.fromisoformat(last_run_str)
    except ValueError:
        last_run = datetime.now() - timedelta(days=7)
    
    print(f"Last run: {last_run}")
    print("Searching for new glamping signals...")
    
    # Track new leads to add
    new_leads = []
    processed_urls = set()  # Avoid duplicate URLs
    
    # Perform searches
    for query in SEARCH_QUERIES:
        print(f"  Searching: {query}")
        try:
            results = web_search(query=query, limit=3)
            for result in results['data']['web']:
                url = result['url']
                if url in processed_urls:
                    continue
                processed_urls.add(url)
                
                title = result['title']
                snippet = result['description']
                
                # Extract potential company name
                company_name = extract_company_name(title, snippet)
                if not company_name:
                    continue
                
                # Check for duplicates
                if is_duplicate_lead(leads, company_name):
                    print(f"    Duplicate skipped: {company_name}")
                    continue
                
                # Check if we've already added this company in this run
                if any(lead['company'].lower() == company_name.lower() for lead in new_leads):
                    print(f"    Already added in this run: {company_name}")
                    continue
                
                # Create new lead
                lead = create_signal_lead(company_name, url, title)
                new_leads.append(lead)
                print(f"    New lead found: {company_name}")
                
        except Exception as e:
            print(f"    Error searching for '{query}': {e}")
        
        # Be respectful - delay between queries
        time.sleep(1)
    
    # Add new leads to the dataset
    if new_leads:
        print(f"\nAdding {len(new_leads)} new leads...")
        leads.extend(new_leads)
        data['leads'] = leads
        
        # Update stats
        update_stats(data, len(new_leads))
        
        # Save leads
        save_leads(data)
        print(f"Saved updated leads file. Total leads now: {len(leads)}")
        
        # Update last run time
        save_last_run(datetime.now().isoformat())
        print("Updated last run timestamp.")
    else:
        print("\nNo new leads found from signals.")
        # Still update last run time to avoid repeated searches
        save_last_run(datetime.now().isoformat())
    
    print("Signal monitor completed.")

if __name__ == '__main__':
    main()