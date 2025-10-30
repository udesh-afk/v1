import { test, expect } from '@playwright/test';
import { impersonateTenant } from './helpers/impersonate';

// Auto-select first tenant from dev list

const CAMPUS_PATHS = [
  `/campus-manager/login`,
  // Dashboard
  `/campus-manager/TENANT_ID`,
  // Resources & pages (from route:list)
  `/campus-manager/TENANT_ID/attendance-sessions`,
  `/campus-manager/TENANT_ID/campuses`,
  `/campus-manager/TENANT_ID/checklist-instances`,
  `/campus-manager/TENANT_ID/checklist-templates`,
  `/campus-manager/TENANT_ID/export-data`,
  `/campus-manager/TENANT_ID/gate-entries`,
  `/campus-manager/TENANT_ID/guest-visits`,
  `/campus-manager/TENANT_ID/hostels`,
  `/campus-manager/TENANT_ID/import-jobs`,
  `/campus-manager/TENANT_ID/incidents`,
  `/campus-manager/TENANT_ID/laundry-requests`,
  `/campus-manager/TENANT_ID/notices`,
  `/campus-manager/TENANT_ID/out-passes`,
  `/campus-manager/TENANT_ID/rooms`,
  `/campus-manager/TENANT_ID/sports-events`,
  `/campus-manager/TENANT_ID/sports-facilities`,
  `/campus-manager/TENANT_ID/students`,
  `/campus-manager/TENANT_ID/tickets`,
];

test.describe('Campus Manager - all pages load (tenant scoped)', () => {
  test('tenant-domain pages respond (collect-only)', async ({ page, baseURL }) => {
    const listRes = await page.request.get(`${baseURL}/_dev/tenant/list`);
    const list = await listRes.json();
    const TENANT = (list[0]?.id || 'unknown') as string;
    await page.goto(`${baseURL}/_dev/sso/campus-manager/${TENANT}`);
    for (const path of CAMPUS_PATHS) {
      const url = `${baseURL}${path.replace('TENANT_ID', TENANT)}`;
      const r = await page.goto(url);
      const status = r?.status() ?? 0;
      let body = '';
      try { body = (await page.textContent('body')) || ''; } catch (_) {}
      if (status >= 500) {
        const txt = await (r?.text() ?? Promise.resolve(body));
        console.log(`[campus:500] ${path} body:\n${(txt || '').slice(0, 800)}`);
        try {
          const logs = await page.request.get(`${baseURL}/_dev/logs/tail?lines=200`);
          console.log(`[campus:logs]\n${(await logs.text()).slice(-2000)}`);
        } catch {}
      }
      console.log(`[campus] ${path} -> ${status} ${body.includes('Server Error') ? '[server-error]' : ''}`);
      await page.screenshot({ path: `test-results/campus-all${path.replaceAll('/', '_')}.png`, fullPage: false });
    }
  });
});


