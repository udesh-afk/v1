import { chromium } from 'playwright';

(async () => {
  console.log('🔍 Checking Admin Panel Sidebar...\n');
  
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  try {
    // Login
    console.log('1. Logging in...');
    await page.goto('https://admin.mapservices.in/admin/login', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });
    await page.fill('input[type="email"]', 'admin@mapservices.in');
    await page.fill('input[type="password"]', 'Admin@123');
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    await page.waitForTimeout(3000);
    
    console.log('✅ Logged in\n');

    // Check for sidebar
    console.log('2. Checking sidebar elements...\n');
    
    // Check for Filament sidebar
    const sidebar = await page.locator('[x-data*="sidebar"], .fi-sidebar, aside, nav[role="navigation"]').count();
    console.log(`   Sidebar elements found: ${sidebar}`);
    
    // Check for navigation items
    const navItems = await page.locator('a[href*="/admin/"], li a, .fi-sidebar-item, [role="menuitem"]').count();
    console.log(`   Navigation links found: ${navItems}`);
    
    // Check for resources in sidebar
    const resources = await page.locator('text=/Tenants|Users|Roles|Campuses|Hostels|Students|Staff/i').count();
    console.log(`   Resource links found: ${resources}`);
    
    // Get page HTML to analyze
    const pageContent = await page.content();
    
    // Check for Filament classes
    const hasFilamentSidebar = pageContent.includes('fi-sidebar') || pageContent.includes('filament-sidebar');
    console.log(`   Filament sidebar classes: ${hasFilamentSidebar ? 'Found' : 'NOT FOUND'}`);
    
    // Check for navigation structure
    const hasNavigation = pageContent.includes('role="navigation"');
    console.log(`   Navigation role: ${hasNavigation ? 'Found' : 'NOT FOUND'}`);
    
    // Take screenshots
    await page.screenshot({ path: 'screenshots/sidebar-check-full.png', fullPage: true });
    console.log('\n📸 Full page screenshot: screenshots/sidebar-check-full.png');
    
    await page.screenshot({ path: 'screenshots/sidebar-check-viewport.png', fullPage: false });
    console.log('📸 Viewport screenshot: screenshots/sidebar-check-viewport.png');
    
    // Check console errors
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log(`   ⚠️  Browser console error: ${msg.text()}`);
      }
    });
    
    // Get all visible text
    const visibleText = await page.evaluate(() => {
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null,
        false
      );
      
      let text = [];
      let node;
      while(node = walker.nextNode()) {
        const trimmed = node.textContent.trim();
        if (trimmed && trimmed.length > 2) {
          text.push(trimmed);
        }
      }
      return text.slice(0, 50); // First 50 text nodes
    });
    
    console.log('\n3. Visible text on page (first 20 items):');
    visibleText.slice(0, 20).forEach((text, i) => {
      console.log(`   ${i + 1}. ${text}`);
    });
    
    // Check AdminPanelProvider resources
    console.log('\n4. Checking for resource registration...');
    const pageSource = await page.content();
    
    if (pageSource.includes('tenants') || pageSource.includes('Tenants')) {
      console.log('   ✅ Tenants resource detected in HTML');
    } else {
      console.log('   ❌ Tenants resource NOT found in HTML');
    }
    
    if (pageSource.includes('users') || pageSource.includes('Users')) {
      console.log('   ✅ Users resource detected in HTML');
    } else {
      console.log('   ❌ Users resource NOT found in HTML');
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    await page.screenshot({ path: 'screenshots/sidebar-error.png', fullPage: true });
  }

  await browser.close();
  console.log('\n✅ Check complete!');
})();


