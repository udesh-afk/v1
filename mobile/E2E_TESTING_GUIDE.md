# E2E Testing Guide - Hostel Management Mobile App

## Overview

This guide provides comprehensive instructions for setting up and running end-to-end (E2E) tests for the Hostel Management Mobile App using **Detox** testing framework.

## Prerequisites

### System Requirements
- **macOS** for iOS testing (or Linux/Windows with limitations)
- **Android Studio** and **Android SDK** for Android testing
- **Xcode** (macOS only) for iOS testing
- **Node.js** 16+ and **npm**
- **React Native** development environment

### Required Software

1. **Android Development**:
   - Android Studio
   - Android SDK (API 30+ recommended)
   - Android emulator or physical device

2. **iOS Development** (macOS only):
   - Xcode 12+
   - iOS Simulator or physical device

3. **Detox Dependencies**:
   ```bash
   npm install -g detox-cli
   npm install --save-dev detox
   npm install --save-dev jest-environment-node
   ```

## Project Structure

```
mobile/
├── e2e/
│   ├── jest.config.js          # E2E test configuration
│   └── starter.test.js         # Main E2E test file
├── .detoxrc.js                 # Detox configuration
└── package.json                # Test scripts added
```

## Configuration Files

### .detoxrc.js
```javascript
/** @type {Detox.DetoxConfig} */
module.exports = {
  testRunner: {
    args: {
      '$0': 'jest',
      config: 'e2e/jest.config.js'
    },
    jest: {
      setupTimeout: 120000
    }
  },
  apps: {
    'ios.debug': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/map-hms-mobile.app',
      build: 'xcodebuild -workspace ios/map-hms-mobile.xcworkspace -scheme map-hms-mobile -configuration Debug -sdk iphonesimulator -derivedDataPath ios/build'
    },
    // ... other configurations
  },
  devices: {
    simulator: {
      type: 'ios.simulator',
      device: {
        type: 'iPhone 15'
      }
    },
    // ... other device configurations
  },
  configurations: {
    'ios.sim.debug': {
      device: 'simulator',
      app: 'ios.debug'
    },
    // ... other test configurations
  }
};
```

### package.json Scripts
```json
{
  "scripts": {
    "test:e2e": "detox test",
    "test:e2e:build": "detox build",
    "test:e2e:ios": "detox test --configuration ios.sim.debug",
    "test:e2e:android": "detox test --configuration android.emu.debug"
  }
}
```

## Setup Instructions

### 1. Android Setup

#### Install Android Dependencies
```bash
# Install Android SDK if not already installed
# Android Studio should handle this automatically

# Create Android Virtual Device (AVD)
# Use Android Studio AVD Manager to create:
# - Device: Pixel 3a or similar
# - API Level: 30 (Android 11) or higher
# - Architecture: x86 or x86_64
```

#### Configure Android Emulator
```bash
# Start Android emulator
cd /Users/paragmasteh/Library/Android/sdk/emulator
./emulator -avd Pixel_3a_API_30_x86

# Or use Android Studio AVD Manager
```

#### Build Android APK for Testing
```bash
# Build debug APK with test support
cd android
./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug
```

### 2. iOS Setup (macOS only)

#### Install iOS Dependencies
```bash
# Install CocoaPods dependencies
cd ios && pod install && cd ..

# Or if using npm for iOS dependencies
npm install
```

#### Build iOS App for Testing
```bash
# Build for simulator
cd ios
xcodebuild -workspace map-hms-mobile.xcworkspace \
  -scheme map-hms-mobile \
  -configuration Debug \
  -sdk iphonesimulator \
  -derivedDataPath build
```

## Running Tests

### Build Apps for Testing
```bash
# Build both iOS and Android apps
npm run test:e2e:build

# Or build specific platforms
# iOS only: detox build --configuration ios.sim.debug
# Android only: detox build --configuration android.emu.debug
```

### Run All E2E Tests
```bash
npm run test:e2e
```

### Run Platform-Specific Tests

#### iOS Tests (macOS only)
```bash
# Run iOS simulator tests
npm run test:e2e:ios

# Or use specific configuration
detox test --configuration ios.sim.debug
```

#### Android Tests
```bash
# Run Android emulator tests
npm run test:e2e:android

# Or use specific configuration
detox test --configuration android.emu.debug

# For attached device
detox test --configuration android.att.debug
```

### Run Tests with Custom Configuration
```bash
# Run tests with specific device
detox test --configuration ios.sim.release

# Run tests with multiple workers (faster)
detox test --workers 2

# Run specific test file
detox test e2e/starter.test.js

# Run tests with debug logging
detox test --debug
```

## Test Scenarios Covered

