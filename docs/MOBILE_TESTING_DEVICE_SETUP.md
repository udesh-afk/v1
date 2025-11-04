# Mobile Testing Device Setup - Student App 21 Points

## Device Information ✅
- **Device**: Samsung Galaxy A35 (SM-A356E)
- **Device ID**: RZCY405VAPD
- **Platform**: Android
- **Connection**: ✅ Connected via USB
- **Status**: ✅ Device detected

---

## Build Instructions

### Option 1: React Native CLI (Recommended)
```bash
cd mobile
npm install
npm start  # Start Metro bundler in separate terminal
npm run android  # Build and install on device
```

### Option 2: Direct Gradle Build
```bash
cd mobile/android
./gradlew assembleDebug
adb install app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n com.map.hms/.MainActivity
```

### Option 3: Android Studio
1. Open `mobile/android` in Android Studio
2. Connect device
3. Click "Run" button
4. Select device when prompted

---

## Quick Testing Guide

Once app is installed and running:

### Step 1: Login
- Open app on device
- Login with test credentials
- Verify authentication works

### Step 2: Test Dashboard (Points 1-3)
1. **Check Header Logos** (Point 1)
   - Look for MAP logo on left
   - Look for tenant logo on right (if configured)
   - Both should be 60x60px

2. **Check Greeting** (Point 2)
   - Verify time-based greeting displays
   - Check student name displays

3. **Check Services Grid** (Point 3)
   - Verify only 4 tabs: Home, Attendance, Notices, Profile
   - Check services grid shows all 11 services
   - Test navigation to each service

### Step 3: Test Tickets (Points 4-6)
1. Navigate to Tickets screen
2. Verify new layout (no priority badge)
3. Tap "Create Ticket"
4. Test form with request type selection
5. Verify terminology is "Tickets"

### Step 4: Test New Features (Points 7-18)
1. **Leaves Feature**
   - Tap "Leaves" service card
   - Test preview, detail, and form screens
   - Submit a test leave request

2. **Sick Leave Feature**
   - Tap "Sick Leave Token" service card
   - Test all screens
   - Submit a test sick leave request

3. **Guest Entry Feature**
   - Tap "Guest Entry" service card
   - Test all screens
   - Submit a test guest entry with multiple guests

4. **Room Change Feature**
   - Tap "Room Change" service card
   - Test all screens
   - Submit a test room change request

### Step 5: Test GatePass (Points 19-21)
1. Navigate to GatePass screen
2. Verify updated layout
3. Test ticket detail screen

---

## Test Execution Log

Document results in: `docs/MOBILE_TEST_EXECUTION_TRACKER.md`

For each point:
- Mark as ✅ Pass or ❌ Fail
- Add screenshot if issue found
- Add notes/comments

---

## Troubleshooting

### Build Issues
- **Metro bundler**: Ensure `npm start` is running
- **Gradle issues**: Clean build with `./gradlew clean`
- **Connection issues**: Check `adb devices` shows device

### App Issues
- **Crashes**: Check logs with `adb logcat | grep ReactNativeJS`
- **API errors**: Verify API endpoint configured correctly
- **Navigation errors**: Check navigation setup

---

**Ready to test!** 📱

---

**Document End**

