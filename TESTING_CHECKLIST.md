# Testing Checklist - Four Issues Verification

## Pre-Testing Setup
- [ ] Ensure you can SSH to AWS instance
- [ ] Have admin credentials ready: `admin@mapservices.in` / `Admin@12345`
- [ ] Browser with access to AWS environment

---

## Issue #1: Rector "Page Expired" Error

### Manual Testing
- [ ] Open: https://stxaviers.mapservices.in/rector
- [ ] Expected: Login form appears
- [ ] Check: No "Page Expired" error message
- [ ] Check: No TokenMismatchException
- [ ] Take Screenshot: rector-page.png

### Test Variants
- [ ] Try other tenant rector URLs:
  - [ ] https://nitkota.mapservices.in/rector
  - [ ] https://christuniv.mapservices.in/rector
  - [ ] https://annauniv.mapservices.in/rector

### Automated Testing (Playwright)
```bash
npx playwright test test-all-issues.js -g "rector login"
```

### Result
- ✅ Expected: Login form loads, no page expired error
- ❌ If Issue: [Take screenshot and report]

---

## Issue #2: Campus Manager Access

### Manual Testing
- [ ] Open: https://stxaviers.mapservices.in/campus-manager
- [ ] Expected: Redirects to login OR shows campus manager dashboard
- [ ] Check: No 500 error
- [ ] Check: No Internal Server Error
- [ ] Take Screenshot: campus-manager.png

### Test Variants
- [ ] Try other tenant campus manager URLs:
  - [ ] https://nitkota.mapservices.in/campus-manager
  - [ ] https://christuniv.mapservices.in/campus-manager
  - [ ] https://annauniv.mapservices.in/campus-manager

### Automated Testing (Playwright)
```bash
npx playwright test test-all-issues.js -g "campus manager"
```

### Result
- ✅ Expected: Page loads without 500 error
- ❌ If Issue: [Take screenshot and report]

---

## Issue #3: Admin Panel 500 Errors

### Login to Admin Panel
1. [ ] Open: https://app.mapservices.in/admin
2. [ ] Enter: admin@mapservices.in
3. [ ] Password: Admin@12345
4. [ ] Click: Sign in

### Test Each Admin Page

#### A. Admin Dashboard
- [ ] URL: https://app.mapservices.in/admin
- [ ] Expected: Dashboard loads
- [ ] Check: No 500 error
- [ ] Check: No "Internal Server Error"
- [ ] Take Screenshot: admin-dashboard.png

#### B. Admin Campuses Page
- [ ] URL: https://app.mapservices.in/admin/campuses
- [ ] Expected: Campus list loads, shows 5 campuses
- [ ] Check: No 500 error
- [ ] Check: Data visible
- [ ] Take Screenshot: admin-campuses.png

#### C. Admin Hostels Page
- [ ] URL: https://app.mapservices.in/admin/hostels
- [ ] Expected: Hostel list loads
- [ ] Check: No 500 error
- [ ] Check: Shows 15+ hostels
- [ ] Take Screenshot: admin-hostels.png

#### D. Admin Students Page (MAIN FIX)
- [ ] URL: https://app.mapservices.in/admin/students
- [ ] Expected: Student list loads (Previously showed 500 error)
- [ ] Check: No 500 error ✅ THIS WAS FIXED
- [ ] Check: Shows 250+ students
- [ ] Check: Columns visible: Student ID, Roll No, Name, Email, Hostel, Program, Year
- [ ] Take Screenshot: admin-students.png

#### E. Admin Tenants Page
- [ ] URL: https://app.mapservices.in/admin/tenants
- [ ] Expected: Tenants list loads
- [ ] Check: No 500 error
- [ ] Check: Shows 5 tenants
- [ ] Take Screenshot: admin-tenants.png

#### F. Admin Staff Page
- [ ] URL: https://app.mapservices.in/admin/staff-users
- [ ] Expected: Staff list loads
- [ ] Check: No 500 error
- [ ] Take Screenshot: admin-staff.png

### Automated Testing (Playwright)
```bash
npx playwright test test-all-issues.js -g "Admin 500 Errors"
```

### Result
- ✅ Expected: All pages load without 500 errors
- ✅ Students page should now work (was previously failing)
- ❌ If Issue: [Take screenshot and report which page fails]

---

## Issue #4: Admin Dashboard Metrics

### Manual Testing
1. [ ] Login to: https://app.mapservices.in/admin
2. [ ] On dashboard, look for:
   - [ ] Stat cards / metric widgets
   - [ ] Numbers or counts (e.g., "250 Students", "5 Campuses")
   - [ ] Overview boxes
   - [ ] Activity feeds or charts

### What to Look For
- Metric cards typically show:
  ```
  ┌─────────────────┐
  │  Total Students │
  │      250        │
  └─────────────────┘
  ```

