# 📱 Mobile App Testing Guide

**Date:** November 13, 2025  
**Purpose:** Test the mobile app with production APIs

---

## ✅ Pre-Testing Checklist

- [x] Production APIs are working (`/api/v1/dashboard` returns 401)
- [x] Mobile app is configured for production (`IS_PRODUCTION = true`)
- [x] Routes are registered and accessible
- [ ] Mobile app is rebuilt with latest code
- [ ] Android emulator/device is ready

---

## 🚀 Step 1: Rebuild Mobile App

### Option A: Clean Build (Recommended)

```powershell
cd mobile

# Clean previous builds
.\android\gradlew.bat clean -p android

# Clear Metro cache
npm start -- --reset-cache
```

**In a new terminal:**
```powershell
cd mobile
npm run android:student
```

### Option B: Quick Rebuild

```powershell
cd mobile
npm run android:student
```

---

## 🧪 Step 2: Test Authentication Flow

### 2.1 Test Tenant Selection

**Expected Behavior:**
1. App should show tenant selection screen (if not already selected)
2. Should fetch tenants from `/api/v1/tenants`
3. Should display available tenants (KTC, STXAV, etc.)

**What to Check:**
- ✅ Tenant list loads
- ✅ Can select a tenant
- ✅ Tenant is saved

**If Issues:**
- Check network connectivity
- Verify `https://admin.mapservices.in/api/v1/tenants` is accessible
- Check console logs for errors

---

### 2.2 Test OTP Send

**Steps:**
1. Enter phone number (e.g., `9999999999` for testing)
2. Tap "Send OTP"
3. Wait for OTP response

**Expected Behavior:**
- ✅ OTP request sent to `/api/v1/mobile/auth/send-otp`
- ✅ Success message displayed
- ✅ OTP input field appears

**API Call:**
```
POST https://admin.mapservices.in/api/v1/mobile/auth/send-otp
Headers:
  X-Tenant-Code: STXAV (or selected tenant)
  Content-Type: application/json
Body:
  { "phone": "9999999999" }
```

**Expected Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

---

### 2.3 Test OTP Verify

**Steps:**
1. Enter OTP (use `123456` for development bypass)
2. Tap "Verify & Login"
3. Wait for authentication

**Expected Behavior:**
- ✅ OTP verified successfully
- ✅ Auth token received
- ✅ User data loaded
- ✅ Redirected to dashboard

**API Call:**
```
POST https://admin.mapservices.in/api/v1/mobile/auth/verify-otp
Headers:
  X-Tenant-Code: STXAV
  Content-Type: application/json
Body:
  {
    "phone": "9999999999",
    "otp": "123456",
    "device_name": "student-app"
  }
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "user": {
      "id": 1,
      "name": "Student Name",
      "phone": "9999999999",
      "role": "Student",
      ...
    }
  }
}
```

---

## 📊 Step 3: Test Dashboard

### 3.1 Dashboard Load

**Expected Behavior:**
- ✅ Dashboard loads after login
- ✅ Shows greeting card with student name
- ✅ Shows service cards (Profile, Requests, Out-pass, etc.)
- ✅ Shows recent gate pass (if any)
- ✅ Shows notices (if any)

**API Calls Made:**
1. `GET /api/v1/dashboard` - Dashboard stats
2. `GET /api/v1/gate-passes?limit=1` - Recent gate pass
3. `GET /api/v1/notices?limit=3` - Latest notices
4. `GET /api/v1/auth/me` - Profile data

**What to Check:**
- ✅ All API calls succeed (200 OK)
- ✅ Data displays correctly
- ✅ No console errors
- ✅ Pull-to-refresh works

---

### 3.2 Dashboard Data Display

**Check Each Section:**

1. **Greeting Card:**
   - ✅ Shows correct greeting (Good Morning/Afternoon/Evening/Night)
   - ✅ Shows student name
   - ✅ Shows Student ID
   - ✅ Shows Room number

2. **Services Grid:**
   - ✅ All service cards visible
   - ✅ Icons display correctly
   - ✅ Tapping cards navigates correctly

3. **Recent Out-pass:**
   - ✅ Shows if gate pass exists
   - ✅ Shows status badge (color-coded)
   - ✅ Shows dates correctly

4. **Latest Notices:**
   - ✅ Shows notices if available
   - ✅ Shows notice title and description
   - ✅ Shows date correctly

---

## 🔍 Step 4: Test Other Features

### 4.1 Profile Screen

**Steps:**
1. Tap "Profile" service card
2. Navigate to Profile screen

**Expected Behavior:**
- ✅ Profile loads from `/api/v1/auth/me`
- ✅ Shows student information
- ✅ Shows tenant logo (if available)

---

### 4.2 Gate Pass Creation

