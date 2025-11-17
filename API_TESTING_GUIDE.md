# API Testing Guide for Mobile Integration

## Prerequisites

1. **Backend deployed** with updated routes (`api/routes/api.php` and `TenantController.php`)
2. **Production API URL**: `https://admin.mapservices.in/api/v1`
3. **Test tenant code**: `KTC` (or your actual tenant code)
4. **Test phone number**: Any valid phone number registered in the tenant database
5. **Test OTP**: `123456` (development bypass OTP)

## Testing Steps

### Step 1: Test Tenant List Endpoint

**Endpoint**: `GET /api/v1/tenants`

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/tenants" \
  -H "Content-Type: application/json"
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

**Verify**:
- ✅ All tenants have `apiUrl` set to `https://admin.mapservices.in/api/v1`
- ✅ Tenant codes are correct

---

### Step 2: Test Authentication Flow

#### 2.1 Send OTP

**Endpoint**: `POST /api/v1/mobile/auth/send-otp`

**Request**:
```bash
curl -X POST "https://admin.mapservices.in/api/v1/mobile/auth/send-otp" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Code: KTC" \
  -d '{
    "phone": "9999999999"
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

**Verify**:
- ✅ Response status is 200
- ✅ `success` is `true`
- ✅ No 404 errors

#### 2.2 Verify OTP

**Endpoint**: `POST /api/v1/mobile/auth/verify-otp`

**Request**:
```bash
curl -X POST "https://admin.mapservices.in/api/v1/mobile/auth/verify-otp" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Code: KTC" \
  -d '{
    "phone": "9999999999",
    "otp": "123456",
    "device_name": "student-app"
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "user": {
      "id": "1",
      "name": "Test Student",
      "email": "test@example.com",
      "phone": "9999999999",
      "role": "Student",
      ...
    }
  }
}
```

**Save the token** for subsequent requests!

**Verify**:
- ✅ Response status is 200
- ✅ Token is returned
- ✅ User data is correct
- ✅ User role is "Student"

---

### Step 3: Test Authenticated Endpoints

**Note**: Replace `{TOKEN}` with the token from Step 2.2 and `{TENANT_CODE}` with your tenant code.

#### 3.1 Dashboard

**Endpoint**: `GET /api/v1/dashboard`

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/dashboard" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: {TENANT_CODE}" \
  -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "data": {
    "stats": {
      "total_gate_passes": 5,
      "pending_gate_passes": 2,
      "total_attendance": 30,
      ...
    }
  }
}
```

**Verify**:
- ✅ Response status is 200
- ✅ Dashboard data is returned
- ✅ No 404 errors

#### 3.2 Profile

**Endpoint**: `GET /api/v1/auth/me`

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/auth/me" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: {TENANT_CODE}" \
  -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "data": {
    "id": "1",
    "name": "Test Student",
    "email": "test@example.com",
    "phone": "9999999999",
    "student": {
      "student_uid": "STU001",
      "hostel_name": "Hostel A",
      "room_number": "101",
      ...
    }
  }
}
```

**Verify**:
- ✅ Response status is 200
- ✅ User profile data is returned
- ✅ Student-specific data is included

#### 3.3 Gate Passes - List

**Endpoint**: `GET /api/v1/gate-passes`

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/gate-passes" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: {TENANT_CODE}" \
  -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "data": [
    {
      "id": "1",
      "purpose": "Going home",
      "out_date": "2024-01-15",
      "status": "approved",
      ...
    }
  ]
}
```

**Verify**:
- ✅ Response status is 200
- ✅ Gate passes list is returned
- ✅ Only student's own gate passes are returned

#### 3.4 Gate Passes - Create

**Endpoint**: `POST /api/v1/gate-passes`

**Request**:
```bash
curl -X POST "https://admin.mapservices.in/api/v1/gate-passes" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: {TENANT_CODE}" \
  -H "Content-Type: application/json" \
  -d '{
    "purpose": "Medical appointment",
    "out_date": "2024-01-20",
    "out_time": "10:00",
    "expected_in_date": "2024-01-20",
    "expected_in_time": "14:00"
  }'
```

**Expected Response**:
```json
{
  "data": {
    "id": "2",
    "purpose": "Medical appointment",
    "status": "pending",
    ...
  }
}
```

**Verify**:
- ✅ Response status is 201
- ✅ Gate pass is created
- ✅ Status is "pending"

#### 3.5 Attendance

**Endpoint**: `GET /api/v1/attendance`

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/attendance" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: {TENANT_CODE}" \
  -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "data": [
    {
      "id": "1",
      "date": "2024-01-15",
      "status": "present",
      ...
    }
  ]
}
```

**Verify**:
- ✅ Response status is 200
- ✅ Attendance records are returned

#### 3.6 Attendance Stats

**Endpoint**: `GET /api/v1/attendance/stats`

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/attendance/stats" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: {TENANT_CODE}" \
  -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "data": {
    "total_days": 30,
    "present_days": 28,
    "absent_days": 2,
    "attendance_percentage": 93.33
  }
}
```

