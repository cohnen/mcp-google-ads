#!/usr/bin/env python3
"""
Calculate relationship health scores for contacts.

Scoring (0-100):
- Recency (30%): Days since last contact
- Frequency (30%): Emails per month
- Reciprocity (20%): Reply rate
- Value (20%): Manual tags (partners, customers, team, personal)

Usage:
    python score-contacts.py --input memory/contacts/email-contacts.json --output memory/contacts/relationship-health.json
"""

import json
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List


def parse_date(date_string: str) -> datetime:
    """
    Parse date string to datetime object.

    Args:
        date_string: Date string (various formats)

    Returns:
        Datetime object or None if parsing fails
    """
    if not date_string:
        return None

    # Try common formats
    formats = [
        '%Y-%m-%dT%H:%M:%SZ',
        '%Y-%m-%dT%H:%M:%S',
        '%Y-%m-%d',
        '%a, %d %b %Y %H:%M:%S %z',
        '%a, %d %b %Y %H:%M:%S',
    ]

    for fmt in formats:
        try:
            return datetime.strptime(date_string, fmt)
        except ValueError:
            continue

    return None


def calculate_recency_score(last_contact_str: str, reference_date: datetime = None) -> float:
    """
    Calculate recency score (0-100).

    - 0-7 days since contact: 100
    - 8-30 days: 80-100 (linear)
    - 31-90 days: 0-80 (linear)
    - 90+ days: 0

    Args:
        last_contact_str: Last contact date string
        reference_date: Reference date for calculation (default: now)

    Returns:
        Recency score (0-100)
    """
    if not last_contact_str:
        return 0.0

    if reference_date is None:
        reference_date = datetime.now()

    last_contact = parse_date(last_contact_str)
    if not last_contact:
        return 0.0

    days_since_contact = (reference_date - last_contact).days

    if days_since_contact < 0:
        return 0.0
    elif days_since_contact <= 7:
        return 100.0
    elif days_since_contact <= 30:
        # Linear: 80 to 100
        return 80.0 + (30 - days_since_contact) / 22 * 20.0
    elif days_since_contact <= 90:
        # Linear: 0 to 80
        return (90 - days_since_contact) / 60 * 80.0
    else:
        return 0.0


def calculate_frequency_score(total_emails: int, days_span: int) -> float:
    """
    Calculate frequency score (0-100).

    Based on emails per month:
    - 10+ emails/month: 100
    - 5-9 emails/month: 80-100
    - 1-4 emails/month: 40-80
    - 0 emails/month: 0

    Args:
        total_emails: Total emails in period
        days_span: Number of days in period

    Returns:
        Frequency score (0-100)
    """
    if days_span <= 0:
        return 0.0

    emails_per_month = (total_emails / days_span) * 30

    if emails_per_month >= 10:
        return 100.0
    elif emails_per_month >= 5:
        # Linear: 80 to 100
        return 80.0 + (emails_per_month - 5) / 5 * 20.0
    elif emails_per_month >= 1:
        # Linear: 40 to 80
        return 40.0 + (emails_per_month - 1) / 4 * 40.0
    else:
        return 0.0


def calculate_reciprocity_score(replies_received: int, emails_sent: int) -> float:
    """
    Calculate reciprocity score (0-100).

    Based on reply rate (replies / sent emails):
    - 50%+ reply rate: 100
    - 25-49%: 80-100
    - 10-24%: 50-80
    - 0-9%: 0-50

    Args:
        replies_received: Number of replies received
        emails_sent: Number of emails sent to contact

    Returns:
        Reciprocity score (0-100)
    """
    if emails_sent == 0:
        return 0.0

    reply_rate = (replies_received / emails_sent) * 100

    if reply_rate >= 50:
        return 100.0
    elif reply_rate >= 25:
        # Linear: 80 to 100
        return 80.0 + (reply_rate - 25) / 25 * 20.0
    elif reply_rate >= 10:
        # Linear: 50 to 80
        return 50.0 + (reply_rate - 10) / 15 * 30.0
    else:
        # Linear: 0 to 50
        return reply_rate / 10 * 50.0


def calculate_value_score(tags: List[str]) -> float:
    """
    Calculate value score based on manual tags (0-100).

    Tag scores:
    - partner, strategic-partner: 100
    - customer, client, key-account: 100
    - team, employee, contractor: 80
    - prospect, lead: 60
    - personal, friend, family: 50
    - vendor, supplier: 40
    - no tag: 50 (default)

    Args:
        tags: List of tags

    Returns:
        Value score (0-100)
    """
    if not tags:
        return 50.0

    tag_scores = {
        'partner': 100,
        'strategic-partner': 100,
        'customer': 100,
        'client': 100,
        'key-account': 100,
        'team': 80,
        'employee': 80,
        'contractor': 80,
        'prospect': 60,
        'lead': 60,
        'personal': 50,
        'friend': 50,
        'family': 50,
        'vendor': 40,
        'supplier': 40,
    }

    # Use highest-scoring tag
    max_score = 0.0
    for tag in tags:
        tag_lower = tag.lower()
        if tag_lower in tag_scores:
            max_score = max(max_score, tag_scores[tag_lower])

    return max_score if max_score > 0 else 50.0


