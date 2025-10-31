# 🚀 Quick Start - Testing the App

## Prerequisites

✅ **All setup complete!** Your environment is ready.

## Step-by-Step Testing

### Step 1: Start Metro Bundler

**Open Terminal 1:**
```powershell
cd mobile
npm start
```

Keep this terminal open. Wait until you see:
```
Metro waiting on port 8081
```

### Step 2: Build and Install App

**Open Terminal 2 (NEW TERMINAL):**
```powershell
cd mobile/android
.\gradlew.bat installStudentDebug
```

This will:
1. Build the Student app APK
2. Install it on your connected emulator (emulator-5554)
3. The app will auto-launch

### Step 3: Launch App (if it didn't auto-launch)

```powershell
adb shell am start -n com.mapmars.hmsstudent/.MainActivity
```

## Alternative: Using React Native CLI

If the `--variant` flag doesn't work with your React Native CLI version, use Gradle directly:

```powershell
# Terminal 1
cd mobile
npm start

# Terminal 2  
cd mobile/android
.\gradlew.bat installStudentDebug
```

## Troubleshooting

### Metro bundler errors
- Make sure port 8081 is not in use
- Kill other Node processes if needed
- Run: `npm start -- --reset-cache`

### Build errors
```powershell
cd mobile/android
.\gradlew.bat clean
.\gradlew.bat installStudentDebug
```

### App not launching
```powershell
adb devices  # Verify emulator is connected
adb shell am start -n com.mapmars.hmsstudent/.MainActivity
```

## Expected Result

Once the app launches, you should see:
- Login screen with phone number input
- MAP logo
- "Send OTP" button
- Clean, modern UI

## Next Steps After App Launches

1. **Test Login:**
   - Enter test phone: `9999999999` (student) or `8888888888` (staff)
   - Test OTP: `123456`
   - Should navigate to dashboard

2. **Verify Features:**
   - Check all 9 action cards are visible
   - Test navigation between screens
   - Verify new features (Notices, Payment, Sports, Laundry)

3. **Run Maestro Tests** (if installed):
   ```powershell
   maestro test maestro/student-app-smoke-test.yaml --app-id com.mapmars.hmsstudent
   ```

---

**Remember:** Metro bundler MUST be running before building!





