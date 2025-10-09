# 🧪 MAP-HMS Student App - Appium Test Suite

## 🎯 **Overview**

This is a comprehensive Appium test suite for the MAP-HMS Student App, designed to test all critical functionality including:

- ✅ **App Launch & Navigation**
- ✅ **Login/Authentication Flow**
- ✅ **Payment Processing**
- ✅ **QR Code Scanning**
- ✅ **Out-Pass Management**
- ✅ **Maintenance Requests**
- ✅ **Housekeeping Requests**
- ✅ **Performance Testing**
- ✅ **Error Handling**

## 🚀 **Quick Start**

### **Prerequisites**
- Android SDK installed
- Android emulator or device
- Node.js and npm
- Appium server

### **Installation**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile/appium-tests
npm install
```

### **Run All Tests**
```bash
./run-tests.sh
```

### **Run Specific Test Suites**
```bash
# Smoke tests (quick validation)
npm run test:smoke

# Regression tests (comprehensive)
npm run test:regression

# Android-specific tests
npm run test:android
```

## 📱 **Test Coverage**

### **Smoke Tests** (`test/smoke/`)
- App launch verification
- Basic navigation
- UI element presence
- Quick functionality checks

### **Regression Tests** (`test/regression/`)
- Complete user journeys
- Error handling scenarios
- Performance validation
- UI responsiveness
- Extended usage patterns

## 🔧 **Configuration**

### **Appium Configuration** (`wdio.conf.js`)
- Android emulator setup
- UiAutomator2 automation
- Test timeouts and retries
- Screenshot capture
- Logging configuration

### **Test Capabilities**
- Platform: Android
- Automation: UiAutomator2
- App: MAP-HMS Student App
- Device: Android Emulator
- Permissions: Auto-granted

## 📊 **Test Results**

### **Expected Results**
- ✅ All smoke tests should pass
- ✅ All regression tests should pass
- ✅ Performance benchmarks met
- ✅ No critical errors

### **Test Reports**
- Screenshots saved to `./screenshots/`
- Console logs with detailed results
- Mocha test reports
- Performance metrics

## 🎯 **Test Scenarios**

### **1. App Launch Tests**
- Verify app starts successfully
- Check home screen display
- Validate all navigation buttons

### **2. Navigation Tests**
- Test screen transitions
- Verify back navigation
- Check button interactions

### **3. Feature Tests**
- Login/OTP functionality
- Payment processing
- QR code scanning
- Out-pass requests
- Maintenance reporting
- Housekeeping requests

### **4. Performance Tests**
- Load time validation
- Navigation speed
- Memory usage
- Extended usage patterns

### **5. Error Handling Tests**
- Rapid navigation
- App state changes
- Network interruptions
- Invalid inputs

## 🔍 **Troubleshooting**

### **Common Issues**

**Appium Server Not Starting**
```bash
# Kill existing processes
pkill -f appium
# Restart Appium
appium --port 4723
```

**Android Emulator Not Found**
```bash
# List available emulators
emulator -list-avds
# Start emulator
emulator -avd Pixel_4_API_30
```

**App Not Installing**
```bash
# Check if APK exists
ls -la ../android/app/build/outputs/apk/debug/
# Build APK if needed
cd ../android && ./gradlew assembleDebug
```

### **Debug Mode**
```bash
# Run with verbose logging
DEBUG=* npm run test:smoke
```

## 📈 **Continuous Integration**

### **GitHub Actions Integration**
```yaml
- name: Run Appium Tests
  run: |
    cd mobile/appium-tests
    ./run-tests.sh
```

### **Test Automation**
- Automated test execution
- Screenshot capture on failures
- Performance regression detection
- Test result reporting

## 🎉 **Benefits**

### **Quality Assurance**
- ✅ Automated testing reduces manual effort
- ✅ Consistent test execution
- ✅ Early bug detection
- ✅ Regression prevention

### **Development Efficiency**
- ✅ Fast feedback on changes
- ✅ Reliable test results
- ✅ Comprehensive coverage
- ✅ Performance monitoring

### **Production Readiness**
- ✅ Validated functionality
- ✅ Performance benchmarks
- ✅ Error handling verification
- ✅ User experience validation

---

## 🚀 **Ready to Test!**

The Appium test suite is now ready to comprehensively test the MAP-HMS Student App. Run the tests to ensure all functionality works correctly and the app is ready for production deployment!

**Run tests now:**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile/appium-tests
./run-tests.sh
```
