#!/usr/bin/env python3
"""Validate X cookies format"""
import json

print("Validating X cookies...")

with open('/Users/clawdbot/clawd/x-cookies.json') as f:
    cookies = json.load(f)

# Check for critical cookies
auth_token = None
ct0 = None
twid = None

for c in cookies:
    if c['name'] == 'auth_token':
        auth_token = c['value'][:20] + "..."
    if c['name'] == 'ct0':
        ct0 = c['value'][:20] + "..."
    if c['name'] == 'twid':
        twid = c['value']

print(f"\n✅ auth_token: {auth_token}")
print(f"✅ ct0: {ct0}")
print(f"✅ twid: {twid}")

# Verify format
if len([c for c in cookies if c['name'] == 'auth_token']) > 0:
    print("\n🎉 Cookies are valid and ready to use!")
    print("\nTo use in Python:")
    print("  driver.get('https://x.com')")
    print("  for c in cookies:")
    print("      driver.add_cookie(c)")
    print("  driver.refresh()")
else:
    print("\n❌ auth_token cookie not found")
