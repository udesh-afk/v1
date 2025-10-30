import { test, expect } from '@playwright/test';
import { impersonateTenant } from './helpers/impersonate';

// Auto-select first tenant from dev list

const COLLEGE_PAGES = [
  `/college-mgmt/login`,
  `/college-mgmt/TENANT_ID`,
];

test.describe('College Management - pages load', () => {
  test('tenant-domain college pages respond (collect-only)', async ({ page, baseURL }) => {
    const listRes = await page.request.get(`${baseURL}/_dev/tenant/list`);
    const list = await listRes.json();
    const TENANT = (list[0]?.id || 'unknown') as string;
    await page.goto(`${baseURL}/_dev/sso/college-mgmt/${TENANT}`);
    for (const path of COLLEGE_PAGES) {
      const r = await page.goto(`${baseURL}${path.replace('TENANT_ID', TENANT)}`);
      const status = r?.status() ?? 0;
      let body = '';
      try { body = (await page.textContent('body')) || ''; } catch (_) {}
      if (status >= 500) {
        const txt = await (r?.text() ?? Promise.resolve(body));
        console.log(`[college:500] ${path} body:\n${(txt || '').slice(0, 800)}`);
        try {
          const logs = await page.request.get(`${baseURL}/_dev/logs/tail?lines=200`);
          console.log(`[college:logs]\n${(await logs.text()).slice(-2000)}`);
        } catch {}
      }
      console.log(`[college] ${path} -> ${status} ${body.includes('Server Error') ? '[server-error]' : ''}`);
      await page.screenshot({ path: `test-results/college-all${path.replaceAll('/', '_')}.png`, fullPage: false });
    }
  });
});


