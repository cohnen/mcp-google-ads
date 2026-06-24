#!/usr/bin/env python3
"""
Extract email contacts from Gmail using gog CLI.

Usage:
    python extract-emails.py --days 7 --output memory/contacts/email-contacts.json
"""

import json
import subprocess
import re
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List, Set


def run_gog_search(days: int, max_results: int = 100) -> List[Dict]:
    """
    Run gog gmail search for emails in the past N days.

    Args:
        days: Number of days to look back
        max_results: Maximum number of emails to fetch

    Returns:
        List of email dictionaries with sender, recipient, date, subject
    """
    # Build search query for last N days
    query = f"after:{(datetime.now() - timedelta(days=days)).strftime('%Y/%m/%d')}"

    try:
        # Run gog gmail search
        result = subprocess.run(
            ['gog', 'gmail', 'search', query, '--max', str(max_results), '--json'],
            capture_output=True,
            text=True,
            check=True
        )

        emails = json.loads(result.stdout)
        return emails

    except subprocess.CalledProcessError as e:
        print(f"❌ Error running gog gmail search: {e}")
        return []
    except json.JSONDecodeError as e:
        print(f"❌ Error parsing gog output: {e}")
        return []


def extract_email_address(email_string: str) -> str:
    """
    Extract clean email address from "Name <email@domain.com>" format.

    Args:
        email_string: Raw email string

    Returns:
        Clean email address
    """
    # Match email in angle brackets
    match = re.search(r'<([^>]+)>', email_string)
    if match:
        return match.group(1).lower()

    # No brackets, return as-is (lowercase)
    return email_string.lower().strip()


def extract_contacts_from_emails(emails: List[Dict]) -> Dict[str, Dict]:
    """
    Extract unique contacts from emails and build interaction history.

    Args:
        emails: List of email dictionaries

    Returns:
        Dictionary of contacts with interaction history
    """
    contacts: Dict[str, Dict] = {}

    for email in emails:
        # Extract sender
        sender_raw = email.get('from', '')
        sender_email = extract_email_address(sender_raw)

        if not sender_email or '@' not in sender_email:
            continue

        # Skip common no-reply addresses
        if 'noreply' in sender_email or 'no-reply' in sender_email:
            continue

        # Extract recipients
        recipients_raw = email.get('to', '')
        recipient_emails = [
            extract_email_address(r.strip())
            for r in recipients_raw.split(',')
            if extract_email_address(r.strip())
        ]

        # Get email details
        email_date = email.get('date', '')
        email_subject = email.get('subject', '')
        email_id = email.get('id', '')

        # Initialize contact if not exists
        if sender_email not in contacts:
            contacts[sender_email] = {
                'email': sender_email,
                'name': '',
                'first_contact': email_date,
                'last_contact': email_date,
                'total_emails_sent': 0,
                'total_emails_received': 0,
                'replies_received': 0,
                'subjects': [],
                'tags': []
            }

        # Update contact
        contact = contacts[sender_email]

        # Try to extract name from sender
        name_match = re.match(r'(.+?)\s*<', sender_raw)
        if name_match:
            contact['name'] = name_match.group(1).strip()

        # Update dates
        if contact['first_contact'] > email_date:
            contact['first_contact'] = email_date
        if contact['last_contact'] < email_date:
            contact['last_contact'] = email_date

        # Track if this is a reply (based on subject prefix)
        is_reply = email_subject.lower().startswith(('re:', '答复:', '回复:'))

        # Count emails (incoming from this contact)
        contact['total_emails_received'] += 1

        # Track replies
        if is_reply:
            contact['replies_received'] += 1

        # Track subjects
        if email_subject and email_subject not in contact['subjects']:
            contact['subjects'].append(email_subject)

        # Also track recipients (people Jai emailed)
        for recipient_email in recipient_emails:
            if '@' not in recipient_email or 'noreply' in recipient_email:
                continue

            if recipient_email not in contacts:
                contacts[recipient_email] = {
                    'email': recipient_email,
                    'name': '',
                    'first_contact': email_date,
                    'last_contact': email_date,
                    'total_emails_sent': 0,
                    'total_emails_received': 0,
                    'replies_received': 0,
                    'subjects': [],
                    'tags': []
                }

            # Count outgoing emails
            contacts[recipient_email]['total_emails_sent'] += 1

    return contacts


def save_contacts(contacts: Dict[str, Dict], output_path: str):
    """
    Save contacts to JSON file.

    Args:
        contacts: Dictionary of contacts
        output_path: Path to save JSON file
    """
    # Create output directory if needed
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    # Save to file
    with open(output_path, 'w') as f:
        json.dump(contacts, f, indent=2)

    print(f"✅ Saved {len(contacts)} contacts to {output_path}")


def main():
    """Main extraction function."""
    import argparse

    parser = argparse.ArgumentParser(description='Extract contacts from Gmail')
    parser.add_argument('--days', type=int, default=7, help='Days to look back')
    parser.add_argument('--max', type=int, default=100, help='Maximum emails to fetch')
    parser.add_argument('--output', type=str, default='memory/contacts/email-contacts.json',
                        help='Output JSON file path')

    args = parser.parse_args()

    print(f"🔍 Extracting emails from last {args.days} days...")

    # Fetch emails
    emails = run_gog_search(args.days, args.max)

    if not emails:
        print("⚠️ No emails found")
        return

    print(f"📧 Found {len(emails)} emails")

    # Extract contacts
    contacts = extract_contacts_from_emails(emails)

    print(f"👥 Extracted {len(contacts)} unique contacts")

    # Save contacts
    save_contacts(contacts, args.output)

    # Print summary
    print("\n📊 Summary:")
    print(f"  - Total contacts: {len(contacts)}")
    print(f"  - With names: {len([c for c in contacts.values() if c['name']])}")

    # Show top 5 contacts by total interactions
    sorted_contacts = sorted(
        contacts.values(),
        key=lambda x: x['total_emails_sent'] + x['total_emails_received'],
        reverse=True
    )[:5]

    print(f"\n🔥 Top 5 contacts by interactions:")
    for contact in sorted_contacts:
        total = contact['total_emails_sent'] + contact['total_emails_received']
        print(f"  - {contact['name'] or contact['email']}: {total} interactions")


if __name__ == '__main__':
    main()
