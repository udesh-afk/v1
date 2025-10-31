const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  
  console.log('🔐 Logging in...');
  await page.goto('https://app.mapservices.in/admin/login');
  await page.fill('input[type="email"]', 'admin@mapservices.in');
  await page.fill('input[type="password"]', 'Admin@123');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/admin');
  console.log('✅ Logged in successfully\n');
  
  // Pages to test
  const pagesToTest = [
    { name: 'Dashboard', url: '/admin' },
    { name: 'Tenants', url: '/admin/tenants' },
    { name: 'Campuses', url: '/admin/campuses' },
    { name: 'Hostels', url: '/admin/hostels' },
    { name: 'Students', url: '/admin/students' },
    { name: 'Staff Management', url: '/admin/staff-managements' },
    { name: 'Staff Users', url: '/admin/staff-users' },
    { name: 'Roles', url: '/admin/roles' },
    { name: 'Permissions', url: '/admin/permissions' },
    { name: 'Onboarding Wizard', url: '/admin/wizard' },
  ];
  
  console.log('🧪 Testing all admin pages...\n');
  const results = [];
  
  for (const testPage of pagesToTest) {
    try {
      console.log(`📄 Testing: ${testPage.name}...`);
      const response = await page.goto(`https://app.mapservices.in${testPage.url}`, {
        waitUntil: 'networkidle',
        timeout: 30000
      });
      
      const status = response.status();
      const bodyText = await page.textContent('body');
      
      // Check for errors
      const has500 = status === 500 || bodyText.includes('500') || bodyText.includes('Server Error');
      const has403 = status === 403 || bodyText.includes('403') || bodyText.includes('Forbidden');
      const hasError = has500 || has403 || bodyText.toLowerCase().includes('error');
      
      const result = {
        page: testPage.name,
        status: status,
        ok: !hasError && status === 200,
        message: hasError ? 'ERROR DETECTED' : 'OK'
      };
      
      results.push(result);
      
      if (result.ok) {
        console.log(`   ✅ ${result.message} (HTTP ${status})`);
      } else {
        console.log(`   ❌ ${result.message} (HTTP ${status})`);
        // Take screenshot of errors
        await page.screenshot({ path: `error-${testPage.name.replace(/\s+/g, '-').toLowerCase()}.png` });
      }
      
    } catch (error) {
      console.log(`   ❌ FAILED: ${error.message}`);
      results.push({
        page: testPage.name,
        status: 'ERROR',
        ok: false,
        message: error.message
      });
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  const passed = results.filter(r => r.ok).length;
  const failed = results.filter(r => !r.ok).length;
  console.log(`✅ Passed: ${passed}/${results.length}`);
  console.log(`❌ Failed: ${failed}/${results.length}`);
  
  if (failed > 0) {
    console.log('\n❌ FAILED PAGES:');
    results.filter(r => !r.ok).forEach(r => {
      console.log(`   - ${r.page}: ${r.message} (${r.status})`);
    });
  }
  
  await browser.close();
  process.exit(failed > 0 ? 1 : 0);
})();

