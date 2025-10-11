import { test, expect } from '@playwright/test';

test.describe('Admin Pages Smoke Test - PostgreSQL', () => {
    let authCookie: any;

    test.beforeAll(async ({ browser }) => {
        // Login once and save the session
        const context = await browser.newContext();
        const page = await context.newPage();
        
        await page.goto('http://localhost:8000/admin/login');
        await page.waitForLoadState('load');
        
        // Login as Super Admin
        await page.locator('input[type="email"], input[name="email"]').first().fill('superadmin@map.local');
        await page.locator('input[type="password"]').first().fill('password');
        await page.locator('button[type="submit"]').first().click();
        
        // Wait for redirect to dashboard
        await page.waitForURL('**/admin', { timeout: 15000 });
        
        // Save cookies for reuse
        authCookie = await context.cookies();
        await context.close();
    });

    const adminPages = [
        { name: 'Dashboard', url: '/admin', expected: 200 },
        { name: 'Onboarding Wizard', url: '/admin/onboarding-wizard', expected: 200 },
        { name: 'Tenants List', url: '/admin/admin/tenants', expected: 200 },
        { name: 'Campuses (Read-Only)', url: '/admin/admin/campuses', expected: 200 },
        { name: 'Hostels (Read-Only)', url: '/admin/admin/hostels', expected: 200 },
        { name: 'Campus Views', url: '/admin/admin/campus-views', expected: 200 },
        { name: 'Hostel Views', url: '/admin/admin/hostel-views', expected: 200 },
        { name: 'Student Views', url: '/admin/admin/student-views', expected: 200 },
        { name: 'Staff Users', url: '/admin/admin/staff-users', expected: 200 },
        { name: 'Report Index', url: '/admin/report-index', expected: 200 },
        { name: 'System Configuration', url: '/admin/system-configuration', expected: 200 },
    ];

    for (const pageTest of adminPages) {
        test(`${pageTest.name} should load without 500 error`, async ({ browser }) => {
            const context = await browser.newContext();
            await context.addCookies(authCookie);
            const page = await context.newPage();

            console.log(`Testing: ${pageTest.name} - ${pageTest.url}`);

            // Navigate and capture response
            const response = await page.goto('http://localhost:8000' + pageTest.url);
            
            // Take screenshot for visual verification
            await page.screenshot({ 
                path: `test-results/admin-${pageTest.name.toLowerCase().replace(/\s+/g, '-')}.png`,
                fullPage: false 
            });

            // Check status code
            expect(response?.status()).toBe(pageTest.expected);
            
            // Verify page loaded (no error page)
            const bodyText = await page.textContent('body');
            expect(bodyText).not.toContain('500 | Server Error');
            expect(bodyText).not.toContain('Whoops, something went wrong');
            
            // Log success
            console.log(`✓ ${pageTest.name}: HTTP ${response?.status()}`);

            await context.close();
        });
    }

    test('Edit Tenant page should load', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        // Get first tenant ID from database
        const listResponse = await page.goto('http://localhost:8000/admin/admin/tenants');
        expect(listResponse?.status()).toBe(200);
        
        // Find edit link
        const editLinks = page.locator('a[href*="/admin/admin/tenants/"][href*="/edit"]');
        const count = await editLinks.count();
        
        if (count > 0) {
            await editLinks.first().click();
            await page.waitForLoadState('load');
            await page.screenshot({ path: 'test-results/admin-edit-tenant.png' });
            
            const bodyText = await page.textContent('body');
            expect(bodyText).not.toContain('500 | Server Error');
            
            console.log(`✓ Edit Tenant: Page loaded`);
        }

        await context.close();
    });

    test('View existing tenant should load', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        // First, get a tenant ID
        const listResponse = await page.goto('http://localhost:8000/admin/admin/tenants');
        expect(listResponse?.status()).toBe(200);
        
        // Try to view first tenant (should be ASHOKA)
        const tenantLinks = page.locator('a[href*="/admin/admin/tenants/"]');
        const count = await tenantLinks.count();
        
        if (count > 0) {
            const firstLink = tenantLinks.first();
            await firstLink.click();
            await page.waitForLoadState('load');
            
            await page.screenshot({ path: 'test-results/admin-view-tenant.png' });
            
            const bodyText = await page.textContent('body');
            expect(bodyText).not.toContain('500 | Server Error');
            
            console.log(`✓ View Tenant: Page loaded`);
        }

        await context.close();
    });
});

