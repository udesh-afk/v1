# 🔧 Metro Bundler Connection Fix

## 🔍 Problem

**Symptom:** App stuck at "Loading from 10.0.2.2:8081..."

**Root Cause:** 
- App is trying to load JavaScript bundle from Metro bundler
- Metro bundler not accessible or not serving bundle correctly
- Network connection between emulator and Metro failed

**Note:** `10.0.2.2` is the Android emulator's way of accessing `localhost` on your computer.

---

## ✅ Solution

### Step 1: Restart Metro Bundler with Cache Clear

**Stop current Metro** (if running):
- Go to Metro terminal
- Press `Ctrl+C` to stop

**Start Metro with cache cleared:**
```powershell
cd mobile
npm start -- --reset-cache
```

**Wait for:**
```
Metro waiting on port 8081
INFO  Dev server ready.
```

### Step 2: Verify Metro is Serving

Check that Metro shows it's serving:
- Should see bundle requests in Metro terminal
- Should see "JS bundle" messages

### Step 3: Reload App

**Option 1: Metro Terminal**
- Press `r` in Metro terminal

**Option 2: Dev Menu**
- Shake device (Ctrl+M on emulator)
- Tap "Reload"

**Option 3: Restart App**
```powershell
adb shell am force-stop com.mapmars.hmsstudent
adb shell am start -n com.mapmars.hmsstudent/com.mapmars.hms.MainActivity
```

---

## 🔍 Troubleshooting

### Metro Still Not Connecting?

1. **Check Port 8081:**
   ```powershell
   netstat -ano | findstr :8081
   ```
   Should show LISTENING state

2. **Kill Conflicting Processes:**
   ```powershell
   Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force
   ```

3. **Restart Metro:**
   ```powershell
   cd mobile
   npm start -- --reset-cache
   ```

4. **Check Metro Terminal for Errors:**
   - Look for bundle errors
   - Look for port conflicts
   - Look for syntax errors in code

### Still Stuck After Restart?

1. **Check Emulator Network:**
   - Emulator should access `10.0.2.2:8081` automatically
   - This maps to `localhost:8081` on your computer

2. **Try Different Port:**
   - Stop Metro
   - Start with different port: `npx react-native start --port 8082`
   - Update app config if needed

3. **Check Firewall:**
   - Windows Firewall might be blocking port 8081
   - Temporarily disable to test

---

## 📋 Quick Checklist

- [ ] Metro bundler is running
- [ ] Metro shows "waiting on port 8081"
- [ ] No errors in Metro terminal
- [ ] Port 8081 is accessible
- [ ] App has been reloaded after Metro restart

---

## ✅ Expected Result

After Metro restart and app reload:
- ✅ Loading message disappears
- ✅ Tenant selection screen appears
- ✅ No white screen
- ✅ App fully functional

---

**Restart Metro with `--reset-cache` to fix the connection issue!** 🔧































