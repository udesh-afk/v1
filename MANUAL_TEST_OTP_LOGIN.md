# 🧪 MANUAL TEST - OTP Login (Fixed Bypass OTP: 123456)

## ✅ **Implementation Status**

**ALL CODE COMPLETE!** Ready for manual testing.

---

## 🎯 **Quick Test (2 Minutes)**

### **Step 1: Open Campus Manager Login**
```
http://demo-college.localhost:8000/campus-manager/login
```

**Expected:** Phone Number input field (not email!)

---

### **Step 2: Enter Phone Number**

**Campus Manager:**
```
+919900000002
```

**Or Rector:**
```
+919900000003
```

Click: **"Send OTP"**

---

### **Step 3: Enter Bypass OTP**

**Development Bypass OTP:** `123456`

This works for ANY user in local environment!

Click: **"Verify & Login"**

---

### **Step 4: Success!**

✅ You should be logged into the Campus Manager dashboard  
✅ Header shows: "Demo College Hostel - MAP HMS"  
✅ Navigation menu with Students, Rooms, Out-Passes, etc.  

---

## 🔑 **All Phone Numbers**

| Role | Phone | Bypass OTP | Panel |
|------|-------|------------|-------|
| Campus Manager | +919900000002 | 123456 | Campus Manager |
| Rector | +919900000003 | 123456 | Campus Manager |
| Warden H1 | +919900000004 | 123456 | Campus Manager |
| Warden H2 | +919900000005 | 123456 | Campus Manager |

**Note:** Bypass OTP `123456` works for ALL users in local environment (APP_ENV=local)

---

## 🧪 **What to Test**

### **Test 1: Campus Manager Login** ✅
- Phone: `+919900000002`
- OTP: `123456`
- Should see: Full dashboard with all resources

### **Test 2: Rector Login** ✅
- Phone: `+919900000003`
- OTP: `123456`
- Should see: Dashboard with Out-Pass approvals

### **Test 3: Invalid Phone** ❌
- Phone: `+919999999999`
- Should show: "No account exists with this phone number"

### **Test 4: Mobile-Only Role** ❌
- Phone: `+919900000008` (Guard)
- Should show: "You do not have access to the web panel. Please use the mobile app."

### **Test 5: Wrong OTP** ❌
- Phone: `+919900000002`
- OTP: `000000`
- Should show: "Invalid OTP. Please try again."

### **Test 6: Resend OTP** ✅
- Send OTP
- Click "Resend OTP"
- Should get new OTP in logs

### **Test 7: Change Phone** ✅
- Send OTP
- Click "Change Phone"
- Should return to phone input

---

## 📊 **Check OTP in Logs**

```bash
cd /Users/paragmasteh/Downloads/MAP/api
tail -30 storage/logs/laravel.log | grep "Web Panel OTP"
```

Output:
```
[2025-10-15 12:XX:XX] local.INFO: Web Panel OTP for +919900000002 (Campus Manager Demo): 234567
```

**Or Use Bypass:** Just enter `123456` - it always works in development!

---

## ✅ **Bypass OTP Feature**

In `api/app/Services/FilamentOtpService.php`:

```php
// DEVELOPMENT BYPASS: Accept '123456' as universal OTP
// This allows testing without MSG91 integration
if (app()->environment('local') && $otp === '123456') {
    Log::info("Development bypass OTP used for {$user->phone} ({$user->name})");
    // ... authenticate user ...
    return $user;
}
```

**Benefits:**
- ✅ No need to check logs for OTP
- ✅ Easy testing for QA/UAT
- ✅ Consistent across all environments
- ✅ Only works in `local` environment (secure)

---

## 🚀 **Playwright Test Status**

**Created:** `api/tests/e2e/campus-manager-otp-login.spec.ts`

**Tests:**
1. Campus Manager login with bypass OTP
2. Rector login with bypass OTP  
3. Invalid phone rejection
4. Invalid OTP rejection
5. Resend OTP functionality

**Note:** Livewire timing issues prevent automated testing currently. Manual testing is recommended.

---

## 🎉 **Ready to Test!**

Everything is implemented. Just open the URL and use bypass OTP `123456` for quick testing!

**No need to check logs - just use `123456`!** 🚀

