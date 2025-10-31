import { test, expect } from '@playwright/test';

async function devSso(page: any, baseURL: string, panel: string, tenantId: string) {
  await page.goto(`${baseURL}/_dev/sso/${panel}/${tenantId}`);
  await page.waitForLoadState('load');
}

async function getNavLinks(page: any) {
  const links = page.locator('nav a[href], aside a[href]');
  const items: string[] = [];
  const count = await links.count();
  for (let i = 0; i < count; i++) {
    const href = await links.nth(i).getAttribute('href');
    if (href && !href.startsWith('#')) items.push(href);
  }
  return items;
}

async function expectListVisible(page: any) {
  const selectors = ['table', '[role="table"]', '.fi-ta', '.fi-resource-table', '.fi-section'];
  for (const sel of selectors) {
    const el = page.locator(sel).first();
    if (await el.count()) {
      const vis = await el.isVisible().catch(() => false);
      if (vis) return true;
    }
  }
  return false;
}

async function tryCreateSimple(page: any, values: Record<string, string>) {
  const createBtn = page.locator('button:has-text("Create"), a:has-text("Create"), button:has-text("New"), a:has-text("New")').first();
  if (await createBtn.count()) {
    await createBtn.click();
    await page.waitForLoadState('load');

    // Fill common inputs
    for (const [name, val] of Object.entries(values)) {
      const input = page.locator(`input[name="${name}"]`).first();
      if (await input.count()) {
        await input.fill(val);
        continue;
      }
      const textLike = page.locator('input[type="text"], textarea').first();
      if (await textLike.count()) {
        await textLike.fill(val);
      }
    }

    // Save
    const save = page.locator('button:has-text("Save"), button:has-text("Create"), button[type="submit"]').first();
    if (await save.count()) {
      await save.click();
      await page.waitForLoadState('load');
    }

    // Assert no server error
    const bodyText = (await page.textContent('body')) || '';
    expect(bodyText.includes('Server Error')).toBeFalsy();
  }
}

test.describe('Campus Manager - deep functional smoke', () => {
  test('iterate CM nav and verify lists/forms', async ({ page, baseURL }) => {
    // Resolve a tenant
    const listRes = await page.request.get(`${baseURL}/_dev/tenant/list`);
    const tenants = await listRes.json();
    const TENANT = (tenants[0]?.id || 'unknown') as string;

    // SSO into campus manager panel
    await devSso(page, baseURL!, 'campus-manager', TENANT);

    // Dashboard visible
    await page.goto(`${baseURL}/campus-manager/${TENANT}`);
    const mainVisible = await page.locator('main, #app, body').first().isVisible().catch(() => false);
    expect(mainVisible).toBeTruthy();

    // Collect nav links and visit first 8 meaningful ones
    const hrefs = await getNavLinks(page);
    const targets = hrefs.slice(0, 8);

    for (const href of targets) {
      const url = href.replace('TENANT_ID', TENANT);
      const r = await page.goto(`${baseURL}${url}`);
      expect(r?.status() ?? 0).toBeLessThan(500);

      const hasList = await expectListVisible(page);
      // Either a list/table or a form should be present
      const formVis = await page.locator('form').first().isVisible().catch(() => false);
      expect(hasList || formVis).toBeTruthy();

      // Try a minimal create if a create button exists on this page
      await tryCreateSimple(page, { title: `CM E2E ${Date.now()}` });
    }
  });
});
