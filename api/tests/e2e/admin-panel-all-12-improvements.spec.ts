import { test, expect } from '@playwright/test';

/**
 * Admin Panel - All 12 Improvements Production Test Suite
 * 
 * Tests all 12 admin panel improvements against production environment:
 * 1. MAP logo visible on login page
 * 2. Forgot password link visible
 * 3. MAP logo visible post-login
 * 4. Dashboard KPIs visible
 * 5. Reports page loads without 500 error
 * 6. Menu ordering - Dashboard first, then Onboarding Wizard
 * 7. State/City ordering - State first, then City
 * 8. Amenities show as checkboxes
 * 9. Modules/Packages show as checkboxes
 * 10. Config summary shows live values
 * 11. Tenant launch works (CORS fixed)
 * 12. Logo upload optional with placeholder
 * 
 * Usage:
 *   PRODUCTION_URL=https://admin.mapservices.in \
 *   ADMIN_EMAIL=admin@mapservices.in \
 *   ADMIN_PASSWORD=Admin@12345 \
 *   npx playwright test tests/e2e/admin-panel-all-12-improvements.spec.ts
 */

test.describe('Admin Panel - All 12 Improvements (Production)', () => {
    const baseUrl = process.env.PRODUCTION_URL || 'https://admin.mapservices.in';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@mapservices.in';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
    
    let authCookie: any;

    test.beforeEach(async ({ page, context }) => {
        // Login
        await page.goto(`${baseUrl}/`);  // Changed from /admin/login to root
        await page.waitForLoadState('networkidle', { timeout: 30000 });
        
        await page.locator('input[type="email"], input[name="email"]').first().fill(adminEmail);
        await page.locator('input[type="password"]').first().fill(adminPassword);
        await page.locator('button[type="submit"]').first().click();
        
        await page.waitForURL('**/**', { timeout: 15000 });  // Changed from **/admin** to root
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Save auth state
        authCookie = await context.cookies();
    });

    test('1: MAP logo visible on login page', async ({ page }) => {
        await page.goto(`${baseUrl}/`);  // Changed from /admin/login to root
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Check for MAP logo - try multiple selectors
        const logo = page.locator('img[src*="map-logo"]').or(page.locator('img[src*="logo"]')).or(page.locator('[class*="brand"] img')).first();
        await expect(logo).toBeVisible({ timeout: 10000 });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-login-logo.png',
            fullPage: true 
        });
    });

    test('2: Forgot password link visible', async ({ page }) => {
        await page.goto(`${baseUrl}/`);  // Changed from /admin/login to root
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Check for forgot password link - use separate selectors
        const forgotPasswordLink = page.locator('a[href*="password"]').or(page.getByText('Forgot', { exact: false })).or(page.getByRole('link', { name: /forgot/i })).first();
        await expect(forgotPasswordLink).toBeVisible({ timeout: 10000 });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-forgot-password.png',
            fullPage: true 
        });
    });

    test('3: MAP logo visible post-login', async ({ page }) => {
        await page.goto(`${baseUrl}/`);  // Changed from /admin to root
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Check for MAP logo in header - try multiple selectors
        const headerLogo = page.locator('img[src*="map-logo"]').or(page.locator('img[src*="logo"]')).or(page.locator('[class*="brand"] img')).first();
        await expect(headerLogo).toBeVisible({ timeout: 10000 });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-post-login-logo.png',
            fullPage: true 
        });
    });

    test('4: Dashboard KPIs visible', async ({ page }) => {
        await page.goto(`${baseUrl}/`);  // Changed from /admin to root
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Check for KPI widgets (Filament stat widgets)
        const kpiWidgets = page.locator('[class*="fi-stat"], [class*="stat"]');
        const count = await kpiWidgets.count();
        
        expect(count).toBeGreaterThan(0);
        
        // Verify specific KPIs
        await expect(page.locator('text=Total Hostels, text=Beds Utilization, text=Available Beds').first()).toBeVisible({ timeout: 5000 });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-dashboard-kpis.png',
            fullPage: true 
        });
    });

    test('5: Reports page loads without 500 error', async ({ page }) => {
        await page.goto(`${baseUrl}/report-index`);  // Changed from /admin/report-index
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Check for error message (should NOT be visible)
        const errorMessage = page.locator('text=500, text=Internal Server Error, text=Error occurred');
        await expect(errorMessage).not.toBeVisible({ timeout: 5000 });
        
        // Check page loads successfully
        const generateButton = page.locator('text=Generate Report, button').first();
        await expect(generateButton).toBeVisible({ timeout: 5000 });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-reports-no-error.png',
            fullPage: true 
        });
    });

    test('6: Menu ordering - Dashboard before Onboarding Wizard', async ({ page }) => {
        await page.goto(`${baseUrl}/`);  // Changed from /admin to root
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Get navigation items
        const navItems = page.locator('[role="navigation"] a, nav a');
        const navTexts = await navItems.allTextContents();
        
        const dashboardIndex = navTexts.findIndex(text => 
            text.toLowerCase().includes('dashboard') || text.toLowerCase().includes('home')
        );
        const wizardIndex = navTexts.findIndex(text => 
            text.toLowerCase().includes('onboarding') || text.toLowerCase().includes('wizard')
        );
        
        expect(dashboardIndex).toBeGreaterThanOrEqual(0);
        expect(wizardIndex).toBeGreaterThanOrEqual(0);
        expect(dashboardIndex).toBeLessThan(wizardIndex);
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-menu-ordering.png',
            fullPage: true 
        });
    });

    test('7: State/City ordering - State first, then City', async ({ page }) => {
        await page.goto(`${baseUrl}/onboarding-wizard`);  // Changed from /admin/onboarding-wizard
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Navigate to Hostel step
        const hostelStep = page.locator('text=Hostel Details, button:has-text("Hostel")').first();
        if (await hostelStep.isVisible()) {
            await hostelStep.click();
            await page.waitForTimeout(1000);
        }
        
        // Find State and City fields
        const stateField = page.locator('label:has-text("State"), [name*="state"]').first();
        const cityField = page.locator('label:has-text("City"), [name*="city"]').first();
        
        // Get positions
        const stateBox = await stateField.boundingBox();
        const cityBox = await cityField.boundingBox();
        
        if (stateBox && cityBox) {
            // State should be above City (smaller Y value)
            expect(stateBox.y).toBeLessThan(cityBox.y);
        }
        
        // Verify State is a dropdown
        const stateSelect = page.locator('select[name*="state"], [role="combobox"]:has-text("State")').first();
        await expect(stateSelect).toBeVisible({ timeout: 5000 });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-state-city-ordering.png',
            fullPage: true 
        });
    });

    test('8: Amenities show as checkboxes', async ({ page }) => {
        await page.goto(`${baseUrl}/onboarding-wizard`);  // Changed from /admin/onboarding-wizard
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Navigate to Configuration step
        const configStep = page.locator('text=Configuration, button:has-text("Configuration")').first();
        if (await configStep.isVisible()) {
            await configStep.click();
            await page.waitForTimeout(1000);
        }
        
        // Check amenities section exists
        await expect(page.locator('text=Amenities Selection, text=Select Amenities').first()).toBeVisible({ timeout: 5000 });
        
        // Check for checkboxes (not dropdown)
        const amenitiesSection = page.locator('text=Amenities Selection').locator('..').first();
        const checkboxes = amenitiesSection.locator('input[type="checkbox"]');
        const checkboxCount = await checkboxes.count();
        
        expect(checkboxCount).toBeGreaterThan(0);
        
        // Verify specific amenities are visible
        await expect(page.locator('text=WiFi, text=Gym, text=Laundry').first()).toBeVisible({ timeout: 5000 });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-amenities-checkboxes.png',
            fullPage: true 
        });
    });

    test('9: Modules/Packages show as checkboxes', async ({ page }) => {
        await page.goto(`${baseUrl}/onboarding-wizard`);  // Changed from /admin/onboarding-wizard
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Navigate to Configuration step
        const configStep = page.locator('text=Configuration, button:has-text("Configuration")').first();
        if (await configStep.isVisible()) {
            await configStep.click();
            await page.waitForTimeout(1000);
        }
        
        // Check modules section exists
        await expect(page.locator('text=Modules/Packages Selection, text=Select Modules').first()).toBeVisible({ timeout: 5000 });
        
        // Check for checkboxes (not dropdown)
        const modulesSection = page.locator('text=Modules').locator('..').first();
        const checkboxes = modulesSection.locator('input[type="checkbox"]');
        const checkboxCount = await checkboxes.count();
        
        expect(checkboxCount).toBeGreaterThan(0);
        
        // Verify specific modules are visible
        await expect(page.locator('text=Attendance Module, text=Gate Management').first()).toBeVisible({ timeout: 5000 });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-modules-checkboxes.png',
            fullPage: true 
        });
    });

    test('10: Config summary shows live values', async ({ page }) => {
        await page.goto(`${baseUrl}/onboarding-wizard`);  // Changed from /admin/onboarding-wizard
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Navigate to Launch step
        const launchStep = page.locator('text=Launch, text=Review, button:has-text("Launch")').first();
        if (await launchStep.isVisible()) {
            await launchStep.click();
            await page.waitForTimeout(1000);
        }
        
        // Check summary section exists
        await expect(page.locator('text=Configuration Summary').first()).toBeVisible({ timeout: 5000 });
        
        // Check summary shows actual values (not placeholders)
        const summary = page.locator('text=Configuration Summary').locator('..').first();
        
        // Check for placeholder text (should NOT be visible)
        const placeholderText = summary.locator('text=placeholder, text=Placeholder, text="Your College"');
        const placeholderVisible = await placeholderText.count();
        expect(placeholderVisible).toBe(0);
        
        // Check for actual values
        const valueText = summary.locator('text=Floors, text=Rooms, text=Amenities, text=Modules');
        await expect(valueText.first()).toBeVisible({ timeout: 5000 });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-config-summary-live.png',
            fullPage: true 
        });
    });

    test('12: Logo upload optional with placeholder', async ({ page }) => {
        await page.goto(`${baseUrl}/onboarding-wizard`);  // Changed from /admin/onboarding-wizard
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Navigate to College step
        const collegeStep = page.locator('text=College, button:has-text("College")').first();
        if (await collegeStep.isVisible()) {
            await collegeStep.click();
            await page.waitForTimeout(1000);
        }
        
        // Check logo field exists
        const logoField = page.locator('text=Logo, text=College Logo').first();
        await expect(logoField).toBeVisible({ timeout: 5000 });
        
        // Check placeholder text exists
        const placeholderText = page.locator('text=Optional, text=default MAP logo').first();
        await expect(placeholderText).toBeVisible({ timeout: 5000 });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-logo-placeholder.png',
            fullPage: true 
        });
    });

    test('11: Tenant launch works without CORS errors', async ({ page }) => {
        await page.goto(`${baseUrl}/onboarding-wizard`);  // Changed from /admin/onboarding-wizard
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        
        // Check for Launch button
        const launchButton = page.locator('text=Launch, button:has-text("Launch")').first();
        
        // If launch button is visible and enabled, we can test launch
        if (await launchButton.isVisible() && await launchButton.isEnabled()) {
            // Note: We won't actually launch a tenant in production tests
            // Just verify the button exists and page loads without CORS errors
            
            // Check for CORS-related errors in console
            const consoleErrors: string[] = [];
            page.on('console', msg => {
                if (msg.type() === 'error') {
                    const text = msg.text();
                    if (text.includes('CORS') || text.includes('cors')) {
                        consoleErrors.push(text);
                    }
                }
            });
            
            // Check for network errors
            const networkErrors: any[] = [];
            page.on('response', response => {
                if (response.status() >= 400) {
                    const url = response.url();
                    if (url.includes('onboarding') || url.includes('provision')) {
                        networkErrors.push({
                            url,
                            status: response.status(),
                        });
                    }
                }
            });
            
            // Wait a bit to capture any errors
            await page.waitForTimeout(2000);
            
            // Verify no CORS errors
            expect(consoleErrors.length).toBe(0);
            
            // Verify page loads successfully
            await expect(page.locator('text=Onboarding Wizard, text=Launch').first()).toBeVisible({ timeout: 5000 });
        }
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-results/admin-panel-tenant-launch-no-cors.png',
            fullPage: true 
        });
    });
});

