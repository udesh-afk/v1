import { test, expect } from '@playwright/test';

async function devSso(page: any, baseURL: string, tenantId: string) {
  await page.goto(`${baseURL}/_dev/sso/campus-manager/${tenantId}`);
  await page.waitForLoadState('load');
}

async function resolveTenant(page: any, baseURL: string) {
  const res = await page.request.get(`${baseURL}/_dev/tenant/list`);
  const list = await res.json();
  return (list[0]?.id || 'unknown') as string;
}

test.describe('Campus Manager - targeted flows', () => {
  test('Students: import/export controls visibility', async ({ page, baseURL, context }) => {
    const TENANT = await resolveTenant(page, baseURL!);
    await devSso(page, baseURL!, TENANT);

    await page.goto(`${baseURL}/campus-manager/${TENANT}`);

    // Navigate to Students if present
    const studentsLink = page.locator('nav a, aside a').filter({ hasText: /Student/i }).first();
    if (!(await studentsLink.count())) test.skip(true, 'Students nav not present');
    await studentsLink.click({ timeout: 5000 });
    await page.waitForLoadState('load');

    const statusOk = !((await page.content()) || '').includes('Server Error');
    expect(statusOk).toBeTruthy();

    const tableVisible = await page.locator('table, [role="table"], .fi-ta').first().isVisible().catch(() => false);
    console.log(`[cm:students] table visible=${tableVisible}`);

    const hasImport = await page.locator('button:has-text("Import"), a:has-text("Import")').first().isVisible().catch(() => false);
    const hasExport = await page.locator('button:has-text("Export"), a:has-text("Export")').first().isVisible().catch(() => false);
    console.log(`[cm:students] import=${hasImport} export=${hasExport}`);

    if (hasExport) {
      await page.locator('button:has-text("Export"), a:has-text("Export")').first().click().catch(() => {});
      await page.waitForLoadState('load');
    }
  });

  test('Attendance: open sessions list and verify mark controls presence (best-effort)', async ({ page, baseURL }) => {
    const TENANT = await resolveTenant(page, baseURL!);
    await devSso(page, baseURL!, TENANT);

    await page.goto(`${baseURL}/campus-manager/${TENANT}`);

    const attendanceLink = page.locator('nav a, aside a').filter({ hasText: /Attendance/i }).first();
    if (!(await attendanceLink.count())) test.skip(true, 'Attendance nav not present');
    await attendanceLink.click({ timeout: 5000 });
    await page.waitForLoadState('load');

    const statusOk = !((await page.content()) || '').includes('Server Error');
    expect(statusOk).toBeTruthy();

    const listVisible = await page.locator('table, [role="table"], .fi-ta').first().isVisible().catch(() => false);
    console.log(`[cm:attendance] list visible=${listVisible}`);

    if (listVisible) {
      const firstRow = page.locator('table tbody tr a, [role="table"] tbody tr a').first();
      if (await firstRow.count()) {
        await firstRow.click();
        await page.waitForLoadState('load');
        const hasMark = await page.locator('button:has-text("Mark"), button:has-text("Save"), button:has-text("Submit")').first().isVisible().catch(() => false);
        console.log(`[cm:attendance] mark controls=${hasMark}`);
      }
    }
  });

  test('Requests: list and attempt simple transition if action present (best-effort)', async ({ page, baseURL }) => {
    const TENANT = await resolveTenant(page, baseURL!);
    await devSso(page, baseURL!, TENANT);

    await page.goto(`${baseURL}/campus-manager/${TENANT}`);

    const requestsLink = page.locator('nav a, aside a').filter({ hasText: /Request/i }).first();
    if (!(await requestsLink.count())) test.skip(true, 'Requests nav not present');
    await requestsLink.click({ timeout: 5000 });
    await page.waitForLoadState('load');

    const statusOk = !((await page.content()) || '').includes('Server Error');
    expect(statusOk).toBeTruthy();

    const listVisible = await page.locator('table, [role="table"], .fi-ta').first().isVisible().catch(() => false);
    console.log(`[cm:requests] list visible=${listVisible}`);

    if (listVisible) {
      const firstRow = page.locator('table tbody tr a, [role="table"] tbody tr a').first();
      if (await firstRow.count()) {
        await firstRow.click();
        await page.waitForLoadState('load');
        const action = page.locator('button:has-text("Close"), button:has-text("Resolve"), button:has-text("Reopen"), button:has-text("Update")').first();
        if (await action.count()) {
          await action.click().catch(() => {});
          await page.waitForLoadState('load');
        }
      }
    }
  });
});
