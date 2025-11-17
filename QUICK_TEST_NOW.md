# 🚀 Quick Test - Step by Step

**Date:** November 13, 2025  
**Status:** Testing Now

---

## ✅ Step 1: Verify Configuration

**File:** `mobile/src/config/app.config.ts`
- ✅ `IS_PRODUCTION = true` ✓
- ✅ `API_BASE_DOMAIN = 'admin.mapservices.in'` ✓
- ✅ `CENTRAL_API_URL = 'https://admin.mapservices.in/api/v1'` ✓

**Status:** ✅ Configuration Verified

---

## 🔨 Step 2: Rebuild App

**Command:**
```powershell
cd mobile
npm run android:student
```

**Expected:**
- Metro bundler starts
- App builds
- App installs on device/emulator
- App launches

**Time:** ~2-5 minutes

---

## 🔐 Step 3: Test Login

### 3.1 Select Tenant
- App should show tenant selection
- Select: **STXAV**

### 3.2 Send OTP
- Enter phone: **7777777777**
- Tap "Send OTP"
- Should see: "OTP sent successfully"

### 3.3 Verify OTP
- Enter OTP: **123456**
- Tap "Verify & Login"
- Should authenticate successfully
- Should redirect to dashboard

---

## 📊 Step 4: Verify Dashboard

**Check:**
- ✅ Dashboard loads
- ✅ Shows greeting card with "Test Student"
- ✅ Shows service cards
- ✅ Shows recent gate pass (if any)
- ✅ Shows latest notices (if any)
- ✅ No errors in console

---

## 🐛 Troubleshooting

### Issue: Metro won't start
**Fix:** 
```powershell
cd mobile
npm start -- --reset-cache
```

### Issue: Build fails
**Fix:**
```powershell
cd mobile/android
.\gradlew clean
cd ..
npm run android:student
```

### Issue: Can't connect to API
**Fix:** Check `IS_PRODUCTION = true` in `app.config.ts`

### Issue: OTP not sending
**Fix:** Verify phone format (10 digits) and tenant code

---

## ✅ Success Criteria

**Test is successful when:**
- ✅ App builds and launches
- ✅ Can select tenant
- ✅ OTP send works
- ✅ OTP verify works
- ✅ Dashboard loads
- ✅ Data displays correctly

---

**Status:** ⏳ Testing in Progress





