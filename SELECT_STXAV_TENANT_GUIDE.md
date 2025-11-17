# 📱 Select STXAV Tenant - Step by Step

**Status:** App data cleared - Ready to select tenant

---

## ✅ Step 1: App Data Cleared

App data has been cleared. The app should now open fresh.

---

## 📱 Step 2: What You Should See

When the app opens, you should see one of these:

### Option A: Tenant Selection Screen
- List of available tenants
- **STXAV** should be in the list
- **Select STXAV** (tap on it)

### Option B: Login Screen Directly
- If login screen appears directly
- The app might auto-select KTC
- We need to force tenant selection

---

## 🎯 Step 3: Select STXAV Tenant

### If You See Tenant Selection:
1. Look for **STXAV** in the list
2. **Tap on STXAV** to select it
3. App should save the selection
4. Then proceed to login

### If You See Login Screen:
1. We need to check if tenant selection is accessible
2. Look for a "Change Tenant" or "Select Tenant" option
3. Or we may need to modify the app to show tenant selection

---

## 🔐 Step 4: After Selecting STXAV

Once STXAV is selected:

1. **Enter Phone:** `7777777777`
2. **Tap "Send OTP"**
3. **Check Console:** Should show `tenant: 'STXAV'`
4. **OTP Input Should Appear**
5. **Enter OTP:** `123456`
6. **Tap "Verify & Login"**
7. **Dashboard Should Load**

---

## 🔍 What to Check

### In Metro Console:
Look for:
```
[API Request] {
  tenant: 'STXAV'  ← Should be STXAV, not KTC
}
```

### On App Screen:
- Tenant selection screen appears
- STXAV is visible in the list
- Can select STXAV

---

## ⚠️ If Tenant Selection Doesn't Appear

If login screen appears directly:

1. **Check if there's a way to change tenant:**
   - Look for settings/options
   - Check if there's a tenant selector

2. **We may need to modify the app:**
   - Force tenant selection screen
   - Or change default tenant to STXAV

---

## ✅ Success Criteria

**Tenant selection is successful when:**
- ✅ STXAV is selected
- ✅ Console shows `tenant: 'STXAV'` in API requests
- ✅ OTP send works with `7777777777`
- ✅ OTP input appears
- ✅ Login succeeds

---

**Status:** ⏳ Waiting for tenant selection  
**Next:** Select STXAV when app opens





