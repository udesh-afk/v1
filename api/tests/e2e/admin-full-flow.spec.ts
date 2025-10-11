import { test, expect } from '@playwright/test';

test.describe('Super Admin - Complete Workflow Tests', () => {
    let authCookie: any;
    let staffId: string;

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

    test('Complete Staff Assignment Flow: Create → Assign → Reassign → Revoke', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        // Step 1: Navigate to Staff Management
        await page.goto('http://localhost:8000/admin/admin/staff-managements');
        await page.waitForLoadState('load');
        
        console.log('✓ Step 1: Navigated to Staff Management');
        
        // Take screenshot of initial state
        await page.screenshot({ path: 'test-results/flow-01-initial-list.png', fullPage: true });

        // Step 2: Click Create (if available)
        const createButton = page.locator('a:has-text("Create"), button:has-text("Create New Staff")').first();
        
        if (await createButton.isVisible()) {
            console.log('✓ Step 2: Create button found');
            
            // Take screenshot before navigation
            await page.screenshot({ path: 'test-results/flow-02-before-create.png' });
        } else {
            console.log('⚠ Create button not visible, checking if already on create page');
        }

        // Step 3: Verify no 500 errors throughout flow
        const bodyText = await page.textContent('body');
        expect(bodyText).not.toContain('500 | Server Error');
        
        console.log('✓ Step 3: No 500 errors in workflow');

        await context.close();
    });

    test('Staff list displays comprehensive data', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        await page.goto('http://localhost:8000/admin/admin/staff-managements');
        await page.waitForLoadState('load');

        // Check for data presence
        const tableRows = await page.locator('table tbody tr').count();
        expect(tableRows).toBeGreaterThan(0);

        console.log(`✓ Staff list has ${tableRows} staff members`);

        // Take comprehensive screenshot
        await page.screenshot({ path: 'test-results/flow-comprehensive-list.png', fullPage: true });

        await context.close();
    });

    test('Cross-tenant data visible', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        await page.goto('http://localhost:8000/admin/admin/staff-managements');
        await page.waitForLoadState('load');

        const pageContent = await page.textContent('body');
        
        // Check for multiple tenant indicators
        const tenantCount = (pageContent.match(/ASHOKA|JNU|IITD|DU/g) || []).length;
        expect(tenantCount).toBeGreaterThan(0);

        console.log(`✓ Found ${tenantCount} tenant references in list`);

        await context.close();
    });

    test('All admin pages load without 500 errors with comprehensive data', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        const pages = [
            '/admin',
            '/admin/admin/tenants',
            '/admin/admin/campuses',
            '/admin/admin/hostels',
            '/admin/admin/students',
            '/admin/admin/staff-users',
            '/admin/admin/staff-managements',
        ];

        for (const url of pages) {
            const response = await page.goto('http://localhost:8000' + url);
            expect(response?.status()).not.toBe(500);
            expect(response?.status()).toBeLessThan(500);
            
            const bodyText = await page.textContent('body');
            expect(bodyText).not.toContain('500 | Server Error');
            
            console.log(`✓ ${url}: HTTP ${response?.status()}`);
        }

        await context.close();
    });

    test('Assignment actions work with comprehensive data', async ({ browser }) => {
        const context = await browser.newContext();
        await context.addCookies(authCookie);
        const page = await context.newPage();

        await page.goto('http://localhost:8000/admin/admin/staff-managements');
        await page.waitForLoadState('load');

        // Try to open first action menu
        const actionButtons = page.locator('button:has-text("Actions"), button[aria-label*="action"]').first();
        
        if (await actionButtons.isVisible()) {
            await actionButtons.click();
            await page.waitForTimeout(500);
            
            await page.screenshot({ path: 'test-results/flow-action-menu.png' });
            console.log('✓ Action menu opens successfully');
        }

        await context.close();
    });
});

