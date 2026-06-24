const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // Login
  await page.goto('https://ai.withjai.com/wp-login.php');
  await page.fill('#user_login', 'clawver');
  await page.fill('#user_pass', 'bZ98XaNYks6W');
  await Promise.all([page.waitForNavigation(), page.click('#wp-submit')]);
  console.log("Logged in:", page.url());
  
  // Go to Dashboard to get the nonce
  await page.goto('https://ai.withjai.com/wp-admin/');
  const nonce = await page.evaluate(() => window.wpApiSettings?.nonce || '');
  console.log("Nonce:", nonce ? "got it" : "MISSING");
  
  // Check what the current theme_mods look like
  const current = await page.evaluate(async (nonce) => {
    const r = await fetch('/wp-json/wp/v2/settings', {
      headers: { 'X-WP-Nonce': nonce }
    });
    return await r.json();
  }, nonce);
  console.log("Settings keys:", Object.keys(current).join(', '));
  
  // Check if we can get theme_mods via a custom endpoint or admin-ajax
  // First, let's see all the available admin-ajax actions by trying the options endpoint
  const optionsResult = await page.evaluate(async (nonce) => {
    // Try the WP REST API to update a custom option via the settings route
    // Actually, let's try admin-ajax.php with a valid action
    try {
      const r = await fetch('/wp-admin/admin-ajax.php', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/x-www-form-urlencoded',
          'X-WP-Nonce': nonce
        },
        body: new URLSearchParams({
          action: 'heartbeat',
          _nonce: nonce
        }).toString()
      });
      const data = await r.json();
      if (data.error) return { error: data.error };
      
      // Now try to directly update option via the options-general or via the customizer save
      // The most reliable approach: use update_option via a direct POST to admin-post.php
      // Or use the REST API /wp/v2/settings to set what we can, and use admin-ajax for the rest
      
      return { heartbeat: 'ok' };
    } catch(e) {
      return { error: e.toString() };
    }
  }, nonce);
  console.log("Options attempt:", JSON.stringify(optionsResult));
  
  // Try to go to the theme customizer and set via wp.customize
  await page.goto('https://ai.withjai.com/wp-admin/customize.php?theme=blocksy');
  await page.waitForSelector('#customize-controls', { timeout: 10000 }).catch(() => console.log("Customizer controls not found, waiting..."));
  await page.waitForTimeout(3000);
  
  // Check if wp.customize is available in the customizer frame
  const customizeResult = await page.evaluate(async () => {
    // wp.customize exists in the customizer's parent frame
    if (typeof wp !== 'undefined' && wp.customize) {
      return { hasCustomize: true };
    }
    // Try the iframe
    const iframe = document.querySelector('iframe[name="customize-preview"]');
    if (iframe) {
      return { hasIframe: true, src: iframe.src };
    }
    return { 
      hasCustomize: false,
      hasWp: typeof wp !== 'undefined',
      pageTitle: document.title 
    };
  });
  console.log("Customizer state:", JSON.stringify(customizeResult));
  
  // Since setting via customizer JS is complex, let's try a direct option update
  // Using the WP REST API with authentication via nonce + the custom endpoint approach
  // Create a temporary REST endpoint or use an existing one
  
  // Let's try: go to theme options page and check what endpoints blocksy exposes
  await page.goto('https://ai.withjai.com/wp-admin/customize.php?theme=blocksy&autofocus[panel]=blocksy-general-panel');
  await page.waitForTimeout(2000);
  
  // Check page for blocksy settings links
  const panelLinks = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a')).map(a => ({
      text: a.textContent?.trim(),
      href: a.href
    })).filter(l => l.text && l.text.length > 0 && l.text.length < 100);
    return links;
  });
  
  console.log("Customizer links count:", panelLinks.length);
  // Check if there's a Blocksy settings page outside the customizer
  await page.goto('https://ai.withjai.com/wp-admin/themes.php?page=ct-dashboard');
  await page.waitForTimeout(2000);
  const dashboardLinks = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a')).map(a => ({
      text: a.textContent?.trim()?.slice(0, 40),
      href: a.href?.slice(0, 80)
    })).filter(l => l.text);
  });
  console.log("Dashboard links:", JSON.stringify(dashboardLinks.slice(0, 15)));
  
  await browser.close();
})();
