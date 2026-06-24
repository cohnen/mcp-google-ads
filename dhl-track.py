#!/usr/bin/env python3
"""Extract DHL tracking for Jessica Filkins - 5063463904"""
import sys
sys.path.insert(0, '/Users/clawdbot/clawd/venv-undetected/lib/python3.13/site-packages')

import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

def track_dhl(tracking_number):
    print(f"🚀 Tracking DHL: {tracking_number}")
    
    options = uc.ChromeOptions()
    options.add_argument('--no-sandbox')
    options.add_argument('--window-size=1280x720')
    
    driver = uc.Chrome(options=options, version_main=144)
    
    try:
        # Use direct tracking URL
        url = f"https://www.dhl.com/mx-es/home/tracking/tracking-ecommerce.html?submit=1&trackingNumber={tracking_number}"
        driver.get(url)
        
        print("⏳ Waiting for results to load...")
        wait = WebDriverWait(driver, 15)
        
        # Wait for either shipment status or no results message
        wait.until(EC.presence_of_element_located((By.TAG_NAME, "body")))
        
        # Get all text
        text = driver.find_element(By.TAG_NAME, "body").text
        
        print(f"\n{'='*60}")
        print(f"📦 DHL TRACKING: {tracking_number}")
        print(f"{'='*60}")
        
        # Check for key status phrases
        status_indicators = {
            "delivered": ["entregado", "delivered", "completado"],
            "transit": ["tránsito", "transit", "en camino", "proceso"],
            "customs": ["aduana", "customs", "clearance"],
            "exception": ["excepción", "exception", "retraso", "delay"]
        }
        
        found_status = None
        for status, keywords in status_indicators.items():
            for keyword in keywords:
                if keyword in text.lower():
                    found_status = status
                    break
            if found_status:
                break
        
        if found_status:
            status_emoji = {
                "delivered": "✅",
                "transit": "🚚", 
                "customs": "🏛️",
                "exception": "⚠️"
            }
            print(f"{status_emoji.get(found_status, '❓')} Status: {found_status.upper()}")
        else:
            print("❓ Status: Unable to determine from page")
        
        # Look for date/location info
        print(f"\n📝 Page content preview:")
        # Clean up and get first 1500 chars
        clean_text = text.replace('\n\n\n', '\n').strip()
        print(clean_text[:1500])
        
        return {
            "tracking": tracking_number,
            "status": found_status,
            "page_title": driver.title
        }
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return None
        
    finally:
        driver.quit()

if __name__ == "__main__":
    result = track_dhl("5063463904")
    if result:
        print(f"\n{'='*60}")
        print(f"✅ Tracking complete for {result['tracking']}")
