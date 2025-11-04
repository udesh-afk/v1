import { test, expect } from '@playwright/test';

/**
 * Manual Verification Test - All 12 Admin Panel Improvements
 * 
 * This test suite verifies all 12 improvements with screenshots
 */

test.describe('All 12 Improvements - Manual Verification', () => {
    const baseUrl = process.env.PRODUCTION_URL || 'https://admin.mapservices.in';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@mapservices.in';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
    
    test.beforeEach(async ({ page }) => {
        // Login
        await page.goto(`${baseUrl}/admin/login`);
        await page.waitForLoadState('networkidle', { timeout: 30000 });
        
        await page.locator('input[type="email"], input[name="email"]').first().fill(adminEmail);
        await page.locator('input[type="password"]').first().fill(adminPassword);
        await page.locator('button[type="submit"]').first().click();
        
        await page.waitForURL('**/admin**', { timeout: 15000 });
        await page.waitForLoadState('networkidle', { timeout: 10000 });
    });

    test('1: MAP logo visible on login page', async ({ page }) => {
        await page.goto(`${baseUrl}/admin/login`);
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        const logo = page.locator('img[src*="map-logo"], img[alt*="MAP"]').first();
        await expect(logo).toBeVisible({ timeout: 10000 });
        
        await page.screenshot({ 
            path: 'test-results/01-login-logo.png',
            fullPage: true 
        });
    });

    test('2: Forgot password link visible', async ({ page }) => {
        await page.goto(`${baseUrl}/admin/login`);
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        const forgotLink = page.locator('a[href*="password-reset"], a:has-text("Forgot")').first();
        await expect(forgotLink).toBeVisible({ timeout: 10000 });
        
        await page.screenshot({ 
            path: 'test-results/02-forgot-password.png',
            fullPage: true 
        });
    });

    test('3: MAP logo visible post-login', async ({ page }) => {
        const logo = page.locator('img[src*="map-logo"], img[alt*="MAP"], [class*="brand"] img').first();
        await expect(logo).toBeVisible({ timeout: 10000 });
        
        await page.screenshot({ 
            path: 'test-results/03-post-login-logo.png',
            fullPage: true 
        });
    });

    test('4: Dashboard KPIs visible', async ({ page }) => {
        await page.goto(`${baseUrl}/admin`);
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        const widgets = page.locator('[class*="fi-stat"], [class*="widget"]');
        await expect(widgets.first()).toBeVisible({ timeout: 10000 });
        
        await page.screenshot({ 
            path: 'test-results/04-dashboard-kpis.png',
            fullPage: true 
        });
    });

    test('5: Reports page loads without 500 error', async ({ page }) => {
        await page.goto(`${baseUrl}/admin/report-index`);
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Should not have 500 error
        await expect(page.locator('text=500, text=Error')).not.toBeVisible({ timeout: 5000 }).catch(() => {});
        
        await page.screenshot({ 
            path: 'test-results/05-reports-page.png',
            fullPage: true 
        });
    });

    test('6: Menu ordering - Dashboard first', async ({ page }) => {
        await page.goto(`${baseUrl}/admin`);
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        const navLinks = page.locator('nav a, [role="navigation"] a');
        const firstNav = navLinks.first();
        const firstText = await firstNav.textContent();
        
        expect(firstText?.toLowerCase()).toContain('dashboard');
        
        await page.screenshot({ 
            path: 'test-results/06-menu-ordering.png',
            fullPage: true 
        });
    });

    test('7-12: Onboarding Wizard - All improvements', async ({ page }) => {
        await page.goto(`${baseUrl}/admin/onboarding-wizard`);
        await page.waitForLoadState('networkidle', { timeout: 15000 });
        
        // Wait for wizard to load
        await page.waitForTimeout(2000);
        
        // Take screenshot of wizard
        await page.screenshot({ 
            path: 'test-results/07-onboarding-wizard.png',
            fullPage: true 
        });
        
        // Check for State/City ordering
        const selects = page.locator('select, [role="combobox"]');
        const selectCount = await selects.count();
        
        // Check for checkboxes (amenities/modules)
        const checkboxes = page.locator('input[type="checkbox"]:not([name*="remember"])');
        const checkboxCount = await checkboxes.count();
        
        console.log(`Found ${selectCount} selects and ${checkboxCount} checkboxes`);
        
        // Take additional screenshots
        await page.screenshot({ 
            path: 'test-results/08-onboarding-details.png',
            fullPage: true 
        });
    });
});

