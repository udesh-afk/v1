import { test, expect } from '@playwright/test';
import { loginAdmin } from './helpers/auth';

test.describe('Admin Pages Smoke Test - PostgreSQL', () => {
    test('admin login page renders', async ({ page, baseURL }) => {
        const r = await page.goto(`${baseURL}/admin/login`);
        expect(r?.status()).toBeGreaterThanOrEqual(200);
        expect(r?.status()).toBeLessThan(500);
        const body = await page.textContent('body');
        expect(body || '').not.toContain('500 | Server Error');
    });

    test('dashboard and wizard load after login', async ({ page, baseURL }) => {
        await loginAdmin(page, baseURL!);
        // Dashboard
        let r = await page.goto(`${baseURL}/admin`);
        expect(r?.status()).toBeGreaterThanOrEqual(200);
        expect(r?.status()).toBeLessThan(500);
        // Wizard route
        r = await page.goto(`${baseURL}/admin/onboarding-wizard`);
        expect(r?.status()).toBeGreaterThanOrEqual(200);
        expect(r?.status()).toBeLessThan(500);
    });
});

