const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://www.dhl.com/track?trackingNumber=5063463904');
  await page.waitForTimeout(3000);
  
  const title = await page.title();
  const content = await page.content();
  
  console.log('Title:', title);
  console.log('Content preview:', content.substring(0, 3000));
  
  await browser.close();
})();
