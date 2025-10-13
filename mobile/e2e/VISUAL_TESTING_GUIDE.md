# 📱 Visual E2E Testing Guide

## Overview

This guide covers the comprehensive visual E2E testing solution for MAP-HMS Mobile Apps (Student & Staff). The testing framework captures screenshots of all app screens and generates beautiful HTML reports, similar to Playwright for web applications.

## 🎯 What Gets Tested

### Student App
- ✅ Splash screen & branding
- ✅ Login & authentication flow
- ✅ Student dashboard
- ✅ Out-pass creation & management
- ✅ Payment features
- ✅ Notices & announcements
- ✅ Maintenance requests
- ✅ Housekeeping requests
- ✅ Profile & settings
- ✅ Navigation flow

### Staff App
- ✅ Splash screen & branding
- ✅ Staff authentication
- ✅ **Guard Module:**
  - Gate-In/Gate-Out screens
  - QR scanner
  - Out-passes today
  - Visitors today
  - Security incidents
  - Offline sync
- ✅ **Warden Module:**
  - Attendance sessions
  - Room roster
  - Out-pass approvals
  - Session history
  - Maintenance & notices
- ✅ **Laundry Manager Module:**
  - Request queue
  - Laundry items list
  - Item details
  - Status updates
  - Offline sync
- ✅ Staff profile & settings
- ✅ Navigation between modules

## 🚀 Quick Start

### Prerequisites

1. **Node.js** (v18+)
2. **Android Studio** (for Android) or **Xcode** (for iOS)
3. **Android Emulator** or **iOS Simulator** running
4. **Detox CLI** (will be installed automatically)

### Installation

```bash
cd mobile
npm install
```

### Run Tests

#### Test Both Apps (Recommended)
```bash
npm run test:visual
```

#### Test Student App Only
```bash
npm run test:visual:student
```

#### Test Staff App Only
```bash
npm run test:visual:staff
```

#### iOS Testing
```bash
npm run test:visual:ios              # Both apps on iOS
npm run test:visual:student:ios      # Student app on iOS
npm run test:visual:staff:ios        # Staff app on iOS
```

## 📊 Understanding the Results

### Screenshot Organization

After running tests, screenshots are organized as:

```
mobile/e2e/screenshots/
├── student/
│   ├── 01-splash-screen.png
│   ├── 02-home-screen.png
│   ├── 03-login-screen.png
│   ├── 04-outpass-list.png
│   └── ...
├── staff/
│   ├── 01-staff-splash.png
│   ├── 02-guard-home.png
│   ├── 03-gate-in.png
│   ├── 04-warden-home.png
│   └── ...
└── test-report.html
```

### HTML Report

The HTML report provides:
- 📊 Summary statistics (total screenshots per app)
- 🎨 Visual grid of all screenshots
- 🔍 Click to enlarge any screenshot
- 📱 Organized by app (Student/Staff)
- ⏰ Timestamps for each capture

**Open the report:**
```bash
npm run test:report
```

Or manually:
```bash
open mobile/e2e/screenshots/test-report.html
```

## 🛠️ Advanced Usage

### Running Specific Test Files

```bash
# Run only student app tests
cd mobile
APP_VARIANT=student detox test -c android.emu.debug e2e/student-app-visual.e2e.js

# Run only staff app tests
APP_VARIANT=staff detox test -c android.emu.debug e2e/staff-app-visual.e2e.js
```

### Custom Screenshot Locations

Screenshots are automatically saved to:
- **Student App:** `e2e/screenshots/student/`
- **Staff App:** `e2e/screenshots/staff/`

### Running on Different Devices

#### Android Emulator
```bash
# Start your preferred emulator first
emulator -avd Pixel_4_API_30

# Then run tests
npm run test:visual
```

#### iOS Simulator
```bash
# List available simulators
xcrun simctl list devices

# Run tests (simulator will start automatically)
npm run test:visual:ios
```

#### Physical Device (Android)
```bash
# Connect device via USB
adb devices

# Update .detoxrc.js to use 'android.att.debug' configuration
# Then run:
./scripts/test-visual-e2e.sh both android
```

## 📝 Test Configuration

### Detox Configuration (`.detoxrc.js`)

The configuration includes:
- App variants (Student/Staff)
- Device configurations (Emulator/Simulator/Attached)
- Build paths and commands
- Screenshot settings

### Test Timeout Settings

Tests have generous timeouts to allow for:
- App initialization
- Network requests
- Animation completion
- Screenshot capture

