import { test, expect } from '@playwright/test';
import { impersonateTenant } from './helpers/impersonate';

// Auto-select first tenant from dev list

const RECTOR_PAGES = [
  `/rector/login`,
  `/rector/TENANT_ID`,
];

const RECTOR_APIS = [
  `/api/v1/rector/dashboard`,
  `/api/v1/rector/approvals`,
  `/api/v1/rector/incidents`,
  `/api/v1/rector/hostels/health`,
  `/api/v1/rector/analytics`,
];

test.describe('Rector - pages and APIs load', () => {
  test('rector pages on tenant domain (collect-only)', async ({ page, baseURL }) => {
    const listRes = await page.request.get(`${baseURL}/_dev/tenant/list`);
    const list = await listRes.json();
    const TENANT = (list[0]?.id || 'unknown') as string;
    await page.goto(`${baseURL}/_dev/sso/rector/${TENANT}`);
    for (const path of RECTOR_PAGES) {
      const r = await page.goto(`${baseURL}${path.replace('TENANT_ID', TENANT)}`);
      const status = r?.status() ?? 0;
      let body = '';
      try { body = (await page.textContent('body')) || ''; } catch (_) {}
      if (status >= 500) {
        const txt = await (r?.text() ?? Promise.resolve(body));
        console.log(`[rector:500] ${path} body:\n${(txt || '').slice(0, 800)}`);
        try {
          const logs = await page.request.get(`${baseURL}/_dev/logs/tail?lines=200`);
          console.log(`[rector:logs]\n${(await logs.text()).slice(-2000)}`);
        } catch {}
      }
      console.log(`[rector] ${path} -> ${status} ${body.includes('Server Error') ? '[server-error]' : ''}`);
      await page.screenshot({ path: `test-results/rector-all${path.replaceAll('/', '_')}.png`, fullPage: false });
    }
  });

  test('rector APIs', async ({ page, baseURL }) => {
    for (const path of RECTOR_APIS) {
      const r = await page.goto(`${baseURL}${path}`);
      const status = r?.status() ?? 0;
      console.log(`[rector-api] ${path} -> ${status}`);
    }
  });
});


