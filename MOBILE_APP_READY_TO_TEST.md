# 📱 Mobile App - Ready to Test

**Date:** November 13, 2025  
**Status:** ✅ **APIs WORKING - READY FOR MOBILE APP TESTING**

---

## ✅ Pre-Testing Checklist

- [x] OTP endpoints working (`send-otp` and `verify-otp`)
- [x] Authentication tokens generated correctly
- [x] All API routes registered and accessible
- [x] Test user created with proper tenant association
- [ ] Mobile app rebuilt with latest code
- [ ] Android emulator/device ready

---

## 🧪 Test Credentials

**Phone Number:** `7777777777`  
**OTP:** `123456` (bypass code - works in all environments)  
**Tenant:** `STXAV` (or select from list)

---

## 🚀 Step 1: Rebuild Mobile App

### Option A: Clean Build (Recommended)

```powershell
cd mobile

# Clean previous builds
.\android\gradlew.bat clean -p android

# Clear Metro cache and start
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

## 📋 Step 2: Test Authentication Flow

### 2.1 Tenant Selection

**Expected:**
- ✅ App shows tenant selection screen
- ✅ Tenant list loads from `/api/v1/tenants`
- ✅ Can select tenant (STXAV or KTC)
- ✅ Tenant is saved

**If Issues:**
- Check network connectivity
- Verify `https://admin.mapservices.in/api/v1/tenants` is accessible
- Check console logs

---

### 2.2 Send OTP

**Steps:**
1. Enter phone number: `7777777777`
2. Tap "Send OTP"
3. Wait for response

**Expected:**
- ✅ OTP request sent successfully
- ✅ Success message displayed
- ✅ OTP input field appears

**API Call:**
```
POST https://admin.mapservices.in/api/v1/mobile/auth/send-otp
Headers:
  X-Tenant-Code: STXAV
  Content-Type: application/json
Body:
  { "phone": "7777777777" }
```

**Expected Response:**
```json
{
  "data": {
    "message": "OTP sent successfully",
    "expires_in": 300
  }
}
```

---

### 2.3 Verify OTP

**Steps:**
1. Enter OTP: `123456`
2. Tap "Verify & Login"
3. Wait for authentication

**Expected:**
- ✅ OTP verified successfully
- ✅ Auth token received and stored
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
    "phone": "7777777777",
    "otp": "123456",
    "device_name": "student-app"
  }
```

**Expected Response:**
```json
{
  "data": {
    "token": "121|tXYrr2BBhF2a8K5ClLkyg3ymhf...",
    "user": {
      "id": "373",
      "name": "Test Student",
      "phone": "7777777777",
      "kind": "student"
    }
  }
}
```

---

## 📊 Step 3: Test Dashboard

### 3.1 Dashboard Load

**Expected:**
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
   - ✅ Shows student name: "Test Student"
   - ✅ Shows Student ID (if available)
   - ✅ Shows Room number (if available)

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

**Expected:**
- ✅ Profile loads from `/api/v1/auth/me`
- ✅ Shows student information
- ✅ Shows tenant logo (if available)
- ✅ Shows student details (ID, room, etc.)

---

### 4.2 Gate Pass Creation

**Steps:**
1. Tap "Out-pass" service card
2. Create a new gate pass request
3. Fill in details (reason, dates, etc.)
4. Submit

**Expected:**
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

**Expected:**
- ✅ Attendance loads from `/api/v1/attendance`
- ✅ Shows attendance stats
- ✅ Shows attendance history

---

### 4.4 Notices View

**Steps:**
1. Navigate to Notices screen
2. View notices list

**Expected:**
- ✅ Notices load from `/api/v1/notices`
- ✅ Shows all notices
- ✅ Can view notice details

---

## 🐛 Troubleshooting

### Issue 1: Can't Connect to API

**Symptoms:**
- Network errors
- Timeout errors
- "Failed to fetch" messages

**Solutions:**
1. Check internet connection
2. Verify `IS_PRODUCTION = true` in `mobile/src/config/app.config.ts`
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

### Issue 3: Dashboard Shows No Data

**Symptoms:**
- Dashboard loads but shows empty/loading state
- No data displayed

**Solutions:**
1. Check API responses in console
2. Verify data structure matches expected format
3. Check if student has data (gate passes, notices, etc.)
4. Verify error handling is working correctly

---

### Issue 4: OTP Not Sending

**Symptoms:**
- OTP request fails
- Error message displayed

**Solutions:**
1. Verify phone number format (should be 10 digits)
2. Check if user exists in tenant database
3. Verify tenant code is correct
4. Check console logs for error details

---

## 📋 Complete Testing Checklist

### Authentication
- [ ] Tenant selection works
- [ ] OTP send works
- [ ] OTP verify works
- [ ] Token is stored
- [ ] User data is loaded
- [ ] Redirect to dashboard works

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

## 🎯 Current Status

**APIs:** ✅ **WORKING**  
**OTP Endpoints:** ✅ **FIXED & WORKING**  
**Mobile App:** ⏳ **READY TO TEST**  
**Next Action:** Rebuild and test mobile app

---

## 📝 Test Results Template

After testing, document results:

```
Date: [Date]
Tester: [Name]

Authentication:
- [ ] Tenant selection: PASS/FAIL
- [ ] Send OTP: PASS/FAIL
- [ ] Verify OTP: PASS/FAIL

Dashboard:
- [ ] Loads: PASS/FAIL
- [ ] Data displays: PASS/FAIL
- [ ] Pull-to-refresh: PASS/FAIL

Issues Found:
- [List any issues]

Overall Status: PASS/FAIL
```

---

**Ready to Test:** ✅ **YES**  
**APIs Status:** ✅ **WORKING**  
**Test Credentials:** ✅ **READY**





