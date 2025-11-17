# ✅ Post-Deployment Testing Guide

## 🎯 Quick Verification (No App Rebuild Needed!)

We can test the APIs directly without rebuilding the mobile app. Let's verify everything is working!

## 📋 Step 1: Test API Endpoints Directly

### Test 1: Tenant List Endpoint

```powershell
curl -X GET "https://admin.mapservices.in/api/v1/tenants" -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "tenants": [
    {
      "id": "1",
      "code": "KTC",
      "name": "KTC",
      "domain": "ktc",
      "apiUrl": "https://admin.mapservices.in/api/v1"
    }
  ]
}
```

**✅ Success Criteria**: 
- Returns JSON (not error)
- All tenants have `apiUrl: "https://admin.mapservices.in/api/v1"`

### Test 2: Authentication Flow

**Send OTP**:
```powershell
curl -X POST "https://admin.mapservices.in/api/v1/mobile/auth/send-otp" `
  -H "Content-Type: application/json" `
  -H "X-Tenant-Code: KTC" `
  -d '{\"phone\": \"9999999999\"}'
```

**Expected**: `{"success": true, "message": "..."}`

**Verify OTP**:
```powershell
curl -X POST "https://admin.mapservices.in/api/v1/mobile/auth/verify-otp" `
  -H "Content-Type: application/json" `
  -H "X-Tenant-Code: KTC" `
  -d '{\"phone\": \"9999999999\", \"otp\": \"123456\", \"device_name\": \"test\"}'
```

**Expected**: `{"success": true, "data": {"token": "...", "user": {...}}}`

**Save the token** for next tests!

### Test 3: Dashboard Endpoint (Most Important!)

**Without Token** (should return 401/400, NOT 404):
```powershell
curl -X GET "https://admin.mapservices.in/api/v1/dashboard" `
  -H "Content-Type: application/json" `
  -H "X-Tenant-Code: KTC"
```

**Expected**: 
- ✅ Status: 401 (Unauthorized) or 400 (Missing auth)
- ❌ Status: 404 (Not Found) = Routes not working!

**With Token** (replace {TOKEN} with actual token):
```powershell
curl -X GET "https://admin.mapservices.in/api/v1/dashboard" `
  -H "Authorization: Bearer {TOKEN}" `
  -H "X-Tenant-Code: KTC" `
  -H "Content-Type: application/json"
```

**Expected**: 
- ✅ Status: 200
- ✅ Returns dashboard data (JSON)
- ❌ Status: 404 = Routes not working!

### Test 4: Other Endpoints

**Gate Passes**:
```powershell
curl -X GET "https://admin.mapservices.in/api/v1/gate-passes" `
  -H "Authorization: Bearer {TOKEN}" `
  -H "X-Tenant-Code: KTC"
```

**Expected**: Status 200 (or 401 if token invalid), NOT 404

**Attendance**:
```powershell
curl -X GET "https://admin.mapservices.in/api/v1/attendance" `
  -H "Authorization: Bearer {TOKEN}" `
  -H "X-Tenant-Code: KTC"
```

**Expected**: Status 200 (or 401), NOT 404

**Notices**:
```powershell
curl -X GET "https://admin.mapservices.in/api/v1/notices" `
  -H "Authorization: Bearer {TOKEN}" `
  -H "X-Tenant-Code: KTC"
```

**Expected**: Status 200 (or 401), NOT 404

## 📋 Step 2: Automated Test Script

Run the automated test script:

```powershell
cd mobile
npm install axios  # if not already installed
node test-api-connection.js
```

This will automatically test:
- ✅ Tenant list
- ✅ Authentication (send/verify OTP)
- ✅ Dashboard
- ✅ Profile
- ✅ Gate passes
- ✅ Error handling

## 📱 Step 3: Test with Mobile App

**No rebuild needed if app is already installed!** Just:

1. **Launch the app** (if already installed)
2. **Clear app data** (to reset any cached errors):
   - Android: Settings → Apps → MAP HMS Student → Clear Data
   - Or uninstall and reinstall

3. **Test Login**:
   - Enter phone number
   - Send OTP
   - Verify OTP
   - Should login successfully

4. **Check Dashboard**:
   - Dashboard should load
   - No 404 errors in console
   - Data should display

5. **Check Console Logs**:
   - Open React Native Debugger or Chrome DevTools
   - Check Network tab
   - Verify:
     - ✅ URLs are `https://admin.mapservices.in/api/v1/...`
     - ✅ `X-Tenant-Code` header is present
     - ✅ Status codes are 200 (not 404)

## ✅ Success Indicators

**APIs are working if**:
- ✅ Tenant list returns correct API URLs
- ✅ Authentication works (OTP send/verify)
- ✅ Dashboard endpoint returns 200 (with token) or 401 (without token), NOT 404
- ✅ Other endpoints return 200 or 401, NOT 404
- ✅ Mobile app can login
- ✅ Mobile app dashboard loads
- ✅ No 404 errors in mobile app console

## 🐛 If Tests Fail

### Issue: Still Getting 404 Errors

**Check**:
1. Route cache was cleared: Ask colleague to verify
2. Routes are registered: Ask colleague to run `php artisan route:list --path=api/v1`
3. Container was restarted: Ask colleague to verify

**Fix**:
```bash
# On AWS server
sudo docker exec map-hms-app php artisan route:clear
sudo docker exec map-hms-app php artisan route:cache
sudo docker restart map-hms-app
```

### Issue: Authentication Fails

**Check**:
- Tenant code is correct
- Phone number exists in database
- OTP endpoint is accessible

### Issue: Mobile App Still Shows Errors

**Try**:
1. Clear app data
2. Reinstall app
3. Check console logs for actual error messages

## 📊 Quick Test Checklist

- [ ] Tenant list endpoint works
- [ ] Authentication works (send/verify OTP)
- [ ] Dashboard endpoint accessible (not 404)
- [ ] Gate passes endpoint accessible (not 404)
- [ ] Attendance endpoint accessible (not 404)
- [ ] Notices endpoint accessible (not 404)
- [ ] Mobile app can login
- [ ] Mobile app dashboard loads
- [ ] No 404 errors in console

---

## 🎯 Recommendation

**Start with Step 1** (API tests) - no rebuild needed!
- If APIs work → Test mobile app
- If APIs don't work → Ask colleague to check deployment

**Then Step 2** (automated tests) - quick verification

**Finally Step 3** (mobile app) - if APIs are working

---

**Let's test!** Start with the curl commands above. 🚀

