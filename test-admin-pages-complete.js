const { chromium } = require('playwright');

(async () => {
  console.log('🔍 MAP HMS - Admin Panel Comprehensive Test\n');
  console.log('='.repeat(60));
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  
  // Login
  console.log('\n🔐 Logging in as Super Admin...');
  try {
    await page.goto('https://app.mapservices.in/admin/login', { timeout: 30000 });
    await page.fill('input[type="email"]', 'admin@mapservices.in');
    await page.fill('input[type="password"]', 'Admin@123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin', { timeout: 30000 });
    console.log('✅ Login successful\n');
  } catch (error) {
    console.log('❌ Login failed:', error.message);
    await browser.close();
    process.exit(1);
  }
  
  // Pages to test
  const pagesToTest = [
    { name: 'Dashboard', url: '/admin', critical: true },
    { name: 'Tenants', url: '/admin/tenants', critical: true },
    { name: 'Campuses', url: '/admin/campuses', critical: true },
    { name: 'Hostels', url: '/admin/hostels', critical: true },
    { name: 'Students', url: '/admin/students', critical: true },
    { name: 'Staff Management', url: '/admin/staff-managements', critical: false },
    { name: 'Staff Users', url: '/admin/staff-users', critical: false },
    { name: 'Roles', url: '/admin/roles', critical: false },
    { name: 'Permissions', url: '/admin/permissions', critical: false },
  ];
  
  console.log('🧪 Testing Admin Panel Pages...\n');
  const results = [];
  let passed = 0;
  let failed = 0;
  
  for (const testPage of pagesToTest) {
    try {
      process.stdout.write(`📄 ${testPage.name.padEnd(25)} ... `);
      
      const response = await page.goto(`https://app.mapservices.in${testPage.url}`, {
        waitUntil: 'networkidle',
        timeout: 30000
      });
      
      const status = response.status();
      
      // Check for errors
      const bodyText = await page.textContent('body');
      const hasError = status !== 200 || 
                      bodyText.includes('500') || 
                      bodyText.includes('Server Error') ||
                      bodyText.includes('403') ||
                      bodyText.includes('Forbidden');
      
      if (hasError) {
        console.log(`❌ FAILED (HTTP ${status})`);
        failed++;
        results.push({ page: testPage.name, status: 'FAILED', http: status, critical: testPage.critical });
        
        // Take screenshot
        await page.screenshot({ path: `error-${testPage.name.replace(/\s+/g, '-').toLowerCase()}.png` });
      } else {
        console.log(`✅ OK (HTTP ${status})`);
        passed++;
        results.push({ page: testPage.name, status: 'OK', http: status, critical: testPage.critical });
      }
      
      // Small delay between requests
      await page.waitForTimeout(500);
      
    } catch (error) {
      console.log(`❌ ERROR: ${error.message}`);
      failed++;
      results.push({ page: testPage.name, status: 'ERROR', error: error.message, critical: testPage.critical });
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${passed}/${pagesToTest.length}`);
  console.log(`❌ Failed: ${failed}/${pagesToTest.length}`);
  
  // Critical failures
  const criticalFailures = results.filter(r => r.critical && r.status !== 'OK');
  if (criticalFailures.length > 0) {
    console.log('\n⚠️  CRITICAL FAILURES:');
    criticalFailures.forEach(r => {
      console.log(`   - ${r.page}`);
    });
  }
  
  // Failed pages detail
  if (failed > 0) {
    console.log('\n❌ FAILED PAGES:');
    results.filter(r => r.status !== 'OK').forEach(r => {
      console.log(`   - ${r.page}: ${r.status} ${r.http ? `(HTTP ${r.http})` : ''} ${r.error || ''}`);
    });
  } else {
    console.log('\n🎉 All pages loaded successfully!');
  }
  
  await browser.close();
  process.exit(failed > 0 ? 1 : 0);
})();

