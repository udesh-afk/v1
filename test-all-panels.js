import { chromium } from 'playwright';

(async () => {
  console.log('🚀 Testing All Filament Panels\n');
  
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const panels = [
    {
      name: 'Admin Panel',
      url: 'https://admin.mapservices.in/admin',
      loginUrl: 'https://admin.mapservices.in/admin/login',
      email: 'admin@mapservices.in',
      password: 'Admin@123',
      expectedRole: 'Super Admin'
    },
    {
      name: 'Campus Manager Panel',
      url: 'https://admin.mapservices.in/campus-manager',
      loginUrl: 'https://admin.mapservices.in/campus-manager/login',
      email: 'admin@mapservices.in', // Test with Super Admin first
      password: 'Admin@123',
      expectedRole: 'Super Admin (cross-panel)'
    },
    {
      name: 'Rector Panel',
      url: 'https://admin.mapservices.in/rector',
      loginUrl: 'https://admin.mapservices.in/rector/login',
      email: 'admin@mapservices.in',
      password: 'Admin@123',
      expectedRole: 'Super Admin (cross-panel)'
    },
    {
      name: 'College Management Panel',
      url: 'https://admin.mapservices.in/college-mgmt',
      loginUrl: 'https://admin.mapservices.in/college-mgmt/login',
      email: 'admin@mapservices.in',
      password: 'Admin@123',
      expectedRole: 'Super Admin (cross-panel)'
    }
  ];

  const results = [];

  for (const panel of panels) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📋 Testing: ${panel.name}`);
    console.log(`${'='.repeat(60)}`);
    
    const context = await browser.newContext({
      ignoreHTTPSErrors: true,
      viewport: { width: 1920, height: 1080 }
    });
    const page = await context.newPage();

    try {
      // Check if panel exists
      console.log(`  1️⃣  Navigating to ${panel.url}...`);
      const response = await page.goto(panel.url, { 
        waitUntil: 'networkidle',
        timeout: 15000 
      });
      
      const currentUrl = page.url();
      console.log(`     Current URL: ${currentUrl}`);
      
      // Check if redirected to login
      if (currentUrl.includes('/login')) {
        console.log(`  ✅ Panel exists (redirected to login)`);
        
        // Try to login
        console.log(`  2️⃣  Attempting login...`);
        try {
          await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 5000 });
          await page.fill('input[type="email"], input[name="email"]', panel.email);
          await page.fill('input[type="password"], input[name="password"]', panel.password);
          await page.click('button[type="submit"]');
          await page.waitForLoadState('networkidle', { timeout: 15000 });
          await page.waitForTimeout(2000);
          
          const afterLoginUrl = page.url();
          const pageTitle = await page.title();
          const pageContent = await page.content();
          
          console.log(`     After login URL: ${afterLoginUrl}`);
          console.log(`     Page title: ${pageTitle}`);
          
          // Check for 403
          if (pageContent.includes('403') || pageContent.includes('Forbidden')) {
            console.log(`  ❌ Access DENIED (403 Forbidden)`);
            console.log(`     ${panel.expectedRole} cannot access this panel`);
            results.push({
              panel: panel.name,
              status: '403 Forbidden',
              accessible: false,
              note: 'Authorization required - may need specific role'
            });
          } else if (afterLoginUrl.includes(panel.url.split('.in')[1]) && !afterLoginUrl.includes('/login')) {
            console.log(`  ✅ Login SUCCESSFUL`);
            console.log(`     Panel accessible to ${panel.expectedRole}`);
            
            // Take screenshot
            const filename = `screenshots/panel-${panel.name.toLowerCase().replace(/\s+/g, '-')}.png`;
            await page.screenshot({ path: filename, fullPage: false });
            console.log(`     📸 Screenshot saved: ${filename}`);
            
            results.push({
              panel: panel.name,
              status: 'Accessible',
              accessible: true,
              note: `Working correctly for ${panel.expectedRole}`
            });
          } else {
            console.log(`  ⚠️  Login failed or credentials invalid`);
            results.push({
              panel: panel.name,
              status: 'Login Failed',
              accessible: false,
              note: 'Credentials may be incorrect for this panel'
            });
          }
        } catch (loginError) {
          console.log(`  ❌ Login error: ${loginError.message}`);
          results.push({
            panel: panel.name,
            status: 'Login Error',
            accessible: false,
            note: loginError.message
          });
        }
      } else if (response && response.status() === 404) {
        console.log(`  ⚠️  Panel does NOT exist (404 Not Found)`);
        results.push({
          panel: panel.name,
          status: 'Not Found (404)',
          accessible: false,
          note: 'Panel may not be configured yet'
        });
      } else {
        console.log(`  ⚠️  Unexpected response`);
        results.push({
          panel: panel.name,
          status: 'Unknown',
          accessible: false,
          note: `Status: ${response?.status()}`
        });
      }
      
    } catch (error) {
      console.log(`  ❌ Error: ${error.message}`);
      results.push({
        panel: panel.name,
        status: 'Error',
        accessible: false,
        note: error.message
      });
    } finally {
      await context.close();
    }
  }

  await browser.close();

  // Print Summary
  console.log(`\n\n${'='.repeat(60)}`);
  console.log('📊 PANELS TEST SUMMARY');
  console.log(`${'='.repeat(60)}`);
  
  results.forEach(result => {
    const icon = result.accessible ? '✅' : '❌';
    console.log(`${icon} ${result.panel}`);
    console.log(`   Status: ${result.status}`);
    console.log(`   Note: ${result.note}\n`);
  });
  
  const accessibleCount = results.filter(r => r.accessible).length;
  const totalCount = results.length;
  
  console.log(`${'='.repeat(60)}`);
  console.log(`🎯 Result: ${accessibleCount}/${totalCount} panels accessible`);
  console.log(`${'='.repeat(60)}\n`);

  if (accessibleCount > 0) {
    console.log('✅ At least one panel is working!');
  } else {
    console.log('⚠️  No panels are accessible - may need role-specific users');
  }
  
  process.exit(0);
})();


