import { chromium } from 'playwright';

(async () => {
  console.log('🧪 Testing All Admin Panel Resources\n');
  
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  const results = {
    passed: [],
    failed: [],
    warnings: []
  };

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
    await page.waitForTimeout(2000);
    
    console.log('✅ Logged in\n');

    // Test resources
    const resources = [
      { name: 'Dashboard', path: '/admin', label: 'Dashboard' },
      { name: 'Reports', path: '/admin/reports', label: 'Reports' },
      { name: 'Staff Users', path: '/admin/staff-users', label: 'Staff Users' },
      { name: 'All Staff', path: '/admin/staff-managements', label: 'Staff Management' },
      { name: 'Onboarding Wizard', path: '/admin/onboarding-wizard', label: 'Onboarding' },
      { name: 'Tenants', path: '/admin/tenants', label: 'Tenants' },
      { name: 'Campuses', path: '/admin/campus-views', label: 'Campus' },
      { name: 'Hostels', path: '/admin/hostel-views', label: 'Hostel' },
      { name: 'Students', path: '/admin/student-views', label: 'Student' },
      { name: 'System Settings', path: '/admin/system-settings', label: 'Settings' },
    ];

    console.log('2. Testing all resources...\n');
    
    for (const resource of resources) {
      try {
        console.log(`   Testing: ${resource.name}...`);
        
        const response = await page.goto(`https://admin.mapservices.in${resource.path}`, {
          waitUntil: 'networkidle',
          timeout: 20000
        });
        
        await page.waitForTimeout(2000);
        
        const status = response.status();
        const pageContent = await page.content();
        const title = await page.title();
        
        // Check for errors
        if (status === 403) {
          results.failed.push({
            resource: resource.name,
            error: '403 Forbidden',
            path: resource.path
          });
          console.log(`      ❌ 403 Forbidden\n`);
        } else if (status === 404) {
          results.failed.push({
            resource: resource.name,
            error: '404 Not Found',
            path: resource.path
          });
          console.log(`      ❌ 404 Not Found\n`);
        } else if (status === 500) {
          results.failed.push({
            resource: resource.name,
            error: '500 Server Error',
            path: resource.path
          });
          console.log(`      ❌ 500 Server Error\n`);
        } else if (pageContent.includes('Forbidden') && !pageContent.includes(resource.label)) {
          results.warnings.push({
            resource: resource.name,
            issue: 'Page loaded but may show forbidden message',
            path: resource.path
          });
          console.log(`      ⚠️  Warning: May have access issues\n`);
        } else if (status === 200) {
          results.passed.push({
            resource: resource.name,
            path: resource.path,
            title: title
          });
          console.log(`      ✅ Loaded successfully (${status})\n`);
        } else {
          results.warnings.push({
            resource: resource.name,
            issue: `Unexpected status: ${status}`,
            path: resource.path
          });
          console.log(`      ⚠️  Unexpected status: ${status}\n`);
        }
        
      } catch (error) {
        results.failed.push({
          resource: resource.name,
          error: error.message,
          path: resource.path
        });
        console.log(`      ❌ Error: ${error.message}\n`);
      }
    }
    
    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST SUMMARY\n');
    console.log(`✅ Passed: ${results.passed.length}`);
    console.log(`❌ Failed: ${results.failed.length}`);
    console.log(`⚠️  Warnings: ${results.warnings.length}`);
    console.log('='.repeat(60) + '\n');
    
    if (results.failed.length > 0) {
      console.log('❌ Failed Resources:');
      results.failed.forEach(r => {
        console.log(`   - ${r.resource}: ${r.error} (${r.path})`);
      });
      console.log('');
    }
    
    if (results.warnings.length > 0) {
      console.log('⚠️  Warnings:');
      results.warnings.forEach(r => {
        console.log(`   - ${r.resource}: ${r.issue} (${r.path})`);
      });
      console.log('');
    }
    
    if (results.passed.length > 0) {
      console.log('✅ Passed Resources:');
      results.passed.forEach(r => {
        console.log(`   - ${r.resource} (${r.path})`);
      });
      console.log('');
    }
    
    // Take final screenshot
    await page.goto('https://admin.mapservices.in/admin', { waitUntil: 'networkidle' });
    await page.screenshot({ path: 'screenshots/all-resources-test-complete.png', fullPage: true });
    console.log('📸 Final screenshot saved: screenshots/all-resources-test-complete.png\n');
    
  } catch (error) {
    console.error('\n❌ Fatal Error:', error.message);
    await page.screenshot({ path: 'screenshots/test-error.png', fullPage: true });
  }

  await browser.close();
  
  // Exit with error code if any tests failed
  process.exit(results.failed.length > 0 ? 1 : 0);
})();


