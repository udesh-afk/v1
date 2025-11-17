# Quick Start Testing Guide

## Prerequisites

1. **Backend deployed** with updated routes
2. **Node.js installed** (for running test script)
3. **Test tenant code** available (e.g., `KTC`)
4. **Test phone number** registered in tenant database

## Quick Test Options

### Option 1: Automated Test Script (Recommended)

1. **Install dependencies** (if not already installed):
   ```bash
   cd mobile
   npm install axios
   ```

2. **Update test configuration** in `test-api-connection.js`:
   - Set `TEST_TENANT_CODE` to your tenant code
   - Set `TEST_PHONE` to your test phone number

3. **Run the test script**:
   ```bash
   node test-api-connection.js
   ```

The script will automatically test:
- ✅ Tenant list endpoint
- ✅ OTP send/verify
- ✅ Dashboard endpoint
- ✅ Profile endpoint
- ✅ Gate passes endpoint
- ✅ Error handling

### Option 2: Manual Testing with curl

#### Test 1: Tenant List
```bash
curl -X GET "https://admin.mapservices.in/api/v1/tenants" \
  -H "Content-Type: application/json"
```

**Expected**: List of tenants with `apiUrl: "https://admin.mapservices.in/api/v1"`

#### Test 2: Send OTP
```bash
curl -X POST "https://admin.mapservices.in/api/v1/mobile/auth/send-otp" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Code: KTC" \
  -d '{"phone": "9999999999"}'
```

**Expected**: `{"success": true, "message": "..."}`

#### Test 3: Verify OTP
```bash
curl -X POST "https://admin.mapservices.in/api/v1/mobile/auth/verify-otp" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Code: KTC" \
  -d '{"phone": "9999999999", "otp": "123456", "device_name": "test"}'
```

**Expected**: `{"success": true, "data": {"token": "...", "user": {...}}}`

**Save the token** for next tests!

#### Test 4: Dashboard (Replace {TOKEN} with actual token)
```bash
curl -X GET "https://admin.mapservices.in/api/v1/dashboard" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: KTC" \
  -H "Content-Type: application/json"
```

**Expected**: Dashboard data (not 404!)

#### Test 5: Profile
```bash
curl -X GET "https://admin.mapservices.in/api/v1/auth/me" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: KTC" \
  -H "Content-Type: application/json"
```

**Expected**: User profile data

### Option 3: Test with Mobile App

1. **Launch the mobile app** in emulator/device
2. **Open React Native Debugger** or Chrome DevTools
3. **Enable Network Inspector**
4. **Login** with test credentials
5. **Check Network tab** for API calls:
   - Verify `X-Tenant-Code` header is present
   - Verify requests go to `https://admin.mapservices.in/api/v1/...`
   - Check response status codes (should be 200, not 404)

## Common Issues & Quick Fixes

### Issue: 404 Not Found

**Check**:
1. Routes are deployed: Verify `api/routes/api.php` has the new routes
2. Route cache cleared: Run `php artisan route:clear && php artisan route:cache`
3. Endpoint URL is correct: Should be `/api/v1/{endpoint}` not `/api/v1/mobile/{endpoint}`

### Issue: 400 Missing Tenant Code

**Check**:
1. `X-Tenant-Code` header is being sent
2. Tenant is selected in mobile app
3. Header name is exactly `X-Tenant-Code` (case-sensitive)

### Issue: 401 Unauthorized

**Check**:
1. Token is valid and not expired
2. `Authorization` header format: `Bearer {token}`
3. User is authenticated

### Issue: 403 Tenant Suspended

**Check**:
1. Tenant status in database is "active"
2. Tenant is not suspended or archived

## Success Indicators

✅ **All tests pass** - API integration is working!
✅ **No 404 errors** - Routes are accessible
✅ **Dashboard loads** - Tenant-specific endpoints work
✅ **Data is returned** - Controllers are functioning

## Next Steps After Testing

1. **If tests pass**: 
   - Deploy to production
   - Monitor logs for any issues
   - Test with real users

2. **If tests fail**:
   - Check error messages
   - Verify backend deployment
   - Review logs
   - Fix issues and retest

## Support

If you encounter issues:
1. Check `API_TESTING_GUIDE.md` for detailed testing
2. Review `MOBILE_API_INTEGRATION_SOLUTION.md` for solution details
3. Check backend logs: `storage/logs/laravel.log`
4. Verify tenant configuration in database

