const { chromium } = require('playwright');

async function testAdminDashboard() {
    console.log('🚀 Starting Admin Dashboard Test...');
    
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    try {
        // Login
        console.log('📋 Step 1: Login to admin panel');
        await page.goto('https://admin.mapservices.in/admin/login');
        await page.waitForLoadState('networkidle');
        
        await page.locator('input[type="email"]').fill('superadmin@map.local');
        await page.locator('input[type="password"]').fill('password');
        await page.locator('button[type="submit"]').click();
        await page.waitForTimeout(3000);
        
        const currentUrl = page.url();
        console.log(`Current URL: ${currentUrl}`);
        
        if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
            console.log('✅ Login successful - on admin dashboard');
            
            // Check for dashboard content
            console.log('📋 Step 2: Check dashboard content');
            
            // Look for common dashboard elements
            const dashboardElements = [
                'h1', 'h2', 'h3', // Headings
                'nav', 'aside', 'main', // Navigation
                '[data-testid]', // Test elements
                '.fi-wi-stats-overview', // Filament widgets
                '.fi-wi-account', // Account widget
            ];
            
            for (const selector of dashboardElements) {
                const elements = await page.locator(selector).count();
                if (elements > 0) {
                    console.log(`✅ Found ${elements} elements with selector: ${selector}`);
                }
            }
            
            // Check for any text content
            const bodyText = await page.locator('body').textContent();
            console.log(`📋 Dashboard content preview: ${bodyText.substring(0, 200)}...`);
            
            // Check for error messages
            const errorElements = await page.locator('.error, .alert-danger, .text-red-500, [role="alert"]').count();
            if (errorElements > 0) {
                console.log(`⚠️ Found ${errorElements} error elements`);
                const errorText = await page.locator('.error, .alert-danger, .text-red-500, [role="alert"]').first().textContent();
                console.log(`Error: ${errorText}`);
            } else {
                console.log('✅ No error messages found');
            }
            
            // Take screenshot
            await page.screenshot({ path: 'admin-dashboard-final.png' });
            console.log('✅ Screenshot saved: admin-dashboard-final.png');
            
        } else {
            console.log('❌ Login failed - still on login page');
            await page.screenshot({ path: 'admin-login-failed-final.png' });
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        await page.screenshot({ path: 'admin-test-error-final.png' });
    } finally {
        await browser.close();
    }
}

testAdminDashboard().catch(console.error);