- Multiple stats might include:
  - [ ] Number of Tenants
  - [ ] Number of Campuses
  - [ ] Number of Hostels
  - [ ] Number of Students
  - [ ] Number of Staff

### Take Screenshot
- [ ] Screenshot: admin-dashboard-metrics.png
- [ ] Description: "Dashboard metrics visible" or "Dashboard metrics missing"

### Automated Testing (Playwright)
```bash
npx playwright test test-all-issues.js -g "metrics"
```

### Result
- ✅ Expected: Metrics/widgets visible on dashboard
- ⚠️  If Missing: Dashboard might need widget configuration
- 📝 Report: What metrics (if any) are showing?

---

## Automated Test Execution

### Run All Tests
```bash
# In your project directory
npx playwright test test-all-issues.js --reporter=html

# Then view results
npx playwright show-report
```

### Run Single Issue Tests
```bash
# Issue #1 - Rector
npx playwright test test-all-issues.js -g "Rector Panel Login"

# Issue #2 - Campus Manager
npx playwright test test-all-issues.js -g "Campus Manager"

# Issue #3 - Admin 500 Errors
npx playwright test test-all-issues.js -g "Admin 500 Errors"

# Issue #4 - Dashboard Metrics
npx playwright test test-all-issues.js -g "Dashboard Metrics"
```

### View HTML Report
```bash
npx playwright show-report test-results/playwright-report
```

---

## Testing Results Template

### For Each Issue - Fill This Out

**Issue #1: Rector Page Expired**
- Status: ☐ Pass ☐ Fail ☐ Partial
- Notes: ________________________
- Screenshots: ___________________

**Issue #2: Campus Manager**
- Status: ☐ Pass ☐ Fail ☐ Partial
- Notes: ________________________
- Screenshots: ___________________

**Issue #3: Admin 500 Errors**
- Sub-pages Tested:
  - Dashboard: ☐ Pass ☐ Fail
  - Campuses: ☐ Pass ☐ Fail
  - Hostels: ☐ Pass ☐ Fail
  - Students: ☐ Pass ☐ Fail (MAIN FIX)
  - Tenants: ☐ Pass ☐ Fail
  - Staff: ☐ Pass ☐ Fail
- Overall Status: ☐ Pass ☐ Fail ☐ Partial
- Notes: ________________________
- Screenshots: ___________________

**Issue #4: Dashboard Metrics**
- Status: ☐ Visible ☐ Missing ☐ Partial
- Metrics Shown: ________________________
- Notes: ________________________
- Screenshots: ___________________

---

## Troubleshooting Guide

### If Rector Still Shows "Page Expired"
1. [ ] Clear browser cookies for `.mapservices.in`
2. [ ] Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
3. [ ] Try incognito/private window
4. [ ] Check browser console for errors (F12)
5. [ ] SSH to AWS and check logs: `docker exec map-hms-app tail -f storage/logs/laravel.log`

### If Campus Manager Won't Load
1. [ ] Verify you're using tenant subdomain (not app.mapservices.in)
2. [ ] Check if redirected to login (expected)
3. [ ] Hard refresh page
4. [ ] Check browser console for errors
5. [ ] Verify tenancy is initialized (look for tenant in logs)

### If Admin Pages Still Show 500 Error
1. [ ] Check AWS logs: `docker exec map-hms-app tail -f storage/logs/laravel.log`
2. [ ] Look for specific error message
3. [ ] Try clearing browser cache completely
4. [ ] Verify deployment was successful
5. [ ] Check if caches were cleared on AWS

### If Admin Dashboard Metrics Not Showing
1. [ ] Check AdminPanelProvider configuration
2. [ ] Verify Dashboard.php page exists
3. [ ] Check if widgets are registered
4. [ ] Look for JavaScript errors in console (F12)
5. [ ] Try accessing individual resource pages instead

---

## Expected vs Actual Results

### What Should Work Now

| Feature | Before | After |
|---------|--------|-------|
| Rector Login | ❌ Page Expired | ✅ Login Form |
| Campus Manager | ❌ Not Working | ✅ Accessible |
| Admin Students | ❌ 500 Error | ✅ Loads Students |
| Admin Other Pages | ⚠️ Partial | ✅ All Working |
| Admin Metrics | ⚠️ Unknown | ? Need to Check |

---

## Completion Checklist

- [ ] All 4 issues tested manually
- [ ] Screenshots taken for each test
- [ ] Automated tests run successfully
- [ ] Test results reviewed
- [ ] HTML report generated
- [ ] Issues documented
- [ ] Team notified of results

---

## Sign-Off

- [ ] Testing completed by: _______________
- [ ] Date: _______________
- [ ] All issues verified: ☐ Yes ☐ No ☐ Partial
- [ ] Ready for production: ☐ Yes ☐ No
- [ ] Notes: _______________________________________________

---

**Document Version:** 1.0  
**Created:** October 28, 2025  
**Purpose:** Verification of four-issue fixes

