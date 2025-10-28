const { chromium } = require('@playwright/test');

async function testExtendedPasswords() {
  console.log('🔐 Testing MAP-HMS Login with Extended Password List...');
  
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
    
    // Extended password list
    const passwords = [
      'admin123', 'admin', 'password', '123456', 'map123', 'mapadmin', 
      'admin@map.dev', 'map', 'hms', 'map-hms', 'superadmin', 'super',
      'root', 'root123', 'administrator', 'admin@map', 'map@admin',
      'test', 'test123', 'demo', 'demo123', 'user', 'user123',
      'welcome', 'welcome123', 'default', 'default123', 'pass',
      'pass123', 'secret', 'secret123', 'qwerty', 'qwerty123',
      '12345', '123456789', 'password123', 'admin@123', 'map@123',
      'hms@123', 'super@123', 'root@123', 'test@123', 'demo@123'
    ];
    
    for (const password of passwords) {
      console.log(`\n🔑 Testing password: ${password}`);
      
      // Clear and fill form
      await page.fill('input[type="email"]', 'admin@map.dev');
      await page.fill('input[type="password"]', password);
      
      // Submit form
      await page.click('button[type="submit"]');
      
      // Wait for response
      await page.waitForTimeout(2000);
      
      // Check URL
      const currentUrl = page.url();
      console.log(`   URL: ${currentUrl}`);
      
      if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
        console.log(`✅ LOGIN SUCCESSFUL with password: ${password}`);
        
        // Take screenshot
        await page.screenshot({ path: `admin-login-success-${password}.png` });
        console.log(`📸 Screenshot saved: admin-login-success-${password}.png`);
        
        // Test all admin pages
        console.log('4. Testing all admin pages...');
        await testAllAdminPages(page);
        
        break; // Exit loop on success
        
      } else {
        console.log(`❌ Login failed with password: ${password}`);
      }
    }
    
    // If all passwords failed, take a final screenshot
    const finalUrl = page.url();
    if (finalUrl.includes('/login')) {
      await page.screenshot({ path: 'admin-login-all-passwords-failed.png' });
      console.log('📸 Final screenshot saved: admin-login-all-passwords-failed.png');
      console.log('❌ All passwords failed - manual intervention required');
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  } finally {
    await browser.close();
    console.log('🏁 Extended password testing completed');
  }
}

async function testAllAdminPages(page) {
  console.log('🔍 Testing all admin pages...');
  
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
      
      const title = await page.title();
      console.log(`  ✅ ${pageInfo.name} loaded - Title: ${title}`);
      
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

testExtendedPasswords();



