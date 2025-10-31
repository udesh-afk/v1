import { chromium } from 'playwright';

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    try {
        console.log('🚀 Testing Test Page Access...');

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

            // Step 2: Test test page access
            console.log('📋 Step 2: Test test page access');
            await page.goto('https://admin.mapservices.in/admin/test-page');
            await page.waitForTimeout(5000);

            const testPageUrl = page.url();
            console.log(`Test page URL: ${testPageUrl}`);

            const pageContent = await page.content();
            if (pageContent.includes('Test Page')) {
                console.log('🎉 SUCCESS! Test page accessible - 403 issue resolved!');
            } else if (pageContent.includes('403 Forbidden')) {
                console.log('❌ Still getting 403 Forbidden error on test page');
            } else {
                console.log('❌ Test page not accessible as expected');
                console.log(`Page content preview: ${pageContent.substring(0, 200)}...`);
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


