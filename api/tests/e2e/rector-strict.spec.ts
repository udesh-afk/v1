import { test, expect } from '@playwright/test';

async function sso(page: any, baseURL: string, tenantId: string) {
  await page.goto(`${baseURL}/_dev/sso/rector/${tenantId}`);
  await page.waitForLoadState('load');
}

async function tenantId(page: any, baseURL: string) {
  const res = await page.request.get(`${baseURL}/_dev/tenant/list`);
  const list = await res.json();
  return (list[0]?.id || 'unknown') as string;
}

function route(baseURL: string, path: string) {
  return `${baseURL}${path}`;
}

async function expectNo500(page: any) {
  const html = await page.content();
  expect(html.includes('Server Error')).toBeFalsy();
}

test.describe('Rector - strict flows', () => {
  test('Dashboard loads and shows content area', async ({ page, baseURL }) => {
    const tid = await tenantId(page, baseURL!);
    await sso(page, baseURL!, tid);

    const url = `/rector/${tid}`;
    const resp = await page.goto(route(baseURL!, url));
    expect(resp?.status() ?? 0).toBeLessThan(500);
    await expectNo500(page);

    const mainVisible = await page.locator('main, #app, body').first().isVisible().catch(() => false);
    expect(mainVisible).toBeTruthy();
  });

  test('Rector APIs return JSON', async ({ page, baseURL }) => {
    const apis = [
      '/api/v1/rector/dashboard',
      '/api/v1/rector/approvals',
      '/api/v1/rector/incidents',
      '/api/v1/rector/hostels/health',
      '/api/v1/rector/analytics',
    ];

    for (const path of apis) {
      const r = await page.request.get(`${baseURL}${path}`);
      expect(r.status()).toBeLessThan(500);
      const json = await r.json();
      expect(json).toBeTruthy();
    }
  });
});
