const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  console.log("Navigating to login...");
  await page.goto('https://ai.withjai.com/wp-login.php');
  
  console.log("Filling form...");
  await page.fill('#user_login', 'clawver');
  await page.fill('#user_pass', 'bZ98XaNYks6W');
  
  console.log("Submitting...");
  await Promise.all([
    page.waitForNavigation(),
    page.click('#wp-submit')
  ]);
  
  console.log("Logged in. URL:", page.url());
  
  // Navigate to customize
  await page.goto('https://ai.withjai.com/wp-admin/customize.php');
  console.log("Customizer opened.");
  
  await browser.close();
})();
