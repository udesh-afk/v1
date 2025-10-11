import { test, expect } from '@playwright/test';

test.describe('Wizard Navigation Debug', () => {
    test('navigate to wizard and test Step 1 form fields', async ({ page }) => {
        // Go directly to wizard (assumes user logged in via browser)
        await page.goto('http://localhost:8000/admin/onboarding-wizard');
        
        // Wait for page to load
        await page.waitForLoadState('networkidle');
        
        // Take initial screenshot
        await page.screenshot({ path: 'test-results/wizard-initial.png', fullPage: true });
        
        // Check if wizard loaded
        console.log('Page URL:', page.url());
        console.log('Page title:', await page.title());
        
        // Try to find the tenant name input
        const tenantNameInput = page.locator('input[name="wizard.tenant.name"]');
        const inputExists = await tenantNameInput.count();
        console.log('Tenant name input count:', inputExists);
        
        if (inputExists > 0) {
            // Fill the field
            await tenantNameInput.fill('Ashoka University');
            console.log('✅ Filled tenant name');
            
            // Take screenshot after filling
            await page.screenshot({ path: 'test-results/wizard-after-name.png', fullPage: true });
            
            // Check for Next button
            const nextButton = page.locator('button', { hasText: /next/i });
            const nextButtonCount = await nextButton.count();
            console.log('Next button count:', nextButtonCount);
            
            if (nextButtonCount > 0) {
                // Check if button is visible and enabled
                const isVisible = await nextButton.first().isVisible();
                const isEnabled = await nextButton.first().isEnabled();
                console.log('Next button visible:', isVisible);
                console.log('Next button enabled:', isEnabled);
                
                // Try to click it
                if (isVisible) {
                    await nextButton.first().click();
                    console.log('✅ Clicked Next button');
                    
                    // Wait and take screenshot
                    await page.waitForTimeout(2000);
                    await page.screenshot({ path: 'test-results/wizard-after-next.png', fullPage: true });
                    console.log('Current URL:', page.url());
                }
            } else {
                console.log('❌ No Next button found');
                // Log all buttons on page
                const allButtons = await page.locator('button').all();
                console.log('Total buttons found:', allButtons.length);
                for (const btn of allButtons.slice(0, 10)) {
                    const text = await btn.textContent();
                    console.log('Button text:', text?.trim());
                }
            }
        } else {
            console.log('❌ Tenant name input not found');
            console.log('Page redirected to:', page.url());
        }
        
        // Log any console errors
        page.on('console', msg => {
            if (msg.type() === 'error') {
                console.log('Browser console error:', msg.text());
            }
        });
    });
});


