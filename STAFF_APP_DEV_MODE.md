# 🚀 Staff App - Test Mode Development Guide

## ✅ Current Status

- ✅ Metro bundler: Running on port 8081 (enables hot reload)
- ✅ Staff app: Built and installed on device
- ✅ App cleared: Fresh state for clean login
- ✅ Test mode: Enabled with mock credentials

---

## 🔐 Test Mode Credentials

### Sports Manager Role:
- **Phone:** `7777777777`
- **OTP:** `123456`
- **Features:** Sports facility bookings, events management

### Campus Manager Role:
- **Phone:** `8888888888`
- **OTP:** `123456`
- **Features:** Full admin access, room allocations, student management

**Note:** These credentials bypass the API and work in test mode without database connection.

---

## 🎯 Login Steps

1. **Open the Staff App** (should be open now)
2. **Enter Phone:** `7777777777` (Sports Manager) or `8888888888` (Campus Manager)
3. **Tap "Send OTP"**
4. **Enter OTP:** `123456`
5. **Tap "Verify & Login"**
6. **Dashboard loads** - You're in! 🎉

---

## 🔥 Live Development Workflow

### Make Changes:

1. **Edit any file** in `mobile/src/` directory
2. **Save the file** (Ctrl+S)
3. **Metro automatically detects changes**
4. **App reloads instantly** (Fast Refresh)

### Example Files to Edit:

- **Sports Manager Dashboard:** `mobile/src/screens/staff/sports/SportsManagerDashboard.tsx`
- **Campus Manager Dashboard:** `mobile/src/screens/staff/CampusManagerDashboard.tsx`
- **Navigation:** `mobile/src/navigation/StaffNavigator.tsx`
- **Auth Screens:** `mobile/src/screens/Auth/`

---

## 🔄 Manual Reload Options

### If auto-reload doesn't work:

**Option 1: Metro Terminal (R key)**
- Go to Metro terminal window
- Press `r` to reload
- App reloads immediately

**Option 2: Dev Menu (Ctrl+M)**
- Press `Ctrl+M` in emulator
- Tap "Reload"
- App reloads

**Option 3: Command**
```powershell
adb shell input text "RR"
```

---

## 🛠️ Troubleshooting

### White Screen Issues:

**Clear and Reload:**
```powershell
adb shell am force-stop com.mapmars.hmsstaff
adb shell pm clear com.mapmars.hmsstaff
adb shell monkey -p com.mapmars.hmsstaff -c android.intent.category.LAUNCHER 1
```

**Restart Metro with Cache Clear:**
```powershell
# Stop Metro (Ctrl+C in Metro terminal)
cd mobile
npm start -- --reset-cache
```

### Metro Not Responding:

```powershell
# Kill all node processes
Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force

# Restart Metro
cd mobile
npm start
```

### App Crashes:

```powershell
# View logs in real-time
adb logcat | Select-String -Pattern "ReactNative|ReactNativeJS"
```

---

## 📱 Build APK for Testing

### Debug APK (Faster, for testing):

```powershell
cd mobile/android
.\gradlew.bat assembleStaffDebug
```

APK Location: `mobile/android/app/build/outputs/apk/staff/debug/app-staff-debug.apk`

### Release APK (Optimized, for distribution):

```powershell
cd mobile/android
.\gradlew.bat assembleStaffRelease
```

APK Location: `mobile/android/app/build/outputs/apk/staff/release/app-staff-release.apk`

**Install APK on device:**
```powershell
adb install -r mobile/android/app/build/outputs/apk/staff/debug/app-staff-debug.apk
```

---

## 🎨 Common Development Tasks

### Change UI Colors/Theme:
- Edit: `mobile/src/theme/` files

### Add New Screen:
1. Create screen in `mobile/src/screens/staff/`
2. Add route in `mobile/src/navigation/StaffNavigator.tsx`
3. Save and test immediately

### Modify API Endpoints:
- Edit: `mobile/src/config/app.config.ts`
- Change `IS_PRODUCTION` flag if needed

### Add New Features:
1. Create component in `mobile/src/components/`
2. Import and use in screen
3. Test with hot reload

---

## 📊 Current Configuration

- **Environment:** Production mode (connecting to AWS)
- **API URL:** `https://admin.mapservices.in/api/v1`
- **Test Mode:** Enabled (bypass auth with test credentials)
- **Hot Reload:** Enabled via Metro bundler

---

## 🚀 Quick Commands Reference

| Task | Command |
|------|---------|
| Start Metro | `cd mobile && npm start` |
| Reload App | Press `r` in Metro terminal |
| Force Stop | `adb shell am force-stop com.mapmars.hmsstaff` |
| Clear Data | `adb shell pm clear com.mapmars.hmsstaff` |
| Launch App | `adb shell monkey -p com.mapmars.hmsstaff -c android.intent.category.LAUNCHER 1` |
| View Logs | `adb logcat` |
| Build Debug APK | `cd mobile/android && .\gradlew.bat assembleStaffDebug` |

---

**Status:** ✅ Ready for development!
**Next:** Login with test credentials and start making changes





