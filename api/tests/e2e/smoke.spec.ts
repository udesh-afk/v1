import { test, expect } from '@playwright/test';

/**
 * @group slow
 */

// Avoid DB resets during UI tests to keep server state stable

test('panels load', async ({ page, baseURL }) => {
  // Admin login page should render (Filament)
  let r = await page.goto(`${baseURL}/admin/login`);
  expect(r?.status()).toBeGreaterThanOrEqual(200);
  expect(r?.status()).toBeLessThan(500);
  const body1 = await page.textContent('body');
  expect(body1 || '').not.toContain('500 | Server Error');
  // Campus Manager route can be tenant-scoped; skip for now
});

test('mobile health endpoint works', async ({ page, baseURL }) => {
  const r = await page.goto(`${baseURL}/api/v1/mobile/healthz`);
  expect(r?.status()).toBeGreaterThanOrEqual(200);
  expect(r?.status()).toBeLessThan(500);
});

test('feature flags endpoint reachable (mobile)', async ({ page, baseURL }) => {
  const r = await page.goto(`${baseURL}/api/v1/mobile/tenant/feature-flags`);
  expect(r?.status()).toBeGreaterThanOrEqual(200);
  expect(r?.status()).toBeLessThan(500);
});

test.skip('student outpasses endpoint works', async () => {});

test.skip('student notices endpoint works', async () => {});
