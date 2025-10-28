const { chromium } = require('playwright');

async function testDashboardAccess() {
    console.log('🚀 Testing Dashboard Access...');
    
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    try {
        // Step 1: Login
        console.log('📋 Step 1: Login to admin panel');
        await page.goto('https://admin.mapservices.in/admin/login');
        await page.waitForLoadState('networkidle');
        
        await page.locator('input[type="email"]').fill('admin@mapservices.in');
        await page.locator('input[type="password"]').fill('admin123');
        await page.locator('button[type="submit"]').click();
        await page.waitForTimeout(5000);
        
        // Step 2: Check if login successful
        const currentUrl = page.url();
        console.log(`Current URL: ${currentUrl}`);
        
        if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
            console.log('✅ Login successful!');
            
            // Step 3: Try to access dashboard directly
            console.log('📋 Step 2: Try to access dashboard');
            await page.goto('https://admin.mapservices.in/admin');
            await page.waitForTimeout(3000);
            
            const dashboardUrl = page.url();
            console.log(`Dashboard URL: ${dashboardUrl}`);
            
            const bodyText = await page.locator('body').textContent();
            
            if (bodyText.includes('403') || bodyText.includes('Forbidden')) {
                console.log('❌ Still getting 403 Forbidden error on dashboard');
            } else if (bodyText.includes('404') || bodyText.includes('Not Found')) {
                console.log('❌ Getting 404 Not Found on dashboard');
            } else {
                console.log('🎉 SUCCESS! Dashboard accessible!');
                console.log('Dashboard content preview:', bodyText.substring(0, 200));
            }
            
        } else {
            console.log('❌ Login failed - still on login page');
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    } finally {
        await browser.close();
    }
}

testDashboardAccess().catch(console.error);



