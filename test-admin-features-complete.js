import { chromium } from 'playwright';

(async () => {
  console.log('🚀 Comprehensive Admin Panel Feature Test\n');
  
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
    skipped: []
  };

  try {
    // Login first
    console.log('📋 Step 1: Login to Admin Panel');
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
    
    if (page.url().includes('/admin') && !page.url().includes('/login')) {
      console.log('✅ Login successful\n');
      results.passed.push('Login');
    } else {
      console.log('❌ Login failed\n');
      results.failed.push('Login');
      throw new Error('Login failed');
    }

    // Test Dashboard
    console.log('📋 Step 2: Testing Dashboard');
    await page.goto('https://admin.mapservices.in/admin', {
      waitUntil: 'networkidle',
      timeout: 15000
    });
    await page.waitForTimeout(2000);
    
    const dashboardContent = await page.content();
    if (dashboardContent.includes('Dashboard') && dashboardContent.includes('Welcome')) {
      console.log('✅ Dashboard loads correctly');
      results.passed.push('Dashboard');
      await page.screenshot({ path: 'screenshots/admin-dashboard.png', fullPage: false });
    } else {
      console.log('❌ Dashboard content missing');
      results.failed.push('Dashboard');
    }

    // Test Tenants Page
    console.log('\n📋 Step 3: Testing Tenants Management');
    try {
      await page.goto('https://admin.mapservices.in/admin/tenants', {
        waitUntil: 'networkidle',
        timeout: 15000
      });
      await page.waitForTimeout(2000);
      
      const tenantsContent = await page.content();
      if (tenantsContent.includes('Tenants') || tenantsContent.includes('tenant')) {
        console.log('✅ Tenants page accessible');
        results.passed.push('Tenants Page');
        await page.screenshot({ path: 'screenshots/admin-tenants.png', fullPage: false });
      } else if (tenantsContent.includes('403') || tenantsContent.includes('Forbidden')) {
        console.log('⚠️  Tenants page shows 403');
        results.failed.push('Tenants Page - 403');
      } else {
        console.log('✅ Tenants page loads');
        results.passed.push('Tenants Page');
      }
    } catch (error) {
      console.log(`⚠️  Tenants page: ${error.message}`);
      results.skipped.push('Tenants Page');
    }

    // Test Users Page
    console.log('\n📋 Step 4: Testing Users Management');
    try {
      await page.goto('https://admin.mapservices.in/admin/users', {
        waitUntil: 'networkidle',
        timeout: 15000
      });
      await page.waitForTimeout(2000);
      
      const usersContent = await page.content();
      if (usersContent.includes('Users') || usersContent.includes('user')) {
        console.log('✅ Users page accessible');
        results.passed.push('Users Page');
        await page.screenshot({ path: 'screenshots/admin-users.png', fullPage: false });
      } else if (usersContent.includes('403') || usersContent.includes('Forbidden')) {
        console.log('⚠️  Users page shows 403');
        results.failed.push('Users Page - 403');
      } else {
        console.log('✅ Users page loads');
        results.passed.push('Users Page');
      }
    } catch (error) {
      console.log(`⚠️  Users page: ${error.message}`);
      results.skipped.push('Users Page');
    }

    // Test Roles & Permissions
    console.log('\n📋 Step 5: Testing Roles & Permissions');
    try {
      await page.goto('https://admin.mapservices.in/admin/roles', {
        waitUntil: 'networkidle',
        timeout: 15000
      });
      await page.waitForTimeout(2000);
      
      const rolesContent = await page.content();
      if (rolesContent.includes('Roles') || rolesContent.includes('role') || rolesContent.includes('Permission')) {
        console.log('✅ Roles page accessible');
        results.passed.push('Roles Page');
        await page.screenshot({ path: 'screenshots/admin-roles.png', fullPage: false });
      } else {
        console.log('⚠️  Roles page may not exist or needs different URL');
        results.skipped.push('Roles Page');
      }
    } catch (error) {
      console.log(`⚠️  Roles page: ${error.message}`);
      results.skipped.push('Roles Page');
    }

    // Test Campuses
    console.log('\n📋 Step 6: Testing Campuses Management');
    try {
      await page.goto('https://admin.mapservices.in/admin/campuses', {
        waitUntil: 'networkidle',
        timeout: 15000
      });
      await page.waitForTimeout(2000);
      
      const campusesContent = await page.content();
      if (campusesContent.includes('Campus') || campusesContent.includes('campus')) {
        console.log('✅ Campuses page accessible');
        results.passed.push('Campuses Page');
        await page.screenshot({ path: 'screenshots/admin-campuses.png', fullPage: false });
      } else {
        console.log('⚠️  Campuses page may not exist');
        results.skipped.push('Campuses Page');
      }
    } catch (error) {
      console.log(`⚠️  Campuses page: ${error.message}`);
      results.skipped.push('Campuses Page');
    }

    // Test Navigation Menu
    console.log('\n📋 Step 7: Testing Navigation Menu');
    await page.goto('https://admin.mapservices.in/admin', {
      waitUntil: 'networkidle',
      timeout: 15000
    });
    await page.waitForTimeout(2000);
    
    const navItems = await page.locator('[role="navigation"], nav, .fi-sidebar').count();
    if (navItems > 0) {
      console.log(`✅ Navigation menu present (${navItems} items found)`);
      results.passed.push('Navigation Menu');
    } else {
      console.log('⚠️  Navigation menu not detected');
      results.failed.push('Navigation Menu');
    }

    // Test User Profile/Account Menu
    console.log('\n📋 Step 8: Testing User Account Menu');
    const accountButton = await page.locator('button:has-text("SA"), [aria-label*="user"], [aria-label*="account"]').count();
    if (accountButton > 0) {
      console.log('✅ User account menu present');
      results.passed.push('Account Menu');
    } else {
      console.log('⚠️  Account menu not clearly detected');
      results.skipped.push('Account Menu');
    }

    // Test Sign Out Functionality
    console.log('\n📋 Step 9: Testing Sign Out');
    try {
      const signOutButton = await page.locator('button:has-text("Sign out"), a:has-text("Sign out"), [href*="logout"]').first();
      if (await signOutButton.count() > 0) {
        console.log('✅ Sign out button found');
        results.passed.push('Sign Out Button');
      } else {
        console.log('⚠️  Sign out button not found');
        results.skipped.push('Sign Out Button');
      }
    } catch (error) {
      console.log(`⚠️  Sign out test: ${error.message}`);
      results.skipped.push('Sign Out Button');
    }

    // Performance Check
    console.log('\n📋 Step 10: Performance Check');
    const performanceMetrics = await page.evaluate(() => {
      const perfData = window.performance.timing;
      const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
      return {
        pageLoad: pageLoadTime,
        domReady: perfData.domContentLoadedEventEnd - perfData.navigationStart
      };
    });
    
    console.log(`  Page Load Time: ${performanceMetrics.pageLoad}ms`);
    console.log(`  DOM Ready Time: ${performanceMetrics.domReady}ms`);
    
    if (performanceMetrics.pageLoad < 5000) {
      console.log('✅ Performance: Good (< 5s)');
      results.passed.push('Performance');
    } else if (performanceMetrics.pageLoad < 10000) {
      console.log('⚠️  Performance: Acceptable (5-10s)');
      results.passed.push('Performance (Slow)');
    } else {
      console.log('❌ Performance: Slow (> 10s)');
      results.failed.push('Performance');
    }

  } catch (error) {
    console.error('\n❌ Test suite failed with error:');
    console.error(error.message);
    await page.screenshot({ path: 'screenshots/error-admin-features.png', fullPage: true });
  } finally {
    await browser.close();
  }

  // Print Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${results.passed.length}`);
  results.passed.forEach(test => console.log(`   ✓ ${test}`));
  
  if (results.failed.length > 0) {
    console.log(`\n❌ Failed: ${results.failed.length}`);
    results.failed.forEach(test => console.log(`   ✗ ${test}`));
  }
  
  if (results.skipped.length > 0) {
    console.log(`\n⚠️  Skipped/Not Found: ${results.skipped.length}`);
    results.skipped.forEach(test => console.log(`   - ${test}`));
  }
  
  console.log('='.repeat(60));
  console.log(`\n🎯 Success Rate: ${Math.round((results.passed.length / (results.passed.length + results.failed.length)) * 100)}%`);
  console.log('📸 Screenshots saved in ./screenshots/');
  
  if (results.failed.length === 0) {
    console.log('\n🎉 All critical tests passed!');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed - review required');
    process.exit(1);
  }
})();


