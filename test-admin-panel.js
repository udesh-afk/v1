const { chromium } = require('playwright');

async function testAdminPanel() {
    console.log('🚀 Starting Admin Panel Test...');
    
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    try {
        // Test 1: Access admin login page
        console.log('📋 Test 1: Access admin login page');
        await page.goto('https://admin.mapservices.in/admin/login');
        await page.waitForLoadState('networkidle');
        
        const title = await page.title();
        console.log(`✅ Login page loaded: ${title}`);
        
        // Test 2: Check if login form is present
        console.log('📋 Test 2: Check login form');
        const emailInput = await page.locator('input[type="email"]').first();
        const passwordInput = await page.locator('input[type="password"]').first();
        const submitButton = await page.locator('button[type="submit"]').first();
        
        if (await emailInput.isVisible() && await passwordInput.isVisible() && await submitButton.isVisible()) {
            console.log('✅ Login form elements found');
        } else {
            console.log('❌ Login form elements not found');
            return;
        }
        
        // Test 3: Try login with admin credentials
        console.log('📋 Test 3: Attempt login');
        await emailInput.fill('superadmin@map.local');
        await passwordInput.fill('password');
        
        // Take screenshot before login
        await page.screenshot({ path: 'admin-login-before.png' });
        
        await submitButton.click();
        await page.waitForTimeout(3000);
        
        // Check if login was successful
        const currentUrl = page.url();
        console.log(`Current URL after login: ${currentUrl}`);
        
        if (currentUrl.includes('/admin/dashboard') || (currentUrl.includes('/admin') && !currentUrl.includes('/login'))) {
            console.log('✅ Login successful - redirected to admin dashboard');
            
            // Test 4: Check dashboard elements
            console.log('📋 Test 4: Check dashboard elements');
            const dashboardTitle = await page.locator('h1').first();
            if (await dashboardTitle.isVisible()) {
                const titleText = await dashboardTitle.textContent();
                console.log(`✅ Dashboard title: ${titleText}`);
            }
            
            // Test 5: Check navigation menu
            console.log('📋 Test 5: Check navigation menu');
            const navItems = await page.locator('nav a').count();
            console.log(`✅ Navigation items found: ${navItems}`);
            
            // Take screenshot after successful login
            await page.screenshot({ path: 'admin-dashboard-after.png' });
            
        } else if (currentUrl.includes('/admin/login')) {
            console.log('❌ Login failed - still on login page');
            
            // Check for error messages
            const errorMessage = await page.locator('.fi-alert, .error, .text-red-500').first();
            if (await errorMessage.isVisible()) {
                const errorText = await errorMessage.textContent();
                console.log(`❌ Error message: ${errorText}`);
            }
            
            // Take screenshot of failed login
            await page.screenshot({ path: 'admin-login-failed.png' });
            
        } else {
            console.log(`⚠️ Unexpected redirect to: ${currentUrl}`);
            await page.screenshot({ path: 'admin-unexpected-redirect.png' });
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        await page.screenshot({ path: 'admin-test-error.png' });
    } finally {
        await browser.close();
    }
}

testAdminPanel().catch(console.error);
