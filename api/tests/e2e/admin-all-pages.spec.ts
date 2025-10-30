import { test, expect } from '@playwright/test';
import { loginAdmin } from './helpers/auth';

const ADMIN_PAGES = [
  '/admin',
  '/admin/onboarding-wizard',
  '/admin/report-index',
  '/admin/system-configuration',
  '/admin/campuses',
  '/admin/hostels',
  '/admin/students',
  '/admin/staff-users',
  '/admin/staff-managements',
  '/admin/tenants',
];

test.describe('Admin - all pages load', () => {
  test('login and iterate admin pages', async ({ page, baseURL }) => {
    await loginAdmin(page, baseURL!);

    for (const path of ADMIN_PAGES) {
      const url = `${baseURL}${path}`;
      const r = await page.goto(url);
      expect(r?.status(), `status for ${path}`).toBeGreaterThanOrEqual(200);
      expect(r?.status(), `status for ${path}`).toBeLessThan(500);
      const body = await page.textContent('body');
      expect(body || '', `body for ${path}`).not.toContain('500 | Server Error');
      await page.screenshot({ path: `test-results/admin-all${path.replaceAll('/', '_') || '_home'}.png`, fullPage: false });
    }
  });
});