**Verify**:
- ✅ Response status is 200
- ✅ Stats are calculated correctly

#### 3.7 Notices

**Endpoint**: `GET /api/v1/notices`

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/notices" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: {TENANT_CODE}" \
  -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "data": [
    {
      "id": "1",
      "title": "Hostel Rules Update",
      "description": "...",
      "created_at": "2024-01-15T10:00:00Z"
    }
  ]
}
```

**Verify**:
- ✅ Response status is 200
- ✅ Notices are returned

#### 3.8 Tickets/Complaints - List

**Endpoint**: `GET /api/v1/tickets`

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/tickets" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: {TENANT_CODE}" \
  -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "data": [
    {
      "id": "1",
      "title": "AC not working",
      "status": "open",
      ...
    }
  ]
}
```

**Verify**:
- ✅ Response status is 200
- ✅ Tickets are returned

---

## Error Scenarios to Test

### 1. Missing Tenant Code

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/dashboard" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json"
```

**Expected Response** (400):
```json
{
  "errors": {
    "status": 400,
    "code": "MISSING_TENANT_CODE",
    "title": "Tenant Code Required",
    "detail": "X-Tenant-Code header is required for mobile API requests."
  }
}
```

### 2. Invalid Tenant Code

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/dashboard" \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: INVALID" \
  -H "Content-Type: application/json"
```

**Expected Response** (404):
```json
{
  "errors": {
    "status": 404,
    "code": "TENANT_NOT_FOUND",
    "title": "Invalid Tenant",
    "detail": "The specified tenant code does not exist."
  }
}
```

### 3. Missing Authentication Token

**Request**:
```bash
curl -X GET "https://admin.mapservices.in/api/v1/dashboard" \
  -H "X-Tenant-Code: {TENANT_CODE}" \
  -H "Content-Type: application/json"
```

**Expected Response** (401):
```json
{
  "message": "Unauthenticated."
}
```

---

## Mobile App Testing

### Using React Native Debugger

1. **Enable Network Inspector**:
   - Open React Native Debugger
   - Go to Network tab
   - Enable "Preserve log"

2. **Monitor API Calls**:
   - Check that `X-Tenant-Code` header is sent with all requests
   - Verify `Authorization` header is present for authenticated requests
   - Check response status codes

### Using Chrome DevTools

1. **Connect to Metro**:
   - Open Chrome DevTools
   - Go to Network tab
   - Filter by "XHR" or "Fetch"

2. **Inspect Requests**:
   - Check request headers
   - Check request URLs
   - Check response data

---

## Common Issues & Solutions

### Issue 1: 404 Not Found

**Possible Causes**:
- Route not registered correctly
- Wrong endpoint URL
- Missing `/api/v1` prefix

**Solution**:
- Verify route is in `api/routes/api.php`
- Check route is inside `Route::prefix('v1')->group()`
- Ensure endpoint matches mobile app config

### Issue 2: 400 Missing Tenant Code

**Possible Causes**:
- `X-Tenant-Code` header not sent
- Header name misspelled

**Solution**:
- Check `api.service.ts` adds header correctly
- Verify tenant is selected in mobile app
- Check header name is exactly `X-Tenant-Code`

### Issue 3: 401 Unauthorized

**Possible Causes**:
- Token expired
- Token not sent
- Token invalid

**Solution**:
- Re-authenticate to get new token
- Check `Authorization` header format: `Bearer {token}`
- Verify token is stored correctly

### Issue 4: 403 Tenant Suspended

**Possible Causes**:
- Tenant status is not "active"
- Tenant is suspended or archived

**Solution**:
- Check tenant status in database
- Update tenant status to "active"
- Verify `canAccess()` method logic

---

## Performance Testing

### Load Testing

Use tools like Apache Bench or JMeter to test:

```bash
# Test 100 requests with 10 concurrent connections
ab -n 100 -c 10 \
  -H "Authorization: Bearer {TOKEN}" \
  -H "X-Tenant-Code: {TENANT_CODE}" \
  "https://admin.mapservices.in/api/v1/dashboard"
```

### Response Time Targets

- Authentication: < 500ms
- Dashboard: < 1s
- List endpoints: < 800ms
- Create endpoints: < 1s

---

## Next Steps After Testing

1. **Document any issues** found during testing
2. **Fix bugs** identified
3. **Update API documentation** if endpoints changed
4. **Monitor production logs** for errors
5. **Set up error tracking** (Sentry, etc.)
6. **Create monitoring dashboards** for API health

---

## Support

If you encounter issues:
1. Check backend logs: `storage/logs/laravel.log`
2. Check API response errors
3. Verify tenant code exists in database
4. Verify user exists and has correct role
5. Check database connectivity

