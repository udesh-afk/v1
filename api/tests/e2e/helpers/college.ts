import type { Page } from '@playwright/test';

export async function loginCollegeMgmt(page: Page, baseURL: string) {
  await page.goto(`${baseURL}/college-mgmt/login`);
  await page.waitForLoadState('load');

  const email = 'admin1@stxaviers.edu';
  const password = 'Staff@123';

  const emailInput = page.locator('input[type="email"], input[name="email"], input#email');
  await emailInput.first().fill(email);
  const passwordInput = page.locator('input[type="password"], input[name="password"], input#password');
  await passwordInput.first().fill(password);
  await page.locator('button[type="submit"], button:has-text("Sign in"), button:has-text("Login")').first().click();
  await page.waitForLoadState('load');
}


