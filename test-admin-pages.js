const { chromium } = require('@playwright/test');

async function testAdminLoginWithCorrectPassword() {
  console.log('🚀 Testing MAP-HMS Admin Login with Correct Password...');
  
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    
    console.log('1. Loading login page...');
    await page.goto('https://admin.mapservices.in/admin/login', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('2. Attempting login with correct password...');
    await page.fill('input[type="email"]', 'admin@map.dev');
    await page.fill('input[type="password"]', 'password');
    await page.click('button[type="submit"]');
    
    console.log('3. Waiting for response...');
    await page.waitForTimeout(5000);
    
    const currentUrl = page.url();
    console.log(`Current URL: ${currentUrl}`);
    
    if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
      console.log('✅ LOGIN SUCCESSFUL!');
      
      // Take screenshot
      await page.screenshot({ path: 'admin-login-success.png' });
      console.log('📸 Screenshot saved: admin-login-success.png');
      
      // Now test all admin pages
      console.log('4. Testing all admin pages...');
      await testAllAdminPages(page);
      
    } else {
      console.log('❌ Login failed - still on login page');
      
      // Check for error messages
      const errorMessages = await page.locator('.fi-notification, .error, .alert-danger, [role="alert"]').count();
      console.log(`Error messages found: ${errorMessages}`);
      
      if (errorMessages > 0) {
        const errorText = await page.locator('.fi-notification, .error, .alert-danger, [role="alert"]').first().textContent();
        console.log(`Error message: ${errorText}`);
      }
      
      await page.screenshot({ path: 'admin-login-failed.png' });
      console.log('📸 Screenshot saved: admin-login-failed.png');
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  } finally {
    await browser.close();
    console.log('🏁 Test completed');
  }
}

async function testAllAdminPages(page) {
  console.log('🔍 Testing all admin pages...');
  
  // List of admin pages to test
  const adminPages = [
    { path: '/admin', name: 'Dashboard' },
    { path: '/admin/tenants', name: 'Tenants' },
    { path: '/admin/users', name: 'Users' },
    { path: '/admin/campuses', name: 'Campuses' },
    { path: '/admin/hostels', name: 'Hostels' },
    { path: '/admin/rooms', name: 'Rooms' },
    { path: '/admin/students', name: 'Students' },
    { path: '/admin/staff', name: 'Staff' },
    { path: '/admin/reports', name: 'Reports' },
    { path: '/admin/settings', name: 'Settings' }
  ];
  
  for (const pageInfo of adminPages) {
    try {
      console.log(`Testing ${pageInfo.name} (${pageInfo.path})...`);
      
      await page.goto(`https://admin.mapservices.in${pageInfo.path}`, { 
        waitUntil: 'networkidle',
        timeout: 10000 
      });
      
      // Check if page loaded successfully
      const title = await page.title();
      console.log(`  ✅ ${pageInfo.name} loaded - Title: ${title}`);
      
      // Take screenshot for each page
      const screenshotName = `admin-${pageInfo.name.toLowerCase().replace(/\s+/g, '-')}.png`;
      await page.screenshot({ path: screenshotName });
      console.log(`  📸 Screenshot saved: ${screenshotName}`);
      
      // Check for error messages
      const errorMessages = await page.locator('.error, .alert-danger, [role="alert"]').count();
      if (errorMessages > 0) {
        const errorText = await page.locator('.error, .alert-danger, [role="alert"]').first().textContent();
        console.log(`  ⚠️ Error found: ${errorText}`);
      }
      
    } catch (error) {
      console.log(`  ❌ ${pageInfo.name} failed: ${error.message}`);
    }
  }
  
  console.log('✅ All admin pages tested!');
}

testAdminLoginWithCorrectPassword();