Default: **120 seconds** per test suite

## 🐛 Troubleshooting

### Common Issues

#### 1. "No devices found"
**Solution:**
```bash
# Android
adb devices
emulator -avd Pixel_4_API_30

# iOS
xcrun simctl list devices
```

#### 2. "App failed to build"
**Solution:**
```bash
# Clean and rebuild
cd android && ./gradlew clean
cd ..
APP_VARIANT=student detox build -c android.emu.debug
```

#### 3. "Tests timeout"
**Solution:**
- Ensure emulator/simulator is running and unlocked
- Check if app is installed: `adb shell pm list packages | grep hms`
- Increase timeout in test files if needed

#### 4. "Screenshots not captured"
**Solution:**
```bash
# Check permissions
ls -la e2e/screenshots/

# Recreate directories
rm -rf e2e/screenshots
mkdir -p e2e/screenshots/{student,staff}
```

#### 5. "Detox CLI not found"
**Solution:**
```bash
npm install -g detox-cli
```

### Debug Mode

Run tests with verbose logging:

```bash
# Enable debug logs
DEBUG=detox* npm run test:visual

# Or use Detox debug mode
detox test --loglevel trace
```

## 🎨 Customizing Tests

### Adding New Screenshots

Edit test files to add more screenshot captures:

**`e2e/student-app-visual.e2e.js`:**
```javascript
it('should show new feature', async () => {
  await element(by.id('new-feature-button')).tap();
  await screenshotManager.capture(device, 'new-feature', 'New Feature Screen');
});
```

**`e2e/staff-app-visual.e2e.js`:**
```javascript
it('should display new staff feature', async () => {
  await element(by.text('New Feature')).tap();
  await screenshotManager.capture(device, 'staff-new-feature', 'Staff New Feature');
});
```

### Modifying Report Style

Edit `e2e/helpers/test-report.js` to customize:
- Color scheme
- Layout
- Branding
- Additional information

## 📈 CI/CD Integration

### GitHub Actions Example

```yaml
name: Visual E2E Tests

on: [push, pull_request]

jobs:
  visual-tests:
    runs-on: macos-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Install dependencies
        run: |
          cd mobile
          npm install
      
      - name: Run visual E2E tests
        run: |
          cd mobile
          npm run test:visual
      
      - name: Upload screenshots
        uses: actions/upload-artifact@v3
        with:
          name: visual-test-screenshots
          path: mobile/e2e/screenshots/
      
      - name: Upload HTML report
        uses: actions/upload-artifact@v3
        with:
          name: visual-test-report
          path: mobile/e2e/screenshots/test-report.html
```

## 📚 Best Practices

### 1. Run Tests Regularly
- Before releases
- After UI changes
- When adding new features
- As part of CI/CD pipeline

### 2. Review Screenshots
- Compare before/after UI changes
- Verify branding consistency
- Check for layout issues
- Ensure proper error states

### 3. Keep Tests Updated
- Add tests for new screens
- Update selectors when UI changes
- Remove tests for deprecated features
- Document test coverage

### 4. Optimize Test Speed
- Run critical tests frequently
- Full visual suite before releases
- Parallel execution when possible
- Clean test data between runs

## 🔗 Related Documentation

- [Main Testing Guide](../docs/TESTING_GUIDE.md)
- [Detox Documentation](https://wix.github.io/Detox/)
- [React Native Testing](https://reactnative.dev/docs/testing-overview)
- [Mobile Development Guide](../README.md)

## 📞 Support

If you encounter issues:

1. Check this guide's Troubleshooting section
2. Review [TESTING_GUIDE.md](../docs/TESTING_GUIDE.md)
3. Check existing GitHub issues
4. Create a new issue with:
   - Error logs
   - Device/emulator details
   - Steps to reproduce

## 🎉 Success Metrics

After running tests, you should have:

- ✅ 20+ screenshots from Student App
- ✅ 30+ screenshots from Staff App
- ✅ Beautiful HTML report
- ✅ Zero critical errors
- ✅ All core features verified
- ✅ Consistent branding shown
- ✅ Proper navigation flow captured

---

## Quick Reference Commands

```bash
# Full test suite (both apps)
npm run test:visual

# Individual apps
npm run test:visual:student
npm run test:visual:staff

# iOS testing
npm run test:visual:ios

# Just generate report from existing screenshots
npm run test:report

# Clean and retest
rm -rf e2e/screenshots && npm run test:visual
```

**Happy Testing! 🚀**

