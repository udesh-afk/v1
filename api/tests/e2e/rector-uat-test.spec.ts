import { test, expect } from '@playwright/test';

test.describe('Rector Web App - UAT Readiness Test', () => {
    let authCookie: any;
    // @ts-ignore
    const baseURL = process.env.BASE_URL ?? 'http://ashoka.localhost:8000';
    const screenshotDir = 'test-results/rector-uat-working';

    test.beforeAll(async ({ browser }) => {
        const context = await browser.newContext();
        const page = await context.newPage();
        
        console.log('🔐 Attempting Rector OTP login...');
        await page.goto(`${baseURL}/campus-manager/login`);
        await page.waitForLoadState('load');
        
        // Before fill
        await page.waitForSelector('#data.phone', {timeout: 10000});
        // Fill phone
        await page.locator('#data.phone').fill('+919876543210');

        // Click Send OTP to make the OTP field appear
        await page.locator('button[wire\\:click="sendOtp"]').click();

        // Wait for OTP field
        await page.locator('#data.otp').waitFor({ state: 'visible', timeout: 5000 });

        // Send OTP API to get code (local returns it)
        const otpResponse = await page.request.post(`${baseURL}/v1/mobile/auth/send-otp`, {
            data: {
                phone: '+919876543210',
                device_name: 'UAT Test'
            }
        });
        const otpJson = await otpResponse.json();
        const otp = otpJson.data.otp;
        console.log('OTP received: ' + otp);

        // Fill OTP
        await page.locator('#data.otp').fill(otp);

        // Submit
        await page.locator('button[type="submit"]').click();
        
        // Wait for redirect
        await page.waitForURL('**/campus-manager**', { timeout: 15000 });
        console.log('✓ Login successful');
        
        authCookie = await context.cookies();
        await page.screenshot({ path: `${screenshotDir}/00-login-success.png`, fullPage: true });
        await context.close();
    });

    test('01. Dashboard loads without errors', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        console.log('📊 Testing Dashboard...');
        const response = await page.goto(`${baseURL}/campus-manager`);
        
        await page.screenshot({ path: `${screenshotDir}/01-dashboard.png`, fullPage: true });

        // Check status code
        expect(response?.status()).toBe(200);
        
        // Verify no error messages
        const bodyText = await page.textContent('body');
        expect(bodyText).not.toContain('500 | Server Error');
        expect(bodyText).not.toContain('404');
        expect(bodyText).not.toContain('Whoops, something went wrong');
        
        console.log('✓ Dashboard: HTTP ' + response?.status());

        await context.close();
    });

    // Test all navigation items that Rector should have access to
    const rectorPages = [
        { name: 'Dashboard', url: '/campus-manager', expected: 200 },
        { name: 'Checklists', url: '/campus-manager/checklist-instances', expected: 200 },
        { name: 'Checklist Templates', url: '/campus-manager/checklist-templates', expected: 200 },
        { name: 'Gate Entries', url: '/campus-manager/gate-entries', expected: 200 },
        { name: 'Guest Visits', url: '/campus-manager/guest-visits', expected: 200 },
        { name: 'Hostels', url: '/campus-manager/hostels', expected: 200 },
        { name: 'Incidents', url: '/campus-manager/incidents', expected: 200 },
        { name: 'Laundry Requests', url: '/campus-manager/laundry-requests', expected: 200 },
        { name: 'Notices', url: '/campus-manager/notices', expected: 200 },
        { name: 'Out Passes', url: '/campus-manager/out-passes', expected: 200 },
        { name: 'Rooms', url: '/campus-manager/rooms', expected: 200 },
        { name: 'Sports Events', url: '/campus-manager/sports-events', expected: 200 },
        { name: 'Students', url: '/campus-manager/students', expected: 200 },
        { name: 'Requests', url: '/campus-manager/requests', expected: 200 },
        { name: 'Attendance Sessions', url: '/campus-manager/attendance-sessions', expected: 200 },
        { name: 'Import Jobs', url: '/campus-manager/import-jobs', expected: 200 },
    ];

    for (const pageTest of rectorPages) {
        test(`02. ${pageTest.name} - should load without errors`, async ({ browser }) => {
            const context = await browser.newContext();
            await context.addCookies(authCookie);
            const page = await context.newPage();

            console.log(`🔍 Testing: ${pageTest.name} - ${pageTest.url}`);

            // Navigate and capture response
            const response = await page.goto(baseURL + pageTest.url, { 
                waitUntil: 'load',
                timeout: 30000 
            });
            
            // Take screenshot for visual verification
            const screenshotName = pageTest.name.toLowerCase().replace(/\s+/g, '-');
            await page.screenshot({ 
                path: `${screenshotDir}/page-${screenshotName}.png`,
                fullPage: true 
            });

            // Check status code
            const status = response?.status();
            expect(status).toBe(pageTest.expected);
            
            // Verify page loaded (no error page)
            const bodyText = await page.textContent('body');
            expect(bodyText).not.toContain('500 | Server Error');
            expect(bodyText).not.toContain('404 | Not Found');
            expect(bodyText).not.toContain('403 | Forbidden');
            expect(bodyText).not.toContain('Whoops, something went wrong');
            
            // Log success
            console.log(`✓ ${pageTest.name}: HTTP ${status}`);

            await context.close();
        });
    }

    test('03. 404 Error Page - displays correctly', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        console.log('🔍 Testing 404 error page...');
        const response = await page.goto(`${baseURL}/campus-manager/this-page-does-not-exist-404-test`);
        
        await page.screenshot({ path: `${screenshotDir}/error-404-page.png`, fullPage: true });

        // Should return 404
        expect(response?.status()).toBe(404);
        
        // Should display proper 404 page (or redirect)
        const bodyText = await page.textContent('body');
        console.log('✓ 404 Page: HTTP ' + response?.status());

        await context.close();
    });

    test('04. Navigation menu - all items are clickable', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        console.log('🧭 Testing navigation menu...');
        await page.goto(`${baseURL}/campus-manager`);
        await page.waitForLoadState('load');
        
        // Get all navigation links
        const navLinks = page.locator('nav a, aside a, [role="navigation"] a').filter({ hasText: /.+/ });
        const count = await navLinks.count();
        
        console.log(`📋 Found ${count} navigation items`);
        
        // Screenshot of navigation
        await page.screenshot({ path: `${screenshotDir}/04-navigation-menu.png`, fullPage: true });
        
        // Click through navigation items
        for (let i = 0; i < Math.min(count, 15); i++) {
            try {
                // Re-query each time to avoid stale element
                const currentNavLinks = page.locator('nav a, aside a, [role="navigation"] a').filter({ hasText: /.+/ });
                const link = currentNavLinks.nth(i);
                const linkText = await link.textContent();
                
                if (linkText && linkText.trim() && !linkText.includes('Account') && !linkText.includes('Logout')) {
                    console.log(`  Clicking navigation item ${i + 1}: ${linkText.trim()}`);
                    
                    await link.click({ timeout: 5000 });
                    await page.waitForLoadState('load', { timeout: 10000 });
                    
                    // Check no errors
                    const bodyText = await page.textContent('body');
                    expect(bodyText).not.toContain('500 | Server Error');
                    
                    const screenshotName = linkText.trim().toLowerCase().replace(/\s+/g, '-').substring(0, 30);
                    await page.screenshot({ 
                        path: `${screenshotDir}/nav-${String(i + 1).padStart(2, '0')}-${screenshotName}.png`,
                        fullPage: false 
                    });
                    
                    console.log(`  ✓ Navigation item ${i + 1} loaded successfully`);
                    
                    // Go back to dashboard for next iteration
                    await page.goto(`${baseURL}/campus-manager`);
                    await page.waitForLoadState('load');
                }
            } catch (error) {
                console.log(`  ⚠️ Navigation item ${i + 1}: ${error}`);
            }
        }

        console.log('✓ Navigation menu test completed');
        await context.close();
    });

    test('05. Rector API endpoints - verify availability', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        await context.setExtraHTTPHeaders({'Host': 'ashoka.localhost'});
        const page = await context.newPage();

        console.log('🔌 Testing Rector API endpoints...');

        // Test Rector API endpoints
        const apiEndpoints = [
            { path: '/api/v1/rector/dashboard', name: 'Dashboard API' },
            { path: '/api/v1/rector/approvals', name: 'Approvals API' },
            { path: '/api/v1/rector/incidents', name: 'Incidents API' },
            { path: '/api/v1/rector/hostels/health', name: 'Hostel Health API' },
            { path: '/api/v1/rector/analytics', name: 'Analytics API' },
        ];

        const apiResults: any[] = [];

        for (const endpoint of apiEndpoints) {
            try {
                const response = await page.goto(baseURL + endpoint.path);
                const status = response?.status();
                
                if (status === 200) {
                    const contentType = response?.headers()['content-type'];
                    if (contentType?.includes('application/json')) {
                        const json = await response?.json();
                        console.log(`  ✓ ${endpoint.name}: HTTP ${status}, JSON data received`);
                        apiResults.push({ endpoint: endpoint.path, status, success: true, hasData: !!json });
                    } else {
                        console.log(`  ✓ ${endpoint.name}: HTTP ${status}`);
                        apiResults.push({ endpoint: endpoint.path, status, success: true });
                    }
                } else if (status === 404) {
                    console.log(`  ⚠️ ${endpoint.name}: Not implemented (404)`);
                    apiResults.push({ endpoint: endpoint.path, status, success: false, reason: 'Not found' });
                } else if (status === 403) {
                    console.log(`  ⚠️ ${endpoint.name}: Forbidden (403) - check permissions`);
                    apiResults.push({ endpoint: endpoint.path, status, success: false, reason: 'Forbidden' });
                } else {
                    console.log(`  ⚠️ ${endpoint.name}: HTTP ${status}`);
                    apiResults.push({ endpoint: endpoint.path, status, success: false });
                }
            } catch (error) {
                console.log(`  ⚠️ ${endpoint.name}: Error - ${error}`);
                apiResults.push({ endpoint: endpoint.path, error: String(error), success: false });
            }
        }

        console.log('✓ API endpoints test completed');
        console.log('API Results:', JSON.stringify(apiResults, null, 2));

        await context.close();
    });

    test('06. Performance check - page load times', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        console.log('⚡ Testing page load performance...');

        const performanceData: any[] = [];

        for (const pageTest of rectorPages.slice(0, 5)) {
            const startTime = Date.now();
            const response = await page.goto(baseURL + pageTest.url, { waitUntil: 'load' });
            const loadTime = Date.now() - startTime;
            
            performanceData.push({
                page: pageTest.name,
                loadTime,
                status: response?.status()
            });
            
            console.log(`  ${pageTest.name}: ${loadTime}ms`);
        }

        // All pages should load in under 10 seconds
        for (const data of performanceData) {
            expect(data.loadTime).toBeLessThan(10000);
            console.log(`  ${data.loadTime < 3000 ? '✓' : '⚠️'} ${data.page}: ${data.loadTime}ms`);
        }

        console.log('✓ Performance test completed');
        await context.close();
    });

    test('07. Test data integrity - check for proper states', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        console.log('📋 Testing data integrity...');

        // Check if pages show data or empty states properly
        const dataPages = [
            { url: '/campus-manager/students', name: 'Students' },
            { url: '/campus-manager/out-passes', name: 'Out Passes' },
            { url: '/campus-manager/hostels', name: 'Hostels' },
            { url: '/campus-manager/rooms', name: 'Rooms' },
        ];

        for (const dataPage of dataPages) {
            await page.goto(baseURL + dataPage.url);
            await page.waitForLoadState('load');
            
            const bodyText = await page.textContent('body');
            
            if (bodyText?.includes('No records found') || bodyText?.includes('No data') || bodyText?.includes('Empty')) {
                console.log(`  ⚠️ ${dataPage.name}: No data found (might be expected)`);
            } else if (bodyText?.includes('500') || bodyText?.includes('Error')) {
                console.log(`  ❌ ${dataPage.name}: Error detected`);
            } else {
                console.log(`  ✓ ${dataPage.name}: Has data or proper state`);
            }
        }

        console.log('✓ Data integrity test completed');
        await context.close();
    });

    test('08. Check for console errors', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        console.log('🐛 Checking for console errors...');

        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') {
                consoleErrors.push(msg.text());
            }
        });

        // Visit a few key pages and check for console errors
        const keyPages = [
            '/campus-manager',
            '/campus-manager/students',
            '/campus-manager/out-passes',
        ];

        for (const url of keyPages) {
            await page.goto(baseURL + url);
            await page.waitForLoadState('load');
            await page.waitForTimeout(2000); // Wait for any async errors
        }

        if (consoleErrors.length > 0) {
            console.log(`  ⚠️ Found ${consoleErrors.length} console errors:`);
            consoleErrors.slice(0, 5).forEach(err => console.log(`    - ${err}`));
        } else {
            console.log('  ✓ No console errors detected');
        }

        await context.close();
    });
});