**Steps:**
1. Tap "Out-pass" service card
2. Create a new gate pass request
3. Fill in details
4. Submit

**Expected Behavior:**
- ✅ Gate pass form loads
- ✅ Can fill in reason, dates, etc.
- ✅ Submission sends to `/api/v1/gate-passes` (POST)
- ✅ Success message displayed
- ✅ Redirects to gate pass list

---

### 4.3 Attendance View

**Steps:**
1. Navigate to Attendance screen
2. View attendance data

**Expected Behavior:**
- ✅ Attendance loads from `/api/v1/attendance`
- ✅ Shows attendance stats
- ✅ Shows attendance history

---

### 4.4 Notices View

**Steps:**
1. Navigate to Notices screen
2. View notices list

**Expected Behavior:**
- ✅ Notices load from `/api/v1/notices`
- ✅ Shows all notices
- ✅ Can view notice details

---

## 🐛 Troubleshooting

### Issue 1: App Can't Connect to API

**Symptoms:**
- Network errors
- Timeout errors
- "Failed to fetch" messages

**Solutions:**
1. Check internet connection
2. Verify `IS_PRODUCTION = true` in `app.config.ts`
3. Check API URL: `https://admin.mapservices.in/api/v1`
4. Verify tenant is selected
5. Check console logs for detailed errors

---

### Issue 2: 401 Unauthorized After Login

**Symptoms:**
- Login succeeds but API calls fail with 401
- Token not being sent in headers

**Solutions:**
1. Check if token is stored: `StorageService.get('auth_token')`
2. Verify token is added to headers in `api.service.ts`
3. Check if token is expired
4. Try logging out and logging in again

---

### Issue 3: 404 Not Found

**Symptoms:**
- API calls return 404
- Routes not found

**Solutions:**
1. Verify routes are registered on server
2. Check endpoint paths match server routes
3. Verify tenant code is sent in headers
4. Check server route cache is cleared

---

### Issue 4: Dashboard Shows No Data

**Symptoms:**
- Dashboard loads but shows empty/loading state
- No data displayed

**Solutions:**
1. Check API responses in console
2. Verify data structure matches expected format
3. Check if student has data (gate passes, notices, etc.)
4. Verify error handling is working correctly

---

## 📋 Testing Checklist

### Authentication
- [ ] Tenant selection works
- [ ] OTP send works
- [ ] OTP verify works
- [ ] Token is stored
- [ ] User data is loaded

### Dashboard
- [ ] Dashboard loads after login
- [ ] Greeting card displays correctly
- [ ] Service cards are visible
- [ ] Recent gate pass displays (if exists)
- [ ] Notices display (if exist)
- [ ] Pull-to-refresh works

### Navigation
- [ ] Profile screen navigates
- [ ] Gate pass screen navigates
- [ ] Attendance screen navigates
- [ ] Notices screen navigates
- [ ] Back navigation works

### API Integration
- [ ] All API calls succeed
- [ ] Data displays correctly
- [ ] Error handling works
- [ ] Loading states display
- [ ] Empty states display

---

## 📊 Expected API Responses

### Dashboard
```json
{
  "data": {
    "total_gate_passes": 5,
    "pending_gate_passes": 2,
    "approved_gate_passes": 3,
    "total_notices": 10,
    "unread_notices": 3
  }
}
```

### Gate Passes
```json
{
  "data": [
    {
      "id": 1,
      "reason": "Going home",
      "status": "approved",
      "requested_at": "2025-11-13T10:00:00Z",
      "valid_until": "2025-11-15T10:00:00Z"
    }
  ]
}
```

### Notices
```json
{
  "data": [
    {
      "id": 1,
      "title": "Important Notice",
      "description": "Notice description",
      "created_at": "2025-11-13T10:00:00Z"
    }
  ]
}
```

### Profile
```json
{
  "data": {
    "id": 1,
    "name": "Student Name",
    "phone": "9999999999",
    "student_uid": "STU001",
    "room_number": "101",
    "hostel_name": "Hostel A",
    "tenant_logo_url": "https://..."
  }
}
```

---

## ✅ Success Criteria

The mobile app is working correctly when:
1. ✅ Can authenticate successfully
2. ✅ Dashboard loads with data
3. ✅ All API calls succeed (200 OK)
4. ✅ Data displays correctly
5. ✅ Navigation works
6. ✅ Error handling works
7. ✅ Loading states work
8. ✅ Pull-to-refresh works

---

## 🎯 Next Steps After Testing

Once testing is complete:
1. Document any issues found
2. Fix bugs if any
3. Test on physical device
4. Prepare for production release

---

**Test Date:** November 13, 2025  
**Status:** Ready for Testing  
**APIs:** ✅ Working






