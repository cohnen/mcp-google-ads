#!/usr/bin/env python3
"""
Google Sheets operations for Nomadixgear.
Usage: python3 sheet-ops.py <read|append> <sheet> <range|values>
"""

import sys
import json
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

# Configuration
SHEET_ID = '1F8pgmiSJV0K66lbFOPDBO8H_LaIi0CGfrukXhD-Gw3g'
TOKEN_FILE = '/Users/clawdbot/clawd/workspace/nomadixgear-project/google-token.json'

def get_service():
    """Build the Google Sheets service."""
    creds = Credentials.from_authorized_user_file(TOKEN_FILE, 
        ['https://www.googleapis.com/auth/spreadsheets'])
    return build('sheets', 'v4', credentials=creds)

def read_sheet(sheet_name, cell_range):
    """Read data from a sheet."""
    service = get_service()
    result = service.spreadsheets().values().get(
        spreadsheetId=SHEET_ID, 
        range=f'{sheet_name}!{cell_range}'
    ).execute()
    
    values = result.get('values', [])
    if not values:
        print("No data found")
    else:
        for row in values:
            print('\t'.join(str(v) for v in row))
    return values

def append_row(sheet_name, values):
    """Append a row to a sheet."""
    service = get_service()
    
    # First, find the next empty row
    result = service.spreadsheets().values().get(
        spreadsheetId=SHEET_ID,
        range=f'{sheet_name}!A:A'
    ).execute()
    
    next_row = len(result.get('values', [])) + 1
    
    body = {'values': [values]}
    result = service.spreadsheets().values().update(
        spreadsheetId=SHEET_ID,
        range=f'{sheet_name}!A{next_row}',
        valueInputOption='USER_ENTERED',
        body=body
    ).execute()
    
    print(f"Appended row to {sheet_name} at row {next_row}")
    return result

def main():
    if len(sys.argv) < 4:
        print(__doc__)
        sys.exit(1)
    
    action = sys.argv[1].lower()
    sheet = sys.argv[2]
    data = sys.argv[3]
    
    if action == 'read':
        read_sheet(sheet, data)
    elif action == 'append':
        # Parse the values from JSON string
        values = json.loads(data)
        append_row(sheet, values)
    else:
        print(f"Unknown action: {action}")
        print(__doc__)
        sys.exit(1)

if __name__ == '__main__':
    main()
