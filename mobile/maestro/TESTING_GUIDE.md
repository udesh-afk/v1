# Automated Testing Guide for New Features

## Prerequisites

1. **Device Connected**: Your Android device should be connected via USB with USB debugging enabled
2. **Maestro Installed**: Make sure Maestro CLI is installed (`maestro --version`)
3. **App Installed**: The staff app should be installed on your device (`com.mapmars.hmsstaff`)
4. **Maestro Studio** (Optional but recommended): Run `maestro studio` in a separate terminal for better debugging

## Test Files Created

### 1. `e2e-new-features-validation.yaml`
   - **Purpose**: Quick validation test for all new features
   - **Tests**: Campus Manager and Sports Manager new screens
   - **Duration**: ~2-3 minutes

### 2. `e2e-campus-manager-new-features.yaml`
   - **Purpose**: Comprehensive test for Campus Manager features
   - **Tests**: 
     - Student Management (search, navigation)
     - Notice Management (filters, navigation)
     - Reports (report types, navigation)
     - Room Allocation (filters, navigation)
   - **Duration**: ~3-5 minutes

### 3. `e2e-sports-manager-new-features.yaml`
   - **Purpose**: Comprehensive test for Sports Manager features
   - **Tests**:
     - Blockouts (facility selection, create modal)
     - Facility Monitoring (tabs, occupancy)
     - Checklist (tasks, submission)
   - **Duration**: ~3-5 minutes

### 4. `e2e-all-features-comprehensive.yaml`
   - **Purpose**: Full end-to-end test for all roles
   - **Tests**: All roles (Campus Manager, Sports Manager, Laundry Manager, Rector, Warden, Guard)
   - **Duration**: ~10-15 minutes

## Running Tests

### Option 1: Run Individual Tests

```bash
cd mobile
maestro test maestro/e2e-new-features-validation.yaml
```

### Option 2: Run All Tests

```bash
cd mobile/maestro
chmod +x run-all-new-features-tests.sh
./run-all-new-features-tests.sh
```

### Option 3: Run with Maestro Studio (Recommended)

1. Open Maestro Studio in one terminal:
   ```bash
   maestro studio
   ```

2. Run tests in another terminal:
   ```bash
   cd mobile
   maestro test maestro/e2e-new-features-validation.yaml
   ```

## Test Credentials

All tests use the following test phone numbers with OTP `123456`:

- **Campus Manager**: `8888888888`
- **Sports Manager**: `7777777777`
- **Laundry Manager**: `6666666666`
- **Rector**: `9999999999`
- **Warden**: `5555555555`
- **Guard**: `4444444444`

## What Each Test Validates

### Campus Manager Tests
✅ Dashboard loads correctly  
✅ All action cards are visible  
✅ Student Management screen opens and displays data/empty state  
✅ Notice Management screen opens with filters  
✅ Reports screen opens with report type cards  
✅ Room Allocation screen opens with filters  
✅ Navigation works correctly  
✅ Error handling displays properly  
✅ Pull-to-refresh works  

### Sports Manager Tests
✅ Dashboard loads correctly  
✅ Blockouts screen opens and displays facilities  
✅ Facility Monitoring screen opens with tabs  
✅ Checklist screen opens and displays tasks  
✅ Navigation works correctly  
✅ Error handling displays properly  

## Troubleshooting

### Issue: "DEADLINE_EXCEEDED" or Connection Timeout

**Solution 1**: Make sure Maestro Studio is running
```bash
maestro studio
```

**Solution 2**: Restart ADB connection
```bash
adb kill-server
adb start-server
adb devices
```

**Solution 3**: Check if app is installed
```bash
adb shell pm list packages | grep mapmars
```

### Issue: "Activity does not exist"

**Solution**: The app might need to be rebuilt. Make sure you've built and installed the latest version:
```bash
cd mobile
# For Android
npx react-native run-android
```

### Issue: Tests fail on specific screens

**Solution**: Check the debug output in `~/.maestro/tests/` for screenshots and logs. The test files use `optional: true` for most assertions to handle cases where data might not be available.

## Expected Results

All tests should:
- ✅ Launch the app successfully
- ✅ Login with test credentials
- ✅ Navigate to all new screens
- ✅ Display proper error states if APIs are unavailable
- ✅ Show empty states when no data is available
- ✅ Allow navigation back to dashboard
- ✅ Logout successfully

## Manual Testing Checklist

If automated tests have issues, you can manually verify:

### Campus Manager
- [ ] Login as Campus Manager (8888888888 / 123456)
- [ ] Verify dashboard shows all action cards
- [ ] Navigate to Student Management - verify search works
- [ ] Navigate to Notice Management - verify filters work
- [ ] Navigate to Reports - verify report types are visible
- [ ] Navigate to Room Allocation - verify filters work
- [ ] Test pull-to-refresh on dashboard
- [ ] Test error handling (turn off network, verify error states)

### Sports Manager
- [ ] Login as Sports Manager (7777777777 / 123456)
- [ ] Verify dashboard shows action cards
- [ ] Navigate to Blockouts - verify facility selection
- [ ] Navigate to Facility Monitoring - verify tabs work
- [ ] Navigate to Checklist - verify tasks display
- [ ] Test error handling

## Next Steps

After tests pass:
1. Review any failed assertions
2. Check screenshots in `~/.maestro/tests/` for visual verification
3. Test on different devices/screen sizes
4. Test with actual backend data (not just empty states)

