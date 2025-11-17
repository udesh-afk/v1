# 🔥 Live Development Guide - Test Mode

**How to develop frontend with live reload using test mode credentials**

---

## 🎯 Quick Start

### Step 1: Start Metro Bundler (Already Running ✅)

Metro is already running on port 8081. If you need to restart:

```powershell
cd mobile
npm start
```

**Keep this terminal open** - This is your development server.

---

## 🚀 Step 2: Launch Staff App

```powershell
cd mobile
npm run android:staff
```

Or if app is already installed:
```powershell
adb shell monkey -p com.mapmars.hmsstaff -c android.intent.category.LAUNCHER 1
```

---

## 🔐 Step 3: Login with Test Mode

**Sports Manager Test Credentials:**
- **Phone:** `7777777777`
- **OTP:** `123456`

1. Enter phone: `7777777777`
2. Tap "Send OTP"
3. Enter OTP: `123456`
4. Tap "Verify & Login"
5. You're in! 🎉

---

## 🔥 Step 4: Make Live Changes

### How Hot Reload Works:

1. **Edit any file** in `mobile/src/`
2. **Save the file** (Ctrl+S)
3. **Metro automatically detects changes**
4. **App reloads automatically** (Fast Refresh)

### What You'll See:

- Metro terminal shows: `Bundling JavaScript...`
- App automatically reloads
- Changes appear immediately
- **No need to logout/login again!**

---

## 🔄 Manual Reload Options

If auto-reload doesn't work:

### Option 1: Metro Terminal
- Press `r` in Metro terminal
- App reloads immediately

### Option 2: Dev Menu (Emulator)
- Press `Ctrl+M` (or shake device)
- Tap "Reload"
- App reloads

### Option 3: Keyboard Shortcut
- Press `R` twice quickly in Metro terminal
- Forces full reload

---

## 🛠️ Development Workflow

### Typical Workflow:

1. ✅ **Metro running** (port 8081)
2. ✅ **App launched** (Staff App)
3. ✅ **Logged in** with `7777777777` / `123456`
4. ✅ **Make code changes** in `mobile/src/`
5. ✅ **Save file** (Ctrl+S)
6. ✅ **See changes instantly** (Fast Refresh)

### Example: Edit Sports Manager Dashboard

```typescript
// File: mobile/src/screens/staff/SportsManagerDashboard.tsx

// Make your changes
const SportsManagerDashboard = () => {
  return (
    <View>
      <Text>Your new content here!</Text>
    </View>
  );
};
```

**Save** → **App reloads automatically** → **See your changes!**

---

## ⚡ Fast Refresh Features

### What Works with Fast Refresh:
- ✅ Component changes
- ✅ Style changes
- ✅ Text content
- ✅ State management
- ✅ Function logic
- ✅ Import statements

### What Requires Full Reload:
- ❌ Adding new files (sometimes)
- ❌ Changing exports
- ❌ Native module changes
- ❌ Metro config changes

**For full reload:** Press `R` twice in Metro terminal

---

## 🐛 Troubleshooting

### Changes Not Appearing?

1. **Check Metro Terminal:**
   - Should show "Bundling JavaScript..."
   - Look for errors

2. **Force Reload:**
   ```powershell
   # In Metro terminal, press 'r' or 'R' twice
   ```

3. **Clear Metro Cache:**
   ```powershell
   # Stop Metro (Ctrl+C)
   npm start -- --reset-cache
   ```

4. **Check File Saved:**
   - Make sure file is saved (Ctrl+S)
   - Check file path is correct

### App Crashes After Change?

1. **Check Metro Terminal** for errors
2. **Check syntax** in your code
3. **Reload app:**
   ```powershell
   adb shell am force-stop com.mapmars.hmsstaff
   adb shell monkey -p com.mapmars.hmsstaff -c android.intent.category.LAUNCHER 1
   ```

### Test Mode Not Working?

1. **Verify phone number:** Must be exactly `7777777777`
2. **Verify OTP:** Must be exactly `123456`
3. **Clear app data:**
   ```powershell
   adb shell pm clear com.mapmars.hmsstaff
   ```
4. **Reload app** and try again

---

## 📋 Development Checklist

Before starting development:

- [ ] Metro bundler running (port 8081)
- [ ] Staff app installed and launched
- [ ] Logged in with test mode (`7777777777` / `123456`)
- [ ] App showing Sports Manager dashboard
- [ ] Ready to make changes!

---

## 🎯 Best Practices

### 1. Keep Metro Terminal Visible
- Watch for errors
- See reload status
- Monitor bundle progress

### 2. Use Fast Refresh
- Make small incremental changes
- Save frequently
- Let Fast Refresh handle reloads

### 3. Test Mode Benefits
- ✅ No API needed
- ✅ No database needed
- ✅ Instant login
- ✅ All features enabled
- ✅ Perfect for frontend dev

### 4. File Organization
- Keep related files together
- Use clear component names
- Follow existing patterns

---

## 🚀 Quick Commands Reference

```powershell
# Start Metro
cd mobile
npm start

# Launch Staff App
npm run android:staff

# Reload App (in Metro terminal)
r          # Reload
R          # Reload (force)
Ctrl+C     # Stop Metro

# Reload App (via ADB)
adb shell am force-stop com.mapmars.hmsstaff
adb shell monkey -p com.mapmars.hmsstaff -c android.intent.category.LAUNCHER 1

# Clear App Data
adb shell pm clear com.mapmars.hmsstaff

# Check Metro Status
netstat -ano | findstr :8081
```

---

## ✅ Success Indicators

You're set up correctly when:

- ✅ Metro shows "Metro waiting on port 8081"
- ✅ App is running on emulator
- ✅ Logged in as Sports Manager
- ✅ Making code changes
- ✅ Saving files
- ✅ App reloads automatically
- ✅ Changes appear immediately

---

## 🎉 You're Ready!

**Current Setup:**
- ✅ Metro running on port 8081
- ✅ Test mode configured (`7777777777`)
- ✅ Hot reload enabled
- ✅ Fast Refresh working

**Just make your changes and save!** The app will reload automatically. 🚀

---

**Status:** ✅ Live development ready with test mode





