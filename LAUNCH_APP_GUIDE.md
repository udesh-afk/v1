# 🚀 Launch App Guide

**Quick Steps to Launch the Student App**

---

## Method 1: Single Command (Recommended)

```powershell
cd mobile
npm run android:student
```

This will:
- Start Metro bundler automatically
- Build the Android app
- Install on device/emulator
- Launch the app

---

## Method 2: Separate Metro and Build

### Terminal 1: Start Metro
```powershell
cd mobile
npm start
```

### Terminal 2: Build and Launch
```powershell
cd mobile
npm run android:student
```

---

## ✅ What to Expect

1. **Metro Bundler Starts**
   - You'll see: "Metro waiting on port 8081"
   - Don't close this terminal

2. **Gradle Build**
   - Building Android app
   - Installing on device
   - This takes 2-5 minutes

3. **App Launches**
   - App opens on device/emulator
   - Shows splash screen
   - Then shows login/tenant selection

---

## 🔍 Verify App is Running

### Check Metro Bundler
- Should show: "Metro waiting on port 8081"
- Should show: "Bundling JavaScript..."

### Check Device/Emulator
- App icon should appear
- App should open automatically
- Should see login screen or tenant selection

---

## 🐛 Troubleshooting

### Metro Won't Start
```powershell
cd mobile
npm start -- --reset-cache
```

### Build Fails
```powershell
cd mobile/android
.\gradlew clean
cd ..
npm run android:student
```

### App Not Installing
- Check if device/emulator is connected
- Run: `adb devices` to verify connection
- Make sure device is unlocked

### App Crashes on Launch
- Check console for errors
- Verify `IS_PRODUCTION = true` in `app.config.ts`
- Clear app data and try again

---

## 📱 After App Launches

1. **Select Tenant:** STXAV
2. **Enter Phone:** 7777777777
3. **Send OTP:** Tap "Send OTP"
4. **Enter OTP:** 123456
5. **Verify:** Tap "Verify & Login"
6. **Dashboard:** Should load after login

---

**Status:** ⏳ Launching...





