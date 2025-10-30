import type { Page } from '@playwright/test';
import { loginAdmin } from './auth';

export async function impersonateTenant(page: Page, baseURL: string, tenantCode: string) {
  // Ensure admin session
  await loginAdmin(page, baseURL);
  // Hit impersonation route
  await page.goto(`${baseURL}/admin/impersonate/${tenantCode}`);
  await page.waitForLoadState('load');
}


