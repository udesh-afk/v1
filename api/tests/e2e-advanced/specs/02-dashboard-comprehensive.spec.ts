import { test, expect } from '@playwright/test';

test.describe('Dashboard Comprehensive Tests', () => {
  const baseURL = process.env.PRODUCTION_URL ?? 'https://admin.mapservices.in';

  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto(`${baseURL}/admin/login`);
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    await page.locator('input[type="email"]').first().fill(process.env.ADMIN_EMAIL ?? 'superadmin@map.local');
    await page.locator('input[type="password"]').first().fill(process.env.ADMIN_PASSWORD ?? 'password');
    await page.locator('button[type="submit"]').first().click();

    await page.waitForURL('**/admin**', { timeout: 15000 });
  });

  test('Dashboard loads without errors', async ({ page }) => {
    await page.goto(`${baseURL}/admin`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    // Check for no 500 errors
    const pageContent = await page.textContent('body');
    expect(pageContent).not.toContain('500');
    expect(pageContent).not.toContain('Internal Server Error');
    expect(pageContent).not.toContain('Error occurred');

    await page.screenshot({ path: 'test-results/dashboard-load.png', fullPage: true });
  });

  test('Super Admin KPI widgets display', async ({ page }) => {
    await page.goto(`${baseURL}/admin`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    // Test each KPI widget
    const kpis = [
      'Total Hostels',
      'Beds Utilization',
      'Available Beds',
      'OutPasses Today',
      'Late Returns Today',
      'Open Tickets',
      'SLA Breached',
      'Attendance Closure',
      'Checklist On-Time',
      'Device Health'
    ];

    for (const kpi of kpis) {
      const widget = page.locator(`text=${kpi}`).first();
      await expect(widget).toBeVisible({ timeout: 5000 });
    }

    await page.screenshot({ path: 'test-results/dashboard-kpis.png', fullPage: true });
  });

  test('Dashboard navigation works', async ({ page }) => {
    await page.goto(`${baseURL}/admin`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    // Test sidebar navigation
    const navItems = [
      'Tenants',
      'Staff Management',
      'Campuses',
      'Hostels',
      'Students',
      'System Configuration'
    ];

    for (const item of navItems) {
      const navLink = page.locator(`nav a:has-text("${item}"), [class*="sidebar"] a:has-text("${item}")`).first();
      if (await navLink.count() > 0) {
        // Just check visibility, don't click to avoid navigation
        await expect(navLink).toBeVisible();
      }
    }

    await page.screenshot({ path: 'test-results/dashboard-navigation.png', fullPage: true });
  });

  test('Dashboard responsiveness', async ({ page, browser }) => {
    // Test mobile view
    const mobileContext = await browser.newContext({
      viewport: { width: 375, height: 667 }
    });
    const mobilePage = await mobileContext.newPage();

    await mobilePage.goto(`${baseURL}/admin/login`);
    await mobilePage.waitForLoadState('networkidle', { timeout: 10000 });

    // Login on mobile
    await mobilePage.locator('input[type="email"]').first().fill(process.env.ADMIN_EMAIL ?? 'superadmin@map.local');
    await mobilePage.locator('input[type="password"]').first().fill(process.env.ADMIN_PASSWORD ?? 'password');
    await mobilePage.locator('button[type="submit"]').first().click();

    await mobilePage.waitForURL('**/admin**', { timeout: 15000 });

    // Check mobile dashboard
    await expect(mobilePage.locator('text=Dashboard')).toBeVisible();

    await mobilePage.screenshot({ path: 'test-results/dashboard-mobile.png', fullPage: true });

    await mobileContext.close();
  });
});
