# Staff App UI/UX Test Status Report

**Generated:** 2025-11-06  
**Test Framework:** Maestro E2E Testing  
**Status:** ⚠️ Setup Complete - Ready for Testing

---

## 📊 Executive Summary

| Metric | Status |
|--------|--------|
| Test Framework | ✅ Maestro Installed (v2.0.6) |
| Device Connected | ✅ Android Device (RZCY405VAPD) |
| Staff App Installed | ✅ com.mapmars.hmsstaff |
| Test Scripts Created | ✅ Comprehensive test suite |
| Report Generator | ✅ Automated report script |
| **Current Status** | ⚠️ **Ready for Manual Execution** |

---

## 🎯 Test Setup Complete

### ✅ What's Been Created

1. **Comprehensive Test Suite** (`maestro/e2e-staff-all-roles-with-screenshots.yaml`)
   - Tests all 8 staff roles
   - Captures screenshots of every screen
   - Tests navigation flows
   - Detects errors and issues

2. **Automated Test Runner** (`run-staff-ui-test.sh`)
   - Checks prerequisites (Maestro, device, app)
   - Runs comprehensive tests
   - Generates status report
   - Captures screenshots

3. **Report Generator** (`scripts/generate-ui-test-report.js`)
   - Analyzes test results
   - Generates detailed status report
   - Identifies missing screenshots
   - Calculates coverage metrics

---

## 👥 Roles to Test

### 1. Campus Manager (8888888888)
**Screens to Test:**
- ✅ Dashboard
- ✅ Student Management
- ✅ Gate Pass Approvals
- ✅ Reports
- ✅ Notice Management
- ✅ Room Allocation
- ✅ Profile

### 2. Rector (9999999999)
**Screens to Test:**
- ✅ Dashboard
- ✅ Student Insights
- ✅ Gate Pass Approvals
- ✅ Profile

### 3. Warden (5555555555)
**Screens to Test:**
- ✅ Dashboard
- ✅ Attendance
- ✅ Checklist
- ✅ Requests
- ✅ Students

### 4. Guard (4444444444)
**Screens to Test:**
- ✅ Dashboard
- ✅ Scan QR
- ✅ Gate Pass

### 5. HK Supervisor (7777777777)
**Screens to Test:**
- ✅ Dashboard
- ✅ Requests
- ✅ Checklists

### 6. RM Supervisor (6666666666)
**Screens to Test:**
- ✅ Dashboard
- ✅ Requests
- ✅ Checklist

### 7. Laundry Manager (3333333333)
**Screens to Test:**
- ✅ Dashboard
- ✅ Scan QR
- ✅ Gate Pass

### 8. Sports Manager (2222222222)
**Screens to Test:**
- ✅ Dashboard
- ✅ Blockouts
- ✅ Facility Monitoring
- ✅ Checklist

**Total Screens to Test: 32**

---

## 🚀 How to Run Tests

### Option 1: Automated Test Runner (Recommended)

```bash
cd mobile
./run-staff-ui-test.sh
```

This will:
1. Check prerequisites
2. Run all tests
3. Capture screenshots
4. Generate status report

### Option 2: Manual Maestro Execution

```bash
cd mobile
maestro test maestro/e2e-staff-all-roles-with-screenshots.yaml
```

### Option 3: Run Individual Role Tests

```bash
# Test specific role
maestro test maestro/staff-campus-manager-test.yaml
maestro test maestro/staff-rector-test.yaml
# ... etc
```

---

## ⚠️ Current Issues

### Issue 1: App Launch Failure
**Error:** `Unable to launch app com.mapmars.hmsstaff: null`

**Possible Causes:**
1. App needs to be rebuilt
2. App ID mismatch
3. App not properly installed

**Solutions:**
1. Rebuild app: `npm run android:staff`
2. Reinstall app: `adb install -r android/app/build/outputs/apk/staff/debug/app-staff-debug.apk`
3. Start app manually before running tests

### Issue 2: Login Screen Detection
**Error:** `Assertion is false: "Phone Number" is visible`

