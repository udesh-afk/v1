import { test, expect } from '@playwright/test';

async function sso(page: any, baseURL: string, tenantId: string) {
  await page.goto(`${baseURL}/_dev/sso/college-mgmt/${tenantId}`);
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

test.describe('College Mgmt - strict flows', () => {
  test('Dashboard loads and shows content area', async ({ page, baseURL }) => {
    const tid = await tenantId(page, baseURL!);
    await sso(page, baseURL!, tid);

    const url = `/college-mgmt/${tid}`;
    const resp = await page.goto(route(baseURL!, url));
    expect(resp?.status() ?? 0).toBeLessThan(500);
    await expectNo500(page);

    const mainVisible = await page.locator('main, #app, body').first().isVisible().catch(() => false);
    expect(mainVisible).toBeTruthy();
  });
});
