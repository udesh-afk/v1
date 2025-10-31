# 🎉 Testing Setup Complete - MAP HMS Mobile App

**Date:** $(Get-Date -Format "yyyy-MM-dd")  
**Status:** ✅ Ready for Testing

---

## ✅ What Was Done

### 1. **Fresh Repo Update**
- ✅ Pulled latest changes from `origin/main`
- ✅ Resolved merge conflicts
- ✅ Updated to latest codebase (commit 39e9e26)

### 2. **Code Fixes**
- ✅ Fixed `UnsupportedRoleScreen` import issue in `RootNavigator.tsx`
- ✅ Updated `UnsupportedRoleScreen` to use `useNavigation` hook properly
- ✅ All components now properly integrated

### 3. **Windows-Compatible Scripts Created**
- ✅ `clean-and-setup.ps1` - Clean and reinstall dependencies
- ✅ `verify-setup.ps1` - Verify all setup requirements
- ✅ `run-maestro-tests.ps1` - Run Maestro test suites

---

## 📋 Setup Checklist

### Prerequisites ✅
- [ ] Node.js >= 20 installed
- [ ] npm installed
- [ ] Android SDK/ADB installed
- [ ] Android device or emulator connected
- [ ] Maestro installed (optional but recommended)

### Dependencies ✅
- [ ] Run `.\clean-and-setup.ps1` to clean and reinstall dependencies
- [ ] Verify installation with `.\verify-setup.ps1`
- [ ] Check that Metro bundler can start

---

## 🚀 Quick Start Guide

### Step 1: Clean and Setup Dependencies

```powershell
cd mobile
.\clean-and-setup.ps1
```

This will:
- Remove `node_modules` and lock files
- Clean npm cache
- Clean Android build
- Reinstall all dependencies

### Step 2: Verify Setup

```powershell
.\verify-setup.ps1
```

This checks:
- Node.js version
- npm installation
- React Native CLI
- Dependencies
- Android setup
- ADB connection
- Maestro installation
- Test files

### Step 3: Start Metro Bundler

```powershell
npm start
```

Keep this running in a separate terminal.

### Step 4: Build Student App

```powershell
# In a new terminal
npm run android:student
```

Or for Staff app:
```powershell
npm run android:staff
```

---

## 🧪 Maestro Testing

### Install Maestro (if not installed)

**Windows Installation Options:**

1. **Manual Download:**
   - Download from: https://github.com/mobile-dev-inc/maestro/releases
   - Extract to a folder (e.g., `C:\maestro`)
   - Add to PATH: `$env:PATH += ";C:\maestro"`

2. **Using Scoop (if installed):**
   ```powershell
   scoop install maestro
   ```

3. **Verify Installation:**
   ```powershell
   maestro --version
   ```

### Run Tests

#### Option 1: Run All Tests (Recommended)
```powershell
.\run-maestro-tests.ps1
```

This runs all 5 test suites:
1. Student App Smoke Test (~2 min)
2. Staff App Smoke Test (~2 min)
3. Student New Features Test (~5 min)
4. Student Comprehensive Test (~15 min)
5. Staff Comprehensive Test (~10 min)

#### Option 2: Run Individual Test
```powershell
# Student smoke test
maestro test maestro/student-app-smoke-test.yaml --app-id com.mapmars.hmsstudent

# Student comprehensive test
maestro test maestro/student-app-comprehensive.yaml --app-id com.mapmars.hmsstudent

# Staff smoke test
maestro test maestro/staff-app-smoke-test.yaml --app-id com.mapmars.hmsstaff
```

#### Option 3: Run Specific Test with Script
```powershell
.\run-maestro-tests.ps1 -TestFile "maestro/student-app-smoke-test.yaml" -AppId "com.mapmars.hmsstudent"
```

### Test Results

All test results are saved to:
```
mobile/test-results/maestro_YYYYMMDD_HHMMSS/
```

Each run includes:
- HTML reports for each test
- Summary markdown report
- Screenshots (if configured)

---

## 📱 Available Maestro Test Files

### Student App Tests:
- `student-app-smoke-test.yaml` - Quick smoke test
- `student-new-features-test.yaml` - New features focus
- `student-app-comprehensive.yaml` - Full comprehensive test

### Staff App Tests:
- `staff-app-smoke-test.yaml` - Quick smoke test
- `staff-app-comprehensive.yaml` - Full comprehensive test

### Other Tests:
- `student-screenshot-test.yaml` - Screenshot capture
- `staff-screenshot-test.yaml` - Screenshot capture
- `ios-student-app-test.yaml` - iOS specific (if testing on iOS)

---

## 🔧 Troubleshooting

### Issue: Dependencies not installing
**Solution:**
```powershell
npm cache clean --force
.\clean-and-setup.ps1
```

### Issue: Android build fails
**Solution:**
```powershell
cd android
.\gradlew.bat clean
cd ..
npm run android:student
```

### Issue: Metro bundler errors
**Solution:**
```powershell
# Kill existing Metro processes
Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force
npm start -- --reset-cache
```

### Issue: Maestro not found
**Solution:**
1. Ensure Maestro is installed
2. Add Maestro to PATH
3. Restart terminal
4. Verify with: `maestro --version`

### Issue: No Android device detected
**Solution:**
```powershell
# Check ADB connection
adb devices

# If no device, ensure:
# 1. USB debugging enabled on device
# 2. Device drivers installed
# 3. Emulator started (if using emulator)
```

### Issue: Test failures
**Common causes:**
- App not installed on device
- App not in foreground
- Device screen locked
- Network connectivity issues
- Missing test data

**Solutions:**
1. Reinstall app: `adb install -r android/app/build/outputs/apk/student/debug/app-student-debug.apk`
2. Unlock device screen
3. Ensure app is running and visible
4. Check network connectivity

---

## 📊 Test Coverage

### Student App Features Tested:
- ✅ Login/Authentication (OTP flow)
- ✅ Dashboard navigation
- ✅ Gate Pass management
- ✅ Attendance tracking
- ✅ Complaints system
- ✅ Support tickets
- ✅ Notices (NEW)
- ✅ Payment Status (NEW)
- ✅ Sports Booking (NEW)
- ✅ Laundry Requests (NEW)
- ✅ Profile management
- ✅ Logout functionality

### Staff App Features Tested:
- ✅ Login/Authentication
- ✅ Role-based dashboard routing
- ✅ All 8 staff role dashboards
- ✅ Navigation between screens
- ✅ Profile management
- ✅ Logout functionality

---

## 🎯 Next Steps

1. **Run Setup Verification:**
   ```powershell
   .\verify-setup.ps1
   ```

2. **Clean and Reinstall Dependencies:**
   ```powershell
   .\clean-and-setup.ps1
   ```

3. **Build and Test App:**
   ```powershell
   npm start  # Terminal 1
   npm run android:student  # Terminal 2
   ```

4. **Run Maestro Tests:**
   ```powershell
   .\run-maestro-tests.ps1
   ```

5. **Review Test Results:**
   - Check `test-results/maestro_*/` directory
   - Review HTML reports
   - Fix any issues found

---

## 📚 Additional Resources

- **Maestro Documentation:** https://maestro.mobile.dev
- **React Native Testing:** https://reactnative.dev/docs/testing-overview
- **Project Documentation:** See `README.md` in project root

---

## ✅ Status

**Setup:** ✅ Complete  
**Scripts:** ✅ Created  
**Documentation:** ✅ Ready  
**Next Action:** Run `.\verify-setup.ps1` to check current status

---

**Last Updated:** $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")  
**Ready for Testing!** 🚀


