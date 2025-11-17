# 🔧 Fix: OTP Input Not Appearing for 7777777777

**Issue:** OTP input field doesn't appear after tapping "Send OTP" for `7777777777`

---

## 🔍 Root Cause

The OTP input field only appears when:
1. ✅ Phone number is valid (10 digits)
2. ✅ "Send OTP" button is tapped
3. ✅ API call succeeds (`sendOTP` returns success)
4. ✅ `otpSent` state is set to `true`

If the API call fails, the OTP input won't appear.

---

## ✅ Solution Steps

### Step 1: Check Tenant Selection

**The app needs a tenant selected before making API calls.**

1. **Check if tenant is selected:**
   - The app should show tenant selection screen first
   - Or it should auto-select KTC (default for student app)

2. **Select STXAV tenant:**
   - If tenant selection screen appears, select **STXAV**
   - This is required for the API call to work

### Step 2: Check Console Logs

**Open Metro bundler console and look for:**

1. **API Request Log:**
   ```
   [API Request] {
     method: 'POST',
     url: 'https://admin.mapservices.in/api/v1/mobile/auth/send-otp',
     tenant: 'STXAV' or 'KTC',
     hasToken: false
   }
   ```

2. **API Error Log (if fails):**
   ```
   [API Error] {
     url: '/mobile/auth/send-otp',
     status: 404 or 500,
     message: 'Error message'
   }
   ```

### Step 3: Common Issues

#### Issue 1: No Tenant Selected
**Symptom:** API call fails with 400 or missing tenant error  
**Fix:** Select tenant (STXAV) before sending OTP

#### Issue 2: User Doesn't Exist
**Symptom:** API returns 404 "User not found"  
**Fix:** User `7777777777` needs to exist in STXAV tenant database

#### Issue 3: Network Error
**Symptom:** Network timeout or connection error  
**Fix:** Check internet connection, verify API URL

#### Issue 4: API Error
**Symptom:** 500 server error  
**Fix:** Check server logs, verify OTP endpoint is working

---

## 🧪 Quick Test

### Option 1: Use Test Mode (Easiest)
**Use:** `9999999999` / OTP: `123456`
- Bypasses API
- Works immediately
- No tenant needed

### Option 2: Fix API Call for 7777777777

1. **Ensure tenant is selected:**
   - App should show tenant selection
   - Select **STXAV**

2. **Check console for errors:**
   - Look for API error messages
   - Check if tenant code is being sent

3. **Verify user exists:**
   - User `7777777777` must exist in STXAV tenant database
   - Check backend database

4. **Test API directly:**
   ```powershell
   # Test if OTP endpoint works
   curl -X POST "https://admin.mapservices.in/api/v1/mobile/auth/send-otp" `
     -H "X-Tenant-Code: STXAV" `
     -H "Content-Type: application/json" `
     -d '{"phone":"7777777777"}'
   ```

---

## 🔍 Debug Checklist

- [ ] Tenant is selected (STXAV or KTC)
- [ ] Phone number is exactly 10 digits: `7777777777`
- [ ] "Send OTP" button is tapped
- [ ] Console shows API request being made
- [ ] Console shows API response (success or error)
- [ ] No network errors in console
- [ ] User exists in database for selected tenant

---

## 📱 What Should Happen

1. Enter phone: `7777777777`
2. Tap "Send OTP"
3. **Console shows:** API request with tenant code
4. **API responds:** Success (200 OK)
5. **Alert shows:** "OTP sent successfully"
6. **OTP input appears:** Below phone input
7. **Button changes:** "Send OTP" → "Verify & Login"

---

## ⚠️ If Still Not Working

### Check Console Logs:
1. Open Metro bundler terminal
2. Look for `[API Request]` logs
3. Look for `[API Error]` logs
4. Share error messages

### Common Error Messages:

**"User not found"**
- User doesn't exist in database
- Use `9999999999` for test mode instead

**"Missing tenant code"**
- Tenant not selected
- Select tenant first

**"Network error"**
- Check internet connection
- Verify API URL is correct

**"500 Server Error"**
- Backend issue
- Check server logs

---

## ✅ Quick Fix

**For immediate testing, use:**
- Phone: `9999999999`
- OTP: `123456`
- This bypasses API and works immediately

**For real API testing:**
- Ensure tenant is selected
- Check console logs for errors
- Verify user exists in database

---

**Status:** 🔍 Debugging required  
**Next:** Check console logs and tenant selection





