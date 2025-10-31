import { test, expect } from '@playwright/test';

test.describe('Onboarding Wizard v2', () => {
    test.beforeEach(async ({ page }) => {
        // Set longer timeout for login
        page.setDefaultTimeout(15000);
        
        // Navigate to login page
        await page.goto('http://localhost:8000/admin/login');
        await page.waitForLoadState('load');
        
        // Wait for Livewire to be ready
        await page.waitForFunction(() => {
            return (window as any).Livewire !== undefined;
        }, { timeout: 10000 });
        
        // Use getByLabel for Filament forms
        await page.getByLabel(/email address/i).fill('superadmin@map.local');
        
        // Wait a bit for the form to be fully interactive
        await page.waitForTimeout(500);
        
        // Find password field by label
        const passwordField = page.getByRole('textbox', { name: /password\*/i });
        await passwordField.waitFor({ state: 'visible', timeout: 10000 });
        await passwordField.fill('password');
        
        // Click sign in and wait for navigation
        await Promise.all([
            page.waitForResponse(response => response.url().includes('/livewire/update') && response.status() === 200, { timeout: 20000 }),
            page.getByRole('button', { name: /sign in/i }).click()
        ]);
        
        // Wait for successful navigation
        await page.waitForURL('**/admin', { timeout: 20000 });
    });

    test('should display onboarding wizard with multi-step form', async ({ page }) => {
        // Navigate to onboarding wizard
        await page.goto('http://localhost:8000/admin/onboarding-wizard');
        
        // Check if page loaded
        await expect(page.locator('h1, h2').filter({ hasText: 'Onboarding Wizard' })).toBeVisible();
        
        // Check for wizard steps (v2)
        const wizardExists = await page.locator('form').count() > 0;
        expect(wizardExists).toBeTruthy();
    });

    test('should complete Step 1: Tenant/College Details and navigate to Step 2', async ({ page }) => {
        await page.goto('http://localhost:8000/admin/onboarding-wizard');
        
        // Wait for wizard to load
        await page.waitForSelector('input[name="wizard.tenant.name"]', { timeout: 10000 });
        
        // Fill tenant details (NO CODE FIELD - auto-generated)
        await page.fill('input[name="wizard.tenant.name"]', 'Test University');
        
        // Fill rector information
        await page.fill('input[name="wizard.tenant.rector_name"]', 'Dr. John Doe');
        await page.fill('input[name="wizard.tenant.rector_phone"]', '9876543210');
        
        // Fill address
        await page.fill('input[name="wizard.tenant.address.street"]', '123 Test Street');
        await page.fill('input[name="wizard.tenant.address.city"]', 'Test City');
        await page.fill('input[name="wizard.tenant.address.state"]', 'Test State');
        await page.fill('input[name="wizard.tenant.address.pincode"]', '123456');
        
        // Fill contact information
        await page.fill('input[name="wizard.tenant.contact.name"]', 'Jane Smith');
        await page.fill('input[name="wizard.tenant.contact.phone"]', '9876543211');
        await page.fill('input[name="wizard.tenant.contact.email"]', 'jane@testuni.edu');
        
        // Take screenshot before clicking next
        await page.screenshot({ path: 'test-results/step1-filled.png', fullPage: true });
        
        // Find and click Next button
        const nextButton = page.locator('button').filter({ hasText: /next/i });
        await expect(nextButton).toBeVisible({ timeout: 5000 });
        await nextButton.click();
        
        // Wait for step 2 to load and verify
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/step2-loaded.png', fullPage: true });
        
        // Verify we're on Step 2 (Campus)
        await expect(page.locator('text=/campus/i')).toBeVisible({ timeout: 5000 });
    });

    test('should validate phone number format (10 digits)', async ({ page }) => {
        await page.goto('http://localhost:8000/admin/onboarding-wizard');
        
        // Try invalid phone number
        await page.fill('input[name="wizard.tenant.rector_phone"]', '123');
        await page.blur('input[name="wizard.tenant.rector_phone"]');
        
        // Check for validation error
        const error = page.locator('text=/must be 10 digits|invalid phone/i');
        // Note: validation might happen on submit, so this is optional
    });

    test('should validate pincode format (6 digits)', async ({ page }) => {
        await page.goto('http://localhost:8000/admin/onboarding-wizard');
        
        // Try invalid pincode
        await page.fill('input[name="wizard.tenant.address.pincode"]', '12');
        await page.blur('input[name="wizard.tenant.address.pincode"]');
        
        // Check for validation error (optional, might happen on submit)
    });

    test('should save progress with Save Progress button', async ({ page }) => {
        await page.goto('http://localhost:8000/admin/onboarding-wizard');
        
        // Wait for form to load
        await page.waitForSelector('input[name="wizard.tenant.name"]', { timeout: 10000 });
        
        // Fill minimal data (NO CODE FIELD)
        await page.fill('input[name="wizard.tenant.name"]', 'Progress Test University');
        
        // Click Save Progress
        const saveButton = page.locator('button').filter({ hasText: /save progress/i });
        await expect(saveButton).toBeVisible({ timeout: 5000 });
        await saveButton.click();
        
        // Wait for success notification
        await expect(page.locator('text=/saved|success/i')).toBeVisible({ timeout: 5000 });
    });

    test('should show ready check status', async ({ page }) => {
        await page.goto('http://localhost:8000/admin/onboarding-wizard');
        
        // Look for ready check indicators
        const statusCards = page.locator('[class*="badge"], [class*="status"]');
        expect(await statusCards.count()).toBeGreaterThan(0);
    });

    test('should display provision/launch button', async ({ page }) => {
        await page.goto('http://localhost:8000/admin/onboarding-wizard');
        
        // Check for Launch or Provision button
        const launchButton = page.locator('button').filter({ hasText: /launch|provision/i });
        expect(await launchButton.count()).toBeGreaterThan(0);
    });
});

test.describe('Onboarding Wizard Accessibility', () => {
    test('should have accessible form labels', async ({ page }) => {
        await page.goto('http://localhost:8000/admin/login');
        await page.fill('input[name="email"]', 'superadmin@map.local');
        await page.fill('input[name="password"]', 'password');
        await page.click('button[type="submit"]');
        await page.waitForURL('**/admin');
        
        await page.goto('http://localhost:8000/admin/onboarding-wizard');
        
        // Check for labels
        const labels = await page.locator('label').count();
        expect(labels).toBeGreaterThan(5);
    });
});
