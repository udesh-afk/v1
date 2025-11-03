# Comprehensive Staff App Testing Guide

## Quick Start - Test Everything

```bash
cd mobile
./run-all-staff-tests-debug.sh
```

This will test:
- ✅ All 8 staff roles
- ✅ All new features
- ✅ With screenshots and logs for debugging

## What Gets Tested

### All Staff Roles (8 roles)
1. **Campus Manager** - Dashboard, navigation, all screens
2. **Rector** - Gate pass approvals, bulk approval, insights
3. **Warden** - Attendance, checklists, student management
4. **Guard** - Visitor management, gate entry/exit, incidents
5. **HK Supervisor** - Checklists, tickets, maintenance
6. **RM Supervisor** - Checklists, tickets, room management
7. **Laundry Manager** - Request management, status updates
8. **Sports Manager** - Checklists, blockouts, monitoring

### All New Features
1. **Rector PII Reveal** - OTP-protected student PII access
2. **Laundry Manager Requests** - Request list, filtering, status updates
3. **Sports Blockouts** - Facility blockout creation/management
4. **Sports Monitoring** - Occupancy, waitlists, no-show alerts

## Test Output

All results are saved in: `mobile/test-results/staff-app-comprehensive-YYYYMMDD_HHMMSS/`

### What's Generated:
- **Screenshots**: Before/after each test
- **Device Logs**: Complete logcat for each test
- **JSON Reports**: Test results in JSON format
- **Markdown Summary**: Human-readable test summary

### File Structure:
```
test-results/staff-app-comprehensive-YYYYMMDD_HHMMSS/
├── screenshots/
│   ├── before-1-Campus-Manager-*.png
│   ├── after-1-Campus-Manager-PASSED-*.png
│   └── ...
├── logs/
│   ├── 1-Campus-Manager.log
│   ├── 1-Campus-Manager-E2E-All-Screens-output.txt
│   └── ...
├── json/
│   └── (JUnit XML reports)
├── test-results.json
└── test-summary.md
```

## How to Run

### Option 1: Full Comprehensive Test (Recommended)
```bash
cd mobile
./run-all-staff-tests-debug.sh
```

**Time**: ~15-30 minutes (all 12 tests)
**Best for**: Complete verification before production

### Option 2: Test Individual Role
```bash
cd mobile
./run-single-test.sh maestro/e2e-rector-comprehensive.yaml
```

**Time**: ~2-3 minutes per test
**Best for**: Testing specific role after changes

### Option 3: Test Only New Features
```bash
cd mobile
./run-new-feature-tests-debug.sh
```

**Time**: ~8-12 minutes (4 new feature tests)
**Best for**: Quick verification of new features

### Option 4: Quick Test (No Debug)
```bash
cd mobile
./run-all-e2e-tests.sh
```

**Time**: ~10-20 minutes
**Best for**: Faster runs without screenshots/logs

## Monitoring Tests

### Watch Device Screen

**Terminal 1** - Start screen watcher:
```bash
cd mobile
./watch-device.sh
```

**Terminal 2** - Run tests:
```bash
cd mobile
./run-all-staff-tests-debug.sh
```

### Check Progress

During test execution, you can:
1. Watch your device screen
2. See terminal output for each test
3. Check logs in real-time:
   ```bash
   tail -f mobile/test-results/staff-app-comprehensive-*/logs/*.log
   ```

## Interpreting Results

### All Tests Pass ✅
- Staff app is production ready
- All features working as expected
- Review screenshots to verify UI states

### Some Tests Fail ❌
1. **Check screenshots** to see actual UI state
2. **Review logs** for errors:
   ```bash
   cat mobile/test-results/staff-app-comprehensive-*/logs/*failed*.log
   ```
3. **Check test summary**:
   ```bash
   cat mobile/test-results/staff-app-comprehensive-*/test-summary.md
   ```
4. **Fix issues** and re-run

## Common Issues & Solutions

### Issue: Test fails at login
**Solution**: 
- Check test user credentials are correct
- Ensure OTP is working (test OTP: 123456)
- Verify app is installed correctly

### Issue: Element not found
**Solution**:
1. Check screenshot to see actual UI
2. Check if text/IDs changed in app
3. Update test file with correct selectors
4. Add `optional: true` if element may not exist

### Issue: Test timing out
**Solution**:
1. Add more `waitForAnimationToEnd` commands
2. Increase wait times
3. Check if device is responsive
4. Check if app is frozen/crashed

### Issue: Screenshots show wrong screen
**Solution**:
1. Ensure app is on correct screen before test
2. Add navigation steps at beginning
3. Verify login completed successfully
4. Check if previous test left app in wrong state

## Test Users

All tests use these phone numbers:
- Campus Manager: `8888888888`
- Rector: `8888888890`
- Warden: `8888888891`
- Guard: `8888888892`
- HK Supervisor: `8888888893`
- RM Supervisor: `8888888894`
- Laundry Manager: `8888888896`
- Sports Manager: `8888888897`

OTP for all: `123456`

## Review Process

After tests complete:

1. **Review Summary**:
   ```bash
   cat mobile/test-results/staff-app-comprehensive-*/test-summary.md
   ```

2. **Check Screenshots**:
   ```bash
   open mobile/test-results/staff-app-comprehensive-*/screenshots/
   ```

3. **Review Logs** (if failures):
   ```bash
   ls -la mobile/test-results/staff-app-comprehensive-*/logs/*FAILED*
   ```

4. **Fix Issues** and re-run specific tests

## Production Readiness Checklist

- [ ] All 8 role tests pass
- [ ] All 4 new feature tests pass
- [ ] Screenshots show correct UI states
- [ ] No errors in device logs
- [ ] All navigation works correctly
- [ ] All data loads properly
- [ ] All workflows function as expected

## Next Steps After Testing

1. **Fix any failing tests**
2. **Review screenshots** to verify UI
3. **Update test files** if UI changed
4. **Re-run tests** until all pass
5. **Document any known issues**
6. **Proceed with production deployment**

---

**Note**: Full test suite takes 15-30 minutes. Be patient and let it complete.

