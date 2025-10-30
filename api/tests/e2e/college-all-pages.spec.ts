import { test, expect } from '@playwright/test';
import { impersonateTenant } from './helpers/impersonate';

// Auto-select first tenant from dev list

const COLLEGE_PAGES = [
  `/college-mgmt/login`,
  `/college-mgmt/TENANT_ID`,
];

test.describe('College Management - pages load', () => {
  test('tenant-domain college pages with UI assertions', async ({ page, baseURL }) => {
    const listRes = await page.request.get(`${baseURL}/_dev/tenant/list`);
    const list = await listRes.json();
    const TENANT = (list[0]?.id || 'unknown') as string;

    // Dev SSO into college panel for tenant
    await page.goto(`${baseURL}/_dev/sso/college-mgmt/${TENANT}`);

    // Login route (may redirect to dashboard when authenticated)
    await page.goto(`${baseURL}${`/college-mgmt/login`}`);
    await page.waitForLoadState('load');

    // Visit dashboard
    const dash = await page.goto(`${baseURL}${`/college-mgmt/${TENANT}`}`);
    expect(dash?.status()).toBeLessThan(500);

    // Resilient chrome checks
    const mainVisible = await page.locator('main, #app, body').first().isVisible().catch(() => false);
    expect(mainVisible).toBeTruthy();

    // Optional nav/aside presence (do not fail if absent)
    const hasNav = await page.locator('nav, aside').first().isVisible().catch(() => false);

    // Page heading or content area
    const hasHeading = await page.locator('h1, .fi-header h1').first().isVisible().catch(() => false);
    expect(hasHeading || hasNav).toBeTruthy();

    // Navigation links: inspect nav/aside anchors
    const navLinks = page.locator('nav a[href], aside a[href]');
    const linkCount = await navLinks.count();
    const max = Math.min(linkCount, 5);
    for (let i = 0; i < max; i++) {
      const href = await navLinks.nth(i).getAttribute('href');
      if (!href || href.startsWith('#')) continue;
      const r = await page.goto(`${baseURL}${href.replace('TENANT_ID', TENANT)}`);
      const status = r?.status() ?? 0;
      expect(status).toBeLessThan(500);

      // Deeper assertions: table, filters, or form presence
      const tableVisible = await page.locator('table').first().isVisible().catch(() => false);
      const filterVisible = await page.locator('button:has-text("Filter"), button:has-text("Filters")').first().isVisible().catch(() => false);
      const formVisible = await page.locator('form').first().isVisible().catch(() => false);
      expect(tableVisible || filterVisible || formVisible).toBeTruthy();
    }
  });
});