**Possible Causes:**
1. App already logged in
2. Text label different
3. Screen not loaded yet

**Solutions:**
1. Clear app data: `adb shell pm clear com.mapmars.hmsstaff`
2. Update test to handle already-logged-in state
3. Add more flexible text matching

---

## 📋 Pre-Test Checklist

Before running tests, ensure:

- [ ] Maestro is installed (`maestro --version`)
- [ ] Android device is connected (`adb devices`)
- [ ] Staff app is installed (`adb shell pm list packages | grep mapmars`)
- [ ] App data is cleared (for fresh login)
- [ ] Device has sufficient storage for screenshots
- [ ] Device screen is unlocked
- [ ] USB debugging is enabled

---

## 🔧 Troubleshooting

### If tests fail to launch app:

1. **Rebuild and reinstall app:**
   ```bash
   cd mobile
   npm run android:staff
   ```

2. **Clear app data:**
   ```bash
   adb shell pm clear com.mapmars.hmsstaff
   ```

3. **Start app manually first:**
   ```bash
   adb shell monkey -p com.mapmars.hmsstaff -c android.intent.category.LAUNCHER 1
   ```

4. **Check app ID in test file:**
   - Verify `appId: com.mapmars.hmsstaff` in test YAML
   - Check actual package name: `adb shell pm list packages | grep mapmars`

### If login fails:

1. **Verify test phone numbers:**
   - Check `LoginScreen.tsx` for test numbers
   - Ensure OTP is `123456`

2. **Check if app is already logged in:**
   - Clear app data
   - Restart app

3. **Update test with more flexible matching:**
   - Use regex patterns: `".*Phone.*|.*Enter.*"`
   - Add `optional: true` for assertions

---

## 📊 Expected Results

After successful test execution:

- **Screenshots:** 32+ screenshots in `test-results/screenshots/`
- **Coverage:** 80%+ for all roles
- **Report:** Detailed status report in `test-results/reports/ui-test-status-report.md`
- **Test Log:** Execution log in `test-results/reports/test-execution.log`

---

## 📸 Screenshot Locations

All screenshots will be saved to:
```
mobile/test-results/screenshots/
```

Naming convention:
- `{role}-{number}-{screen-name}.png`
- Example: `campus-manager-01-login.png`

---

## 📈 Coverage Metrics

The report will include:

- **Role-by-role coverage:** Percentage of screens tested per role
- **Overall coverage:** Total screenshots / Total expected screens
- **Missing screenshots:** List of screens not captured
- **Error analysis:** All errors and warnings found
- **Recommendations:** Next steps for improvement

---

## 🎯 Next Steps

1. **Fix App Launch Issue:**
   - Rebuild app: `npm run android:staff`
   - Verify app ID matches test configuration
   - Test manual app launch

2. **Update Test Script:**
   - Add more flexible text matching
   - Handle already-logged-in state
   - Add retry logic for flaky tests

3. **Run Tests:**
   - Execute test suite
   - Review screenshots
   - Analyze report

4. **Iterate:**
   - Fix any issues found
   - Re-run tests
   - Update report

---

## 📚 Files Created

1. **Test Script:** `maestro/e2e-staff-all-roles-with-screenshots.yaml`
2. **Test Runner:** `run-staff-ui-test.sh`
3. **Report Generator:** `scripts/generate-ui-test-report.js`
4. **Status Report:** `test-results/reports/ui-test-status-report.md`

---

## ✅ Summary

**Status:** ⚠️ **Setup Complete - Ready for Testing**

All test infrastructure is in place:
- ✅ Maestro installed and configured
- ✅ Device connected
- ✅ App installed
- ✅ Comprehensive test suite created
- ✅ Automated report generator ready

**Action Required:**
1. Fix app launch issue (rebuild/reinstall app)
2. Run test suite
3. Review generated report

---

**Report Generated:** 2025-11-06  
**Test Script:** `maestro/e2e-staff-all-roles-with-screenshots.yaml`  
**Test Runner:** `./run-staff-ui-test.sh`

