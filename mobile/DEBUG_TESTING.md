# Debug Testing Guide (Alternative to Maestro Studio)

Since Maestro Studio is not working, use these CLI-based alternatives for visual debugging and testing.

## Quick Start

### Option 1: Run Single Test (Recommended for First Time)

```bash
cd mobile
./run-single-test.sh maestro/e2e-rector-pii-reveal.yaml
```

This will:
- Take screenshots before/after test
- Save device logs
- Show detailed Maestro output
- Create timestamped output directory

### Option 2: Run All New Feature Tests with Debugging

```bash
cd mobile
./run-new-feature-tests-debug.sh
```

This will:
- Run all 4 new feature tests
- Take screenshots at each step
- Save logs for each test
- Ask if you want interactive mode (pauses between tests)

### Option 3: Watch Device Screen While Testing

**Terminal 1** - Start screen watcher:
```bash
cd mobile
./watch-device.sh
```

**Terminal 2** - Run test:
```bash
cd mobile
maestro test maestro/e2e-rector-pii-reveal.yaml
```

## Available Test Files

1. **Rector PII Reveal**
   ```bash
   ./run-single-test.sh maestro/e2e-rector-pii-reveal.yaml
   ```

2. **Laundry Manager Requests**
   ```bash
   ./run-single-test.sh maestro/e2e-laundry-manager-requests.yaml
   ```

3. **Sports Blockouts**
   ```bash
   ./run-single-test.sh maestro/e2e-sports-blockouts.yaml
   ```

4. **Sports Monitoring**
   ```bash
   ./run-single-test.sh maestro/e2e-sports-monitoring.yaml
   ```

## Manual Testing Steps

If you want to test manually without automation:

### 1. Rector PII Reveal

1. Open app → Login as Rector (8888888890)
2. Navigate to Dashboard
3. Scroll to "Insights" or "Student Insights"
4. Tap on Insights
5. Find a student card
6. Tap "Phone Number" reveal button
7. Enter OTP: 123456
8. Verify PII is revealed
9. Check auto-hide after 5 seconds
10. Test Guardian and Medical Notes similarly

### 2. Laundry Manager Requests

1. Open app → Login as Laundry Manager (8888888896)
2. Navigate to Dashboard
3. Tap "Laundry" → "Requests"
4. Test filters: All, Pending, Collected, Ready
5. Test search: Enter "STU" and verify results
6. Tap on a request card
7. Verify request detail screen
8. Test status update: Tap "Collect" or "Mark Ready"
9. Add notes if prompted
10. Verify status update success

### 3. Sports Blockouts

1. Open app → Login as Sports Manager (8888888897)
2. Navigate to Dashboard
3. Tap "Blockouts"
4. Select a facility from the chips
5. Verify blockout list (may be empty)
6. Tap "+" or "Add" button
7. Fill in:
   - Select facility
   - Start date/time
   - End date/time
   - Reason: "Maintenance - Test"
8. Tap "Create"
9. Verify blockout appears in list
10. Tap "Delete" on the blockout
11. Confirm deletion
12. Verify blockout removed

### 4. Sports Monitoring

1. Open app → Login as Sports Manager (8888888897)
2. Navigate to Dashboard
3. Tap "Monitoring"
4. **Facilities Tab:**
   - Select a facility
   - Verify occupancy percentage
   - Check current bookings
   - Check upcoming bookings
5. **Events Tab:**
   - Tap "Events" tab
   - Verify event waitlists
   - Check waitlist positions
6. **Alerts Tab:**
   - Tap "Alerts" tab
   - Select facility
   - Check for no-show alerts
7. Test refresh: Pull down to refresh
8. Test facility switching

## Debugging Tips

### 1. Check Screenshots
After running tests, check screenshots:
```bash
open mobile/test-results/debug-*/screenshots/
```

### 2. Check Device Logs
```bash
tail -f mobile/test-results/debug-*/logs/*.log
```

### 3. Run with Verbose Output
```bash
maestro test maestro/e2e-rector-pii-reveal.yaml --debug
```

### 4. Run Step by Step
Edit test file and add `- waitForAnimationToEnd` between steps, then run test to see each step execute.

### 5. Check Maestro Logs
Maestro saves logs in:
```bash
ls -la ~/.maestro/logs/
```

## Common Issues

### Issue: Test fails at login
**Solution:** Check if test user credentials are correct:
- Rector: 8888888890
- Laundry Manager: 8888888896
- Sports Manager: 8888888897
- OTP: 123456

### Issue: Element not found
**Solution:** 
1. Check screenshots to see actual UI
2. Update test file with correct text/ID
3. Add `optional: true` if element may not exist

### Issue: Test timing out
**Solution:**
1. Add more `waitForAnimationToEnd` commands
2. Increase wait times
3. Check if device is responsive

### Issue: Screenshots show wrong screen
**Solution:**
1. Ensure app is on correct screen before test starts
2. Add navigation steps at beginning of test
3. Check if login completed successfully

## Quick Test Commands

```bash
# Test all new features quickly
cd mobile && ./run-new-feature-tests.sh

# Test with debugging (screenshots + logs)
cd mobile && ./run-new-feature-tests-debug.sh

# Test single feature with full debug
cd mobile && ./run-single-test.sh maestro/e2e-rector-pii-reveal.yaml

# Watch device while testing (separate terminal)
cd mobile && ./watch-device.sh
# Then in another terminal:
cd mobile && maestro test maestro/e2e-rector-pii-reveal.yaml
```

## Output Locations

All test results are saved in:
- `mobile/test-results/debug-*/` - Debug test runs
- `mobile/test-results/single-*/` - Single test runs
- `mobile/test-results/e2e-*/` - Full E2E test runs

Each directory contains:
- `screenshots/` - Device screenshots
- `logs/` - Device and test logs
- `junit.xml` - Test results in JUnit format

