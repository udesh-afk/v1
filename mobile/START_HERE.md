# 🚀 START HERE - Quick Commands

## ⚠️ Important: Run commands from correct directories!

---

## Step 1: Start Metro Bundler

**From:** `mobile` directory

```powershell
cd "C:\Users\UDESH\Desktop\rorko\New folder\mapmars\mobile"
npm start
```

Keep this terminal open! Metro should show:
```
Metro waiting on port 8081
```

---

## Step 2: Build & Install App

**Open a NEW Terminal Window**

**From:** `mobile/android` directory

```powershell
cd "C:\Users\UDESH\Desktop\rorko\New folder\mapmars\mobile\android"
.\gradlew.bat installStudentDebug
```

This will:
- Build the Student app
- Install on your emulator
- Launch automatically

---

## Common Mistakes

❌ **Wrong:** Running `npm start` from project root  
✅ **Correct:** Run `npm start` from `mobile` directory

❌ **Wrong:** Running `npm run android:student` (variant flag issue)  
✅ **Correct:** Use `.\gradlew.bat installStudentDebug` from `android` directory

---

## Quick Reference

| Task | Directory | Command |
|------|-----------|---------|
| Start Metro | `mobile/` | `npm start` |
| Build Student | `mobile/android/` | `.\gradlew.bat installStudentDebug` |
| Build Staff | `mobile/android/` | `.\gradlew.bat installStaffDebug` |
| Check Devices | Any | `adb devices` |
| Launch App | Any | `adb shell am start -n com.mapmars.hmsstudent/.MainActivity` |

---

## Current Metro Status

Metro bundler should be running in the background. If not, start it in Terminal 1:

```powershell
cd mobile
npm start
```

Then build in Terminal 2:

```powershell
cd mobile\android
.\gradlew.bat installStudentDebug
```

---

**Remember:** Always run commands from the correct directory!





