import { test, expect } from '@playwright/test';
import { loginAdmin } from '../../helpers/auth';

test.describe('Admin Login Tests', () => {
  const baseURL = process.env.PRODUCTION_URL ?? 'https://admin.mapservices.in';

  test('Login page loads correctly', async ({ page }) => {
    await page.goto(`${baseURL}/admin/login`);
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // Check for MAP logo
    const logo = page.locator('img[src*="map-logo"]').first();
    await expect(logo).toBeVisible();

    // Check login form elements
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();

    await page.screenshot({ path: 'test-results/login-page.png', fullPage: true });
  });

  test('Successful login flow', async ({ page }) => {
    await page.goto(`${baseURL}/admin/login`);
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // Fill login form
    await page.locator('input[type="email"]').first().fill(process.env.ADMIN_EMAIL ?? 'superadmin@map.local');
    await page.locator('input[type="password"]').first().fill(process.env.ADMIN_PASSWORD ?? 'password');
    await page.locator('button[type="submit"]').first().click();

    // Wait for redirect to dashboard
    await page.waitForURL('**/admin**', { timeout: 15000 });

    // Verify we're in the admin area (check URL and no login form)
    const currentURL = page.url();
    expect(currentURL).toContain('/admin');

    // Verify login form is not visible (we're logged in)
    const loginForm = page.locator('form input[type="email"]').first();
    await expect(loginForm).not.toBeVisible();

    await page.screenshot({ path: 'test-results/post-login-dashboard.png', fullPage: true });
  });

  test('Invalid login shows error', async ({ page }) => {
    await page.goto(`${baseURL}/admin/login`);
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // Try invalid credentials
    await page.locator('input[type="email"]').first().fill('invalid@example.com');
    await page.locator('input[type="password"]').first().fill('wrongpassword');
    await page.locator('button[type="submit"]').first().click();

    // Should stay on login page or show error
    await page.waitForTimeout(2000);
    const currentURL = page.url();
    expect(currentURL).toContain('/login');

    await page.screenshot({ path: 'test-results/login-error.png', fullPage: true });
  });
});