def calculate_health_score(contact: Dict, days_span: int = 30) -> Dict:
    """
    Calculate overall health score for a contact.

    Args:
        contact: Contact dictionary
        days_span: Number of days in analysis period

    Returns:
        Dictionary with health score and component scores
    """
    total_interactions = contact['total_emails_sent'] + contact['total_emails_received']

    # Calculate component scores
    recency = calculate_recency_score(contact['last_contact'])
    frequency = calculate_frequency_score(total_interactions, days_span)
    reciprocity = calculate_reciprocity_score(contact['replies_received'], contact['total_emails_sent'])
    value = calculate_value_score(contact.get('tags', []))

    # Weighted average
    health_score = (
        recency * 0.30 +
        frequency * 0.30 +
        reciprocity * 0.20 +
        value * 0.20
    )

    # Clamp to 0-100
    health_score = max(0.0, min(100.0, health_score))

    return {
        'health_score': round(health_score, 1),
        'recency_score': round(recency, 1),
        'frequency_score': round(frequency, 1),
        'reciprocity_score': round(reciprocity, 1),
        'value_score': round(value, 1),
        'total_interactions': total_interactions,
        'days_since_contact': calculate_days_since(contact['last_contact'])
    }


def calculate_days_since(last_contact_str: str) -> int:
    """Calculate days since last contact."""
    last_contact = parse_date(last_contact_str)
    if not last_contact:
        return 999  # Very old/unknown

    days = (datetime.now() - last_contact).days
    return max(0, days)


def score_all_contacts(contacts: Dict[str, Dict], days_span: int = 30) -> Dict[str, Dict]:
    """
    Calculate health scores for all contacts.

    Args:
        contacts: Dictionary of contacts
        days_span: Number of days in analysis period

    Returns:
        Dictionary of contacts with health scores
    """
    scored_contacts = {}

    for email, contact in contacts.items():
        scores = calculate_health_score(contact, days_span)

        # Merge scores with contact data
        scored_contacts[email] = {
            **contact,
            **scores
        }

    return scored_contacts


def generate_report(scored_contacts: Dict[str, Dict], limit: int = 10) -> Dict:
    """
    Generate summary report from scored contacts.

    Args:
        scored_contacts: Dictionary of scored contacts
        limit: Number of contacts to include in each section

    Returns:
        Report dictionary
    """
    # Sort by health score descending
    sorted_by_health = sorted(
        scored_contacts.values(),
        key=lambda x: x['health_score'],
        reverse=True
    )

    # Sort by days since contact ascending (oldest first)
    sorted_by_recency = sorted(
        scored_contacts.values(),
        key=lambda x: x['days_since_contact'],
        reverse=True
    )

    # Filter partners
    partners = [
        c for c in scored_contacts.values()
        if any(tag in ['partner', 'strategic-partner'] for tag in c.get('tags', []))
    ]
    sorted_partners = sorted(partners, key=lambda x: x['days_since_contact'], reverse=True)

    # Filter customers
    customers = [
        c for c in scored_contacts.values()
        if any(tag in ['customer', 'client', 'key-account'] for tag in c.get('tags', []))
    ]
    sorted_customers = sorted(customers, key=lambda x: x['days_since_contact'], reverse=True)

    return {
        'keep_it_up': sorted_by_health[:limit],
        'reach_out_this_week': sorted_by_recency[:limit],
        'partners_to_check': sorted_partners[:limit],
        'customers_to_check': sorted_customers[:limit],
        'total_contacts': len(scored_contacts),
        'average_health_score': sum(c['health_score'] for c in scored_contacts.values()) / len(scored_contacts) if scored_contacts else 0
    }


def save_scored_contacts(scored_contacts: Dict[str, Dict], output_path: str):
    """Save scored contacts to JSON file."""
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    with open(output_path, 'w') as f:
        json.dump(scored_contacts, f, indent=2)

    print(f"✅ Saved scored contacts to {output_path}")


def main():
    """Main scoring function."""
    import argparse

    parser = argparse.ArgumentParser(description='Calculate relationship health scores')
    parser.add_argument('--input', type=str, required=True, help='Input contacts JSON file')
    parser.add_argument('--output', type=str, default='memory/contacts/relationship-health.json',
                        help='Output JSON file path')
    parser.add_argument('--days', type=int, default=30, help='Days in analysis period')

    args = parser.parse_args()

    # Load contacts
    print(f"📊 Loading contacts from {args.input}...")

    try:
        with open(args.input, 'r') as f:
            contacts = json.load(f)
    except FileNotFoundError:
        print(f"❌ File not found: {args.input}")
        return
    except json.JSONDecodeError as e:
        print(f"❌ Error parsing JSON: {e}")
        return

    print(f"✅ Loaded {len(contacts)} contacts")

    # Score contacts
    print(f"🔢 Calculating health scores (last {args.days} days)...")

    scored_contacts = score_all_contacts(contacts, args.days)

    # Generate report
    report = generate_report(scored_contacts)

    print(f"\n📊 Report Summary:")
    print(f"  - Total contacts: {report['total_contacts']}")
    print(f"  - Average health score: {report['average_health_score']:.1f}/100")

    # Save results
    save_scored_contacts(scored_contacts, args.output)

    # Print top sections
    print(f"\n🔥 Top 5 to KEEP UP:")
    for contact in report['keep_it_up'][:5]:
        name = contact['name'] or contact['email']
        print(f"  - {name}: {contact['health_score']}/100 | Last: {contact['days_since_contact']} days ago")

    print(f"\n⚠️ Top 5 to REACH OUT:")
    for contact in report['reach_out_this_week'][:5]:
        name = contact['name'] or contact['email']
        print(f"  - {name}: {contact['health_score']}/100 | Last: {contact['days_since_contact']} days ago")


if __name__ == '__main__':
    main()
