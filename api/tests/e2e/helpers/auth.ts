import type { Page } from '@playwright/test';

export async function loginAdmin(page: Page, baseURL: string) {
  await page.goto(`${baseURL}/admin/login`);
  await page.waitForLoadState('load');

  // Try common selectors for Filament login
  const email = page.locator('input[type="email"], input[name="email"], input#email');
  await email.first().fill('superadmin@map.local');

  const password = page.locator('input[type="password"], input[name="password"], input#password');
  await password.first().fill('password');

  await page.locator('button[type="submit"], button:has-text("Sign in"), button:has-text("Login")').first().click();

  // Wait for dashboard or stay on login if policies block; both are fine for smoke
  await page.waitForLoadState('load');
}


