import { chromium } from 'playwright';

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    try {
        console.log('🚀 Testing Admin Login with 403 Debug...');

        // Step 1: Login to admin panel
        console.log('📋 Step 1: Login to admin panel');
        await page.goto('https://admin.mapservices.in/admin/login');
        await page.waitForLoadState('networkidle');

        await page.locator('input[type="email"]').fill('admin@mapservices.in');
        await page.locator('input[type="password"]').fill('admin123');
        await page.locator('button[type="submit"]').click();
        await page.waitForTimeout(5000);

        const currentUrl = page.url();
        console.log(`Current URL after login: ${currentUrl}`);

        if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
            console.log('✅ Admin Login successful!');

            // Step 2: Test dashboard access
            console.log('📋 Step 2: Test dashboard access');
            await page.goto('https://admin.mapservices.in/admin');
            await page.waitForTimeout(5000);

            const dashboardUrl = page.url();
            console.log(`Dashboard URL: ${dashboardUrl}`);

            const pageContent = await page.content();
            if (pageContent.includes('403 Forbidden')) {
                console.log('❌ 403 Forbidden error detected');
                
                // Extract error details
                const errorMatch = pageContent.match(/<h1[^>]*>.*?403.*?<\/h1>|<h2[^>]*>.*?Forbidden.*?<\/h2>|<div[^>]*class="[^"]*error[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
                if (errorMatch) {
                    console.log('Error content:', errorMatch[0].substring(0, 300));
                }
                
                // Check for any error messages in the page
                const errorElements = await page.locator('.error, .alert-danger, .text-danger, [class*="error"]').all();
                if (errorElements.length > 0) {
                    console.log('Additional error elements found:');
                    for (const element of errorElements) {
                        const text = await element.textContent();
                        if (text && text.trim()) {
                            console.log(`  - ${text.trim()}`);
                        }
                    }
                }
            } else if (dashboardUrl.includes('/admin') && !dashboardUrl.includes('/login')) {
                console.log('✅ Dashboard accessible without 403 error!');
            } else {
                console.log('❌ Dashboard redirecting back to login');
            }
        } else {
            console.log('❌ Login failed - still on login page');
        }

    } catch (error) {
        console.error('An error occurred during the test:', error);
        console.log(`Current URL: ${page.url()}`);
    } finally {
        await browser.close();
    }
})();


