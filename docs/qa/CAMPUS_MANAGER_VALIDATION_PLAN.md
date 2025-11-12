# Campus Manager Validation Plan (Critical Path)

## Executive Summary
Campus Manager is the **operational heart** of MAP-HMS. This plan prioritizes **production UI validation** over test refactoring to ensure critical functionality works for end users.

---

## Phase 1: Production UI Smoke Test (30 minutes)
**Goal**: Verify core workflows work in production web interface

### Manual Checklist (Campus Manager Role)
```
Login: https://admin.mapservices.in/campus-manager
Credentials: cm@test.com / [OTP from phone]

□ Dashboard loads with widgets (occupancy, outpasses, attendance)
□ Students → List loads, search works, can view student detail
□ Rooms → List loads, can view room with beds
□ Out-Passes → List loads, can approve/reject a pending pass
□ Attendance → Today's session visible, can mark attendance
□ Notices → Can create a new notice
□ Gate Entries → List loads with recent entries
□ Tickets → List loads, can create a ticket
```

**Exit Criteria**: All 8 core resources load without 500 errors

---

## Phase 2: Playwright Automation (1 hour)
**Goal**: Automate the smoke test for regression protection

### Test Spec: `campus-manager-smoke.spec.ts`
```typescript
test.describe('Campus Manager Critical Path', () => {
  test.beforeEach(async ({ page }) => {
    // Login as Campus Manager
    await page.goto('https://admin.mapservices.in/campus-manager/login');
    await page.fill('[name="phone"]', '+919900000002');
    await page.click('button:has-text("Send OTP")');
    // ... OTP flow
  });

  test('Dashboard loads with data', async ({ page }) => {
    await expect(page.locator('h1:has-text("Dashboard")')).toBeVisible();
    await expect(page.locator('[data-widget="occupancy"]')).toBeVisible();
  });

  test('Students resource is accessible', async ({ page }) => {
    await page.click('a:has-text("Students")');
    await expect(page.locator('table')).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount.greaterThan(0);
  });

  test('Can approve an outpass', async ({ page }) => {
    await page.click('a:has-text("Out-Passes")');
    const firstPending = page.locator('tr:has-text("Pending")').first();
    await firstPending.click();
    await page.click('button:has-text("Approve")');
    await expect(page.locator('text=Approved')).toBeVisible();
  });

  // ... 5 more critical flows
});
```

**Exit Criteria**: 8 tests pass against production

---

## Phase 3: Fix Blocking Issues (As Discovered)
**Goal**: Address any 500 errors or broken workflows found in Phase 1/2

### Known Risks (from test failures)
1. **AttendanceSession schema mismatch**: 
   - Error: `column "scheduled_at" does not exist`
   - Fix: Update `AttendanceSessionResource` to use `session_date`/`session_time`
   
2. **Filament tenant routing**:
   - Error: `Missing parameter: tenant`
   - Fix: Ensure all resource routes include `{tenant}` parameter

3. **OutPass hostel_id null constraint**:
   - Error: `null value in column "hostel_id"`
   - Fix: Update `OutPassFactory` and form validation

### Fix Priority
```
P0 (Blocks core workflow): AttendanceSession schema, tenant routing
P1 (Degrades UX): OutPass validation, form field visibility
P2 (Nice to have): Test suite compatibility
```

---

## Phase 4: Document & Handoff (15 minutes)
**Goal**: Ensure team can maintain Campus Manager features

### Deliverables
1. **Production Credentials** → `docs/demo/ProductionCredentials.md` ✅
2. **Playwright Suite** → `api/tests/e2e/campus-manager-smoke.spec.ts` (new)
3. **Known Issues** → `docs/qa/CAMPUS_MANAGER_KNOWN_ISSUES.md` (new)
4. **Runbook** → Update `docs/qa/CampusManager_QA_Plan.md` with validation results

---

## Decision Matrix

| Approach | Time | Risk | Value |
|----------|------|------|-------|
| **Fix PHPUnit tests** | 6h | High (Filament v3 APIs unclear) | Low (tests don't match production) |
| **Manual UI validation** | 30m | Low | High (validates real UX) |
| **Playwright automation** | 1h | Medium | High (regression protection) |
| **Fix blocking bugs** | 2h | Low | Critical (unblocks users) |

**Recommended**: Manual → Playwright → Fix bugs (3.5h total)

---

## Success Metrics
- ✅ Campus Manager can complete 8 core workflows in production
- ✅ Playwright suite catches regressions in CI
- ✅ Zero P0 bugs blocking daily operations
- ⏸️ PHPUnit suite deferred to future sprint (not blocking launch)

---

## Next Steps (Immediate)
1. **You decide**: Proceed with manual validation now?
2. **I'll execute**: Run through checklist on production
3. **We'll document**: Create Playwright spec based on findings
4. **We'll fix**: Address any P0 blockers discovered

**Estimated completion**: 3-4 hours from approval

