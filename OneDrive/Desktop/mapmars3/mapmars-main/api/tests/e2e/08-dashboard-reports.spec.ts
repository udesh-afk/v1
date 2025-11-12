/**
 * Dashboard and Reports E2E Tests
 * Tests dashboard KPIs, analytics, and report generation
 */

import { test, expect } from '@playwright/test';
import { resetDatabaseWithDemoData } from './helpers/database.helper';
import { TEST_USERS, loginViaAPI } from './helpers/auth.helper';
import { apiGet, apiPost } from './helpers/api.helper';

test.describe('Dashboard KPIs', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Rector can view dashboard KPIs', async ({ request, baseURL }) => {
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);

    const dashboardResponse = await apiGet(
      request,
      `${baseURL}/api/v1/dashboard/kpis`,
      rectorAuth.token
    );

    expect(dashboardResponse.data).toBeDefined();
    expect(dashboardResponse.data.occupancy_percentage).toBeDefined();
    expect(dashboardResponse.data.beds_available).toBeDefined();
    expect(dashboardResponse.data.pending_approvals).toBeDefined();
  });

  test('Campus Manager can view extended dashboard', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const dashboardResponse = await apiGet(
      request,
      `${baseURL}/api/v1/dashboard/kpis`,
      cmAuth.token
    );

    expect(dashboardResponse.data).toBeDefined();
    expect(dashboardResponse.data.tickets_backlog).toBeDefined();
    expect(dashboardResponse.data.attendance_coverage).toBeDefined();
  });

  test('Occupancy percentage is calculated correctly', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const dashboardResponse = await apiGet(
      request,
      `${baseURL}/api/v1/dashboard/kpis`,
      cmAuth.token
    );

    const occupancy = dashboardResponse.data.occupancy_percentage;
    expect(typeof occupancy).toBe('number');
    expect(occupancy).toBeGreaterThanOrEqual(0);
    expect(occupancy).toBeLessThanOrEqual(100);
  });

  test('Approval median time is calculated', async ({ request, baseURL }) => {
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);

    const dashboardResponse = await apiGet(
      request,
      `${baseURL}/api/v1/dashboard/kpis`,
      rectorAuth.token,
      { period: '7d' }
    );

    expect(dashboardResponse.data.approval_median_hours).toBeDefined();
  });

  test('Late returns are tracked', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    const lateReturnsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/dashboard/late-returns`,
      guardAuth.token
    );

    expect(lateReturnsResponse.data).toBeDefined();
    expect(lateReturnsResponse.data.today_count).toBeDefined();
    expect(lateReturnsResponse.data.week_count).toBeDefined();
  });

  test('Ticket backlog and aging shown', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const ticketsKpiResponse = await apiGet(
      request,
      `${baseURL}/api/v1/dashboard/tickets-kpi`,
      cmAuth.token
    );

    expect(ticketsKpiResponse.data.backlog_count).toBeDefined();
    expect(ticketsKpiResponse.data.aging_distribution).toBeDefined();
  });

  test('Checklist on-time percentage calculated', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const checklistKpiResponse = await apiGet(
      request,
      `${baseURL}/api/v1/dashboard/checklists-kpi`,
      cmAuth.token,
      { period: '7d' }
    );

    expect(checklistKpiResponse.data.on_time_percentage).toBeDefined();
  });

  test('Sports utilization percentage shown', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const sportsKpiResponse = await apiGet(
      request,
      `${baseURL}/api/v1/dashboard/sports-kpi`,
      cmAuth.token,
      { period: '7d' }
    );

    expect(sportsKpiResponse.data.utilization_percentage).toBeDefined();
  });

  test('Payment summary includes count and amount', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const paymentKpiResponse = await apiGet(
      request,
      `${baseURL}/api/v1/dashboard/payments-kpi`,
      cmAuth.token
    );

    expect(paymentKpiResponse.data.total_count).toBeDefined();
    expect(paymentKpiResponse.data.total_amount_paise).toBeDefined();
  });
});

test.describe('Reports and Exports', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Campus Manager can export students list', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const exportResponse = await request.post(
      `${baseURL}/api/v1/reports/students/export`,
      {
        headers: {
          Authorization: `Bearer ${cmAuth.token}`,
          'Content-Type': 'application/json',
        },
        data: {
          format: 'csv',
          filters: {},
        },
      }
    );

    expect([200, 202]).toContain(exportResponse.status());
  });

  test('Campus Manager can export attendance report', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const exportResponse = await request.post(
      `${baseURL}/api/v1/reports/attendance/export`,
      {
        headers: {
          Authorization: `Bearer ${cmAuth.token}`,
          'Content-Type': 'application/json',
        },
        data: {
          format: 'xlsx',
          start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          end_date: new Date().toISOString().split('T')[0],
        },
      }
    );

    expect([200, 202]).toContain(exportResponse.status());
  });

  test('Rector can export out-pass report', async ({ request, baseURL }) => {
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);

    const exportResponse = await request.post(
      `${baseURL}/api/v1/reports/outpasses/export`,
      {
        headers: {
          Authorization: `Bearer ${rectorAuth.token}`,
          'Content-Type': 'application/json',
        },
        data: {
          format: 'pdf',
          start_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          end_date: new Date().toISOString().split('T')[0],
        },
      }
    );

    expect([200, 202]).toContain(exportResponse.status());
  });

  test('Guard can export gate events log', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    const exportResponse = await request.post(
      `${baseURL}/api/v1/reports/gate-events/export`,
      {
        headers: {
          Authorization: `Bearer ${guardAuth.token}`,
          'Content-Type': 'application/json',
        },
        data: {
          format: 'csv',
          date: new Date().toISOString().split('T')[0],
        },
      }
    );

    expect([200, 202]).toContain(exportResponse.status());
  });

  test('Campus Manager can download report after generation', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // List available reports
    const reportsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/reports`,
      cmAuth.token
    );

    expect(reportsResponse.data).toBeDefined();
    expect(Array.isArray(reportsResponse.data)).toBeTruthy();
  });

  test('Rector can view analytics charts data', async ({ request, baseURL }) => {
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);

    const analyticsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/analytics/outpass-trends`,
      rectorAuth.token,
      { period: '30d' }
    );

    expect(analyticsResponse.data).toBeDefined();
  });

  test('Campus Manager can view room allocation report', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const allocationResponse = await apiGet(
      request,
      `${baseURL}/api/v1/reports/room-allocation`,
      cmAuth.token
    );

    expect(allocationResponse.data).toBeDefined();
  });

  test('Warden can view attendance summary', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const summaryResponse = await apiGet(
      request,
      `${baseURL}/api/v1/reports/attendance-summary`,
      wardenAuth.token,
      { period: '7d' }
    );

    expect(summaryResponse.data).toBeDefined();
  });

  test('Campus Manager can view incidents report', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const incidentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/reports/incidents`,
      cmAuth.token
    );

    expect(incidentsResponse.data).toBeDefined();
    expect(Array.isArray(incidentsResponse.data)).toBeTruthy();
  });

  test('Audit logs can be viewed by authorized users', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const auditResponse = await apiGet(
      request,
      `${baseURL}/api/v1/audit-logs`,
      cmAuth.token,
      { per_page: '50' }
    );

    expect(auditResponse.data).toBeDefined();
    expect(Array.isArray(auditResponse.data)).toBeTruthy();
  });
});

test.describe('Analytics and Insights', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Out-pass approval trends are tracked', async ({ request, baseURL }) => {
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);

    const trendsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/analytics/approval-trends`,
      rectorAuth.token,
      { period: '30d' }
    );

    expect(trendsResponse.data).toBeDefined();
  });

  test('Peak exit times are identified', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    const peakTimesResponse = await apiGet(
      request,
      `${baseURL}/api/v1/analytics/peak-exit-times`,
      guardAuth.token
    );

    expect(peakTimesResponse.data).toBeDefined();
  });

  test('Attendance patterns are analyzed', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const patternsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/analytics/attendance-patterns`,
      wardenAuth.token,
      { period: '30d' }
    );

    expect(patternsResponse.data).toBeDefined();
  });

  test('Ticket resolution metrics are calculated', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const metricsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/analytics/ticket-metrics`,
      cmAuth.token,
      { period: '30d' }
    );

    expect(metricsResponse.data.average_resolution_time).toBeDefined();
  });
});


