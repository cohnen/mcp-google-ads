#!/usr/bin/env python3
"""Test X authentication with loaded cookies"""
import sys
import json
import time
sys.path.insert(0, '/Users/clawdbot/clawd/venv-undetected/lib/python3.13/site-packages')

import undetected_chromedriver as uc
from selenium.webdriver.common.by import By

print("🚀 Testing X authentication with cookies...")

# Load cookies
with open('/Users/clawdbot/clawd/x-cookies.json', 'r') as f:
    cookies = json.load(f)

# Configure Chrome
options = uc.ChromeOptions()
options.add_argument('--no-sandbox')
options.add_argument('--window-size=1280,720')

# Launch browser
driver = uc.Chrome(options=options, version_main=144)

try:
    print("🌐 Navigating to x.com...")
    driver.get('https://x.com')
    time.sleep(3)
    
    # Add cookies
    print("🍪 Loading cookies...")
    for cookie in cookies:
        try:
            # Handle domain format
            if cookie['domain'].startswith('.'):
                cookie['domain'] = cookie['domain'][1:]
            
            driver.add_cookie({
                'name': cookie['name'],
                'value': cookie['value'],
                'domain': cookie['domain'],
                'path': cookie['path'],
                'secure': cookie['secure'],
                'httpOnly': cookie.get('httpOnly', False)
            })
        except Exception as e:
            print(f"⚠️ Cookie {cookie['name']}: {e}")
    
    print("🔄 Refreshing with cookies...")
    driver.refresh()
    time.sleep(5)
    
    # Check if authenticated
    print("\n" + "="*60)
    print("🔍 CHECKING AUTHENTICATION")
    print("="*60)
    
    # Look for username or authenticated elements
    page_source = driver.page_source.lower()
    
    if "home" in page_source or "following" in page_source or "for you" in page_source:
        print("✅ AUTHENTICATED! — Feed/Home visible")
    else:
        print("❓ Checking username element...")
    
    # Try to find username
    try:
        # Look for username display
        username_elements = driver.find_elements(By.CSS_SELECTOR, "[data-testid='UserName']")
        if username_elements:
            print(f"✅ Username found: {username_elements[0].text}")
        else:
            print("⚠️ No username element found")
    except:
        pass
    
    # Get page info
    print(f"\n📄 Title: {driver.title}")
    
    # Check URL
    current_url = driver.current_url
    print(f"🔗 URL: {current_url}")
    
    if "home" in current_url or "x.com/" == current_url or "x.com/home" in current_url:
        print("\n🎉 SUCCESS! Authenticated access to X")
    else:
        print(f"\n⚠️ Partial success — may need additional verification")
    
    # Try to access notifications
    print("\n🔔 Testing notifications access...")
    driver.get('https://x.com/notifications')
    time.sleep(3)
    
    notif_title = driver.title
    print(f"Notifications page title: {notif_title}")
    
    if "Notifications" in notif_title or "Notificaciones" in notif_title:
        print("✅ Notifications accessible!")
    else:
        print("⚠️ Notifications may require re-auth")
    
    print("\n" + "="*60)
    print("✅ COOKIE AUTH TEST COMPLETE")
    print("="*60)
    
except Exception as e:
    print(f"❌ ERROR: {e}")
    import traceback
    traceback.print_exc()
    
finally:
    print("\n🛑 Closing browser...")
    driver.quit()
    print("Done!")
