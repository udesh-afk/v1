import { test, expect } from '@playwright/test';

// Storage state for authentication
const authFile = 'playwright/.auth/user.json';

test.describe('Onboarding Wizard v2 - Full Flow Test', () => {
    
    test('complete login and test wizard navigation through all steps', async ({ page }) => {
        // Step 1: Login
        console.log('🔐 Step 1: Logging in...');
        await page.goto('http://localhost:8000/admin/login');
        await page.waitForLoadState('domcontentloaded');
        
        // Wait for form to be ready
        await page.waitForSelector('form', { timeout: 10000 });
        
        // Fill login form - use direct selectors
        const emailField = await page.locator('input').filter({ hasText: '' }).first();
        await emailField.click();
        await emailField.fill('superadmin@map.local');
        
        await page.waitForTimeout(1000); // Let Livewire settle
        
        const passwordField = await page.locator('input[type="password"]').first();
        await passwordField.click();
        await passwordField.fill('password');
        
        await page.screenshot({ path: 'test-results/01-login-filled.png' });
        
        // Click submit
        await page.locator('button[type="submit"]').click();
        console.log('✅ Login submitted');
        
        // Wait for dashboard (or any /admin route)
        await page.waitForURL(/\/admin/, { timeout: 15000 });
        console.log('✅ Redirected to:', page.url());
        await page.waitForTimeout(2000);
        
        await page.screenshot({ path: 'test-results/02-dashboard.png' });
        
        // Step 2: Navigate to Onboarding Wizard
        console.log('🧙 Step 2: Navigating to wizard...');
        await page.goto('http://localhost:8000/admin/onboarding-wizard');
        await page.waitForLoadState('domcontentloaded');
        await page.waitForTimeout(2000);
        
        await page.screenshot({ path: 'test-results/03-wizard-loaded.png', fullPage: true });
        console.log('Current URL:', page.url());
        
        // Check if we're still on wizard or redirected
        if (!page.url().includes('onboarding-wizard')) {
            console.log('❌ REDIRECTED AWAY FROM WIZARD');
            console.log('Redirected to:', page.url());
            return;
        }
        
        console.log('✅ Wizard page loaded');
        
        // Step 3: Find and fill form fields
        console.log('📝 Step 3: Filling Step 1 fields...');
        
        // Log all input fields
        const inputs = await page.locator('input[type="text"], input[type="email"], input[type="tel"]').all();
        console.log(`Found ${inputs.length} input fields`);
        
        // Try to fill tenant name
        const tenantNameInput = page.locator('input').filter({ hasAttribute: 'name' });
        const inputCount = await tenantNameInput.count();
        console.log(`Inputs with name attribute: ${inputCount}`);
        
        // Get all input names
        for (let i = 0; i < Math.min(inputCount, 20); i++) {
            const name = await tenantNameInput.nth(i).getAttribute('name');
            console.log(`Input ${i}: ${name}`);
        }
        
        // Try to find the wizard tenant name field
        const wizardTenantName = page.locator('input[name*="tenant.name"], input[name*="tenant"]').first();
        if (await wizardTenantName.count() > 0) {
            console.log('✅ Found tenant name input');
            await wizardTenantName.fill('Ashoka University');
            await page.screenshot({ path: 'test-results/04-tenant-name-filled.png' });
        } else {
            console.log('❌ Tenant name input not found');
        }
        
        // Look for Next button
        console.log('🔍 Step 4: Looking for Next button...');
        const buttons = await page.locator('button').all();
        console.log(`Total buttons on page: ${buttons.length}`);
        
        for (let i = 0; i < Math.min(buttons.length, 15); i++) {
            const text = await buttons[i].textContent();
            const visible = await buttons[i].isVisible();
            console.log(`Button ${i}: "${text?.trim()}" (visible: ${visible})`);
        }
        
        const nextButton = page.locator('button').filter({ hasText: /next|continue/i });
        const nextCount = await nextButton.count();
        console.log(`Next/Continue buttons found: ${nextCount}`);
        
        if (nextCount > 0) {
            const isVisible = await nextButton.first().isVisible();
            const isEnabled = await nextButton.first().isEnabled();
            console.log(`Next button - Visible: ${isVisible}, Enabled: ${isEnabled}`);
            
            if (isVisible) {
                await nextButton.first().click();
                console.log('✅ Clicked Next button');
                await page.waitForTimeout(2000);
                await page.screenshot({ path: 'test-results/05-after-next-click.png', fullPage: true });
            }
        }
        
        // Final status
        console.log('📊 Final Status:');
        console.log('URL:', page.url());
        console.log('Title:', await page.title());
    });
});


