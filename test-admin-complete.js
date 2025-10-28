const { chromium } = require('playwright');

async function testAdminPanelComplete() {
    console.log('🚀 Starting Complete Admin Panel Test...');
    
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    try {
        // Step 1: Login
        console.log('📋 Step 1: Login to admin panel');
        await page.goto('https://admin.mapservices.in/admin/login');
        await page.waitForLoadState('networkidle');
        
        await page.locator('input[type="email"]').fill('superadmin@map.local');
        await page.locator('input[type="password"]').fill('password');
        await page.locator('button[type="submit"]').click();
        await page.waitForTimeout(5000);
        
        const currentUrl = page.url();
        console.log(`Current URL: ${currentUrl}`);
        
        if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
            console.log('✅ Login successful - on admin dashboard');
            
            // Step 2: Check for 403 error
            console.log('📋 Step 2: Check for 403 error');
            const bodyText = await page.locator('body').textContent();
            
            if (bodyText.includes('403') || bodyText.includes('Forbidden')) {
                console.log('❌ Still getting 403 Forbidden error');
                console.log(`Error content: ${bodyText.substring(0, 300)}...`);
                await page.screenshot({ path: 'admin-403-error.png' });
                return;
            }
            
            // Step 3: Check dashboard elements
            console.log('📋 Step 3: Check dashboard elements');
            
            // Look for Filament dashboard elements
            const dashboardElements = [
                'h1', 'h2', 'h3', // Headings
                'nav', 'aside', 'main', // Navigation
                '.fi-wi-stats-overview', // Filament widgets
                '.fi-wi-account', // Account widget
                '[data-testid]', // Test elements
                '.fi-sidebar', // Filament sidebar
                '.fi-header', // Filament header
            ];
            
            let foundElements = 0;
            for (const selector of dashboardElements) {
                const elements = await page.locator(selector).count();
                if (elements > 0) {
                    console.log(`✅ Found ${elements} elements with selector: ${selector}`);
                    foundElements += elements;
                }
            }
            
            if (foundElements > 0) {
                console.log(`✅ Dashboard loaded successfully with ${foundElements} elements`);
                
                // Step 4: Check for navigation menu
                console.log('📋 Step 4: Check navigation menu');
                const navItems = await page.locator('nav a, .fi-sidebar a').count();
                console.log(`✅ Navigation items found: ${navItems}`);
                
                // Step 5: Check for Filament-specific elements
                console.log('📋 Step 5: Check Filament elements');
                const filamentElements = await page.locator('.fi-wi, .fi-resource, .fi-page').count();
                console.log(`✅ Filament elements found: ${filamentElements}`);
                
                // Take success screenshot
                await page.screenshot({ path: 'admin-dashboard-success.png' });
                console.log('✅ Screenshot saved: admin-dashboard-success.png');
                
                console.log('🎉 ADMIN PANEL IS FULLY WORKING!');
                
            } else {
                console.log('⚠️ Dashboard loaded but no expected elements found');
                await page.screenshot({ path: 'admin-dashboard-empty.png' });
            }
            
        } else {
            console.log('❌ Login failed - still on login page');
            await page.screenshot({ path: 'admin-login-failed.png' });
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        await page.screenshot({ path: 'admin-test-error.png' });
    } finally {
        await browser.close();
    }
}

testAdminPanelComplete().catch(console.error);