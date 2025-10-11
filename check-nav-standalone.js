const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('Navigating to login page...');
    await page.goto('http://localhost:8000/admin/login');
    
    console.log('Filling login form...');
    await page.locator('input[type="email"]').fill('admin@map.dev');
    await page.locator('input[type="password"]').fill('SuperAdmin123!');
    
    console.log('Submitting form...');
    await page.locator('button[type="submit"]').click();
    
    console.log('Waiting for dashboard...');
    await page.waitForURL('**/admin', { timeout: 10000 });
    await page.waitForLoadState('networkidle');
    
    // Take screenshots
    console.log('Taking screenshots...');
    await page.screenshot({ 
      path: '/Users/paragmasteh/Downloads/MAP/super-admin-dashboard-full.png', 
      fullPage: true 
    });
    
    const sidebar = page.locator('aside');
    if (await sidebar.count() > 0) {
      await sidebar.screenshot({ 
        path: '/Users/paragmasteh/Downloads/MAP/super-admin-sidebar.png' 
      });
    }
    
    // Get navigation details
    console.log('\n=== NAVIGATION ANALYSIS ===\n');
    
    const navItems = await page.locator('[class*="fi-sidebar-item"]').allTextContents();
    console.log('Navigation Items:', navItems.length);
    navItems.forEach((item, i) => console.log(`  ${i + 1}. ${item.trim()}`));
    
    console.log('\n');
    const navGroups = await page.locator('[class*="fi-sidebar-group"] [class*="label"]').allTextContents();
    console.log('Navigation Groups:', navGroups.length);
    navGroups.forEach((group, i) => console.log(`  ${i + 1}. ${group.trim()}`));
    
    console.log('\n');
    const links = await page.locator('aside a[class*="fi-sidebar-item"]').allTextContents();
    console.log('All Sidebar Links:', links.length);
    links.forEach((link, i) => console.log(`  ${i + 1}. ${link.trim()}`));
    
    console.log('\n✓ Screenshots saved to /Users/paragmasteh/Downloads/MAP/');
    console.log('  - super-admin-dashboard-full.png');
    console.log('  - super-admin-sidebar.png');
    
    // Keep browser open for 5 seconds for manual inspection
    await page.waitForTimeout(5000);
    
  } catch (error) {
    console.error('Error:', error);
    await page.screenshot({ 
      path: '/Users/paragmasteh/Downloads/MAP/error-screenshot.png' 
    });
  } finally {
    await browser.close();
  }
})();

