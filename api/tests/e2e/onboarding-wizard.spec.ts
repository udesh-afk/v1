import { test, expect } from '@playwright/test';

test.describe('Onboarding Wizard v2 (smoke)', () => {
    test('admin login page renders', async ({ page }) => {
        const r = await page.goto('http://localhost:8000/admin/login');
        expect(r?.status()).toBeGreaterThanOrEqual(200);
        expect(r?.status()).toBeLessThan(500);
        const body = await page.textContent('body');
        expect(body || '').not.toContain('500 | Server Error');
    });

    test.skip('onboarding wizard route responds (auth may redirect)', async ({ page }) => {
        const r = await page.goto('http://localhost:8000/admin/onboarding-wizard');
        // Accept either 200 (if already authed) or 200 login page; just ensure no 500
        expect(r?.status()).toBeGreaterThanOrEqual(200);
        expect(r?.status()).toBeLessThan(500);
        const body = await page.textContent('body');
        expect(body || '').not.toContain('500 | Server Error');
    });
});

test.describe.skip('Onboarding Wizard Accessibility', () => {});
