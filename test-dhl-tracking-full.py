#!/usr/bin/env python3
"""Extract full DHL tracking details for Jessica Filkins"""
import sys
sys.path.insert(0, '/Users/clawdbot/clawd/venv-undetected/lib/python3.13/site-packages')

import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.keys import Keys

print("🚀 Launching undetected Chrome for DHL tracking...")

options = uc.ChromeOptions()
options.add_argument('--no-sandbox')
options.add_argument('--disable-dev-shm-usage')

driver = uc.Chrome(options=options, version_main=144)

try:
    print("🌐 Loading DHL tracking...")
    driver.get('https://www.dhl.com/track?trackingNumber=5063463904')
    
    wait = WebDriverWait(driver, 20)
    wait.until(EC.presence_of_element_located((By.TAG_NAME, "body")))
    
    print("✅ Page loaded!\n")
    
    # Try to find the tracking input and submit
    try:
        # Look for input field
        input_field = driver.find_element(By.CSS_SELECTOR, "input[name='trackingNumber'], input[placeholder*='número'], input[placeholder*='number']")
        print(f"📍 Found input field")
        
        # Clear and enter tracking number
        input_field.clear()
        input_field.send_keys("5063463904")
        print(f"📝 Entered tracking: 5063463904")
        
        # Find and click submit button
        submit_button = driver.find_element(By.CSS_SELECTOR, "button[type='submit'], button:contains('Rastrear'), button:contains('Track')")
        submit_button.click()
        print(f"🔍 Submitted tracking request")
        
        # Wait for results
        wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".results, .shipment-status, .delivery-status, .tracking-result")))
        
    except Exception as e:
        print(f"⚠️ Couldn't interact with form: {e}")
        print("🔍 Checking if results already visible...")
    
    # Extract tracking details
    page_text = driver.find_element(By.TAG_NAME, "body").text
    
    print("\n" + "="*60)
    print("📦 DHL TRACKING RESULTS")
    print("="*60)
    print(f"Tracking: 5063463904")
    print(f"Recipient: Jessica Filkins")
    print("="*60 + "\n")
    
    # Look for status, location, dates
    keywords = ["entregado", "delivery", "transit", "transito", "customs", "aduana", 
                "costa rica", "fecha", "date", "estado", "status", "location"]
    
    found_info = []
    for keyword in keywords:
        if keyword.lower() in page_text.lower():
            # Find the sentence containing the keyword
            lines = page_text.split('\n')
            for line in lines:
                if keyword.lower() in line.lower() and len(line.strip()) > 10:
                    found_info.append(line.strip())
    
    if found_info:
        print("🎯 Found relevant tracking info:")
        for info in found_info[:10]:  # Show first 10 matches
            if len(info) < 200:  # Only reasonably long lines
                print(f"  • {info}")
    
    print("\n📄 Full page text (first 2000 chars):")
    print(page_text[:2000])
    
    # Check for specific status messages
    print("\n" + "="*60)
    print("🔍 STATUS ANALYSIS:")
    print("="*60)
    
    if "entregado" in page_text.lower() or "delivered" in page_text.lower():
        print("✅ Status: DELIVERED")
    elif "transito" in page_text.lower() or "transit" in page_text.lower():
        print("🚚 Status: IN TRANSIT")
    elif "customs" in page_text.lower() or "aduana" in page_text.lower():
        print("🏛️ Status: IN CUSTOMS")
    elif "process" in page_text.lower():
        print("⏳ Status: PROCESSING")
    else:
        print("❓ Status: Unable to determine from page content")
    
    print("="*60)
    
except Exception as e:
    print(f"❌ ERROR: {e}")
    import traceback
    traceback.print_exc()
    
finally:
    print("\n🛑 Closing browser...")
    driver.quit()
    print("Done!")