### Authentication Flow
- ✅ Splash screen display
- ✅ Login screen navigation
- ✅ Login form validation

### Student App Flow
- ✅ Dashboard display
- ✅ Out-pass creation navigation
- ✅ Payment history access
- ✅ Notice viewing

### Out-Pass Management
- ✅ Out-pass creation form
- ✅ Out-pass list display
- ✅ Navigation between screens

### Payment Flow
- ✅ Payment history screen
- ✅ Payment list/empty states

### Guard App Flow
- ✅ Guard dashboard display
- ✅ Gate entry/exit options
- ✅ Visitor management access

### Warden App Flow
- ✅ Warden dashboard display
- ✅ Attendance management
- ✅ Room management options

### Navigation Flow
- ✅ Tab navigation between apps
- ✅ Back navigation handling
- ✅ Screen transitions

### Error Handling
- ✅ Network error resilience
- ✅ Error message display
- ✅ Graceful degradation

### Performance
- ✅ Screen load times (< 5 seconds)
- ✅ Rapid navigation handling
- ✅ Large dataset performance

### Accessibility
- ✅ Screen reader compatibility
- ✅ Keyboard navigation support

## Debugging Tests

### Common Issues and Solutions

#### 1. App Not Building
```bash
# Clean and rebuild
detox clean-framework-cache && detox build --configuration ios.sim.debug

# Check build logs
detox build --configuration ios.sim.debug --debug
```

#### 2. Tests Timing Out
```bash
# Increase timeout
detox test --configuration ios.sim.debug --timeout 300000

# Check device connectivity
adb devices  # For Android
xcrun simctl list  # For iOS
```

#### 3. Element Not Found
```bash
# Verify element IDs in code
# Add testID props to components:
<Text testID="welcome-text">Welcome</Text>

# Use Detox recorder to identify elements
detox recorder
```

#### 4. Network Issues
```bash
# Test with mock data or offline mode
# Check network permissions in app
```

### Debug Commands

```bash
# Run tests in debug mode
detox test --debug

# Run with verbose logging
detox test --loglevel verbose

# Record test actions (for creating new tests)
detox recorder

# Take screenshots during tests
await device.takeScreenshot('debug-screenshot');
```

## CI/CD Integration

### GitHub Actions Example
```yaml
name: E2E Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - name: Install dependencies
        run: npm ci
      - name: Build iOS app
        run: detox build --configuration ios.sim.debug
      - name: Run iOS tests
        run: detox test --configuration ios.sim.debug
```

### Environment Variables
```bash
# Set for CI environment
export DETOX_DISABLE_POSTINSTALL=1
export DETOX_CONFIGURATION=ios.sim.debug
```

## Best Practices

### Test Organization
1. **Group related tests** in describe blocks
2. **Use beforeEach/beforeAll** for setup
3. **Clean state** between tests
4. **Wait for elements** with proper timeouts

### Element Selection
1. **Use testID** for reliable element selection
2. **Prefer by.id()** over by.text() for dynamic content
3. **Add accessibilityLabel** for better testability
4. **Use semantic element types** (by.type())

### Error Handling
1. **Test error scenarios** explicitly
2. **Verify error messages** are user-friendly
3. **Test recovery flows** after errors
4. **Handle network failures** gracefully

### Performance
1. **Set realistic timeouts** (5-10 seconds for screens)
2. **Test with large datasets** to catch performance issues
3. **Monitor memory usage** during long test runs
4. **Clean up resources** after tests

## Troubleshooting

### Android Issues
- **Emulator not starting**: Check AVD configuration and Android SDK
- **App not installing**: Clear emulator data and rebuild
- **Network issues**: Check emulator network settings

### iOS Issues
- **Build failures**: Clean derived data and rebuild
- **Simulator issues**: Reset simulator or restart macOS
- **Certificate issues**: Check code signing settings

### General Issues
- **Test timeouts**: Increase timeout values in configuration
- **Flaky tests**: Add retry logic or stabilize element selection
- **Memory issues**: Reduce test batch size or add cleanup

## Maintenance

### Regular Tasks
1. **Update test IDs** when UI changes
2. **Review test reliability** regularly
3. **Update device configurations** for new OS versions
4. **Monitor test execution time** and optimize slow tests

### Test Data Management
1. **Use realistic test data** that matches production
2. **Clean up test data** after test runs
3. **Mock external dependencies** appropriately
4. **Handle data persistence** between tests

---

## 🚀 **Next Steps**

1. **Run initial tests** with a single device configuration
2. **Expand test coverage** for additional screens and flows
3. **Set up CI/CD integration** for automated testing
4. **Monitor and maintain** test reliability over time

The E2E testing framework is now ready for comprehensive testing of the hostel management mobile application across all major user flows and edge cases.
