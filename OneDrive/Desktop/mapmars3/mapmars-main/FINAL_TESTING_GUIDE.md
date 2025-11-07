# 🎯 FINAL TESTING GUIDE - Complete Student App

**Status:** ✅ READY FOR TESTING  
**Date:** October 8, 2025

---

## 🎉 What's Ready

### ✅ Complete OTP-Based Login
- Phone number authentication
- 6-digit OTP
- Auto-fill OTP in development
- 5-minute countdown timer
- Resend functionality

### ✅ All Student App Screens
1. **Home/Notices** - 5 sample notices
2. **Out-Pass Management** - 4 out-passes (approved, pending, declined, expired)
3. **Payments** - Ready for testing
4. **Profile** - Complete student information

### ✅ Backend Integration
- Laravel API running on http://192.168.29.90:8000
- Expo server on http://localhost:8082
- Real-time data from database
- Dummy data seeded

---

## 📱 QUICK START (3 Steps)

### Step 1: Ensure Servers Are Running

**Check if running:**
```bash
ps aux | grep -E "php artisan serve|expo start" | grep -v grep
```

**If not running, start them:**

**Backend:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
php artisan serve --host=0.0.0.0 --port=8000
```

**Mobile:**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
npx expo start --port 8082 --clear
```

### Step 2: Open in Expo Go

**Scan QR code or enter:**
```
exp://127.0.0.1:8082
```

### Step 3: Login

1. **Phone:** `+919900000999` (pre-filled)
2. **Tap:** "Send OTP"
3. **OTP auto-fills** (check screen or logs)
4. **Tap:** "Verify & Login"
5. ✅ **You're in!**

---

## 🧪 COMPLETE TEST PLAN

### Test 1: OTP Login Flow ✅

**Steps:**
1. Open app
2. See OTP login screen
3. Phone number pre-filled: `+919900000999`
4. Tap "Send OTP"
5. **Expected:** 
   - Loading indicator
   - Success message "OTP Sent to +919900000999"
   - Countdown timer starts (5:00)
   - OTP auto-filled (Dev mode)
6. Tap "Verify & Login"
7. **Expected:**
   - Loading indicator
   - Login successful
   - Navigate to Home screen

**Check Console Logs:**
```
✅ API POST /auth/send-otp - 200
LOG  [Analytics] Track: otp_sent
✅ API POST /auth/verify-otp - 200
LOG  [SecureStorage] Storing token
LOG  [Analytics] Track: otp_login_success
```

---

### Test 2: Home/Notices Screen ✅

**Expected to see:** 5 notices

1. Exam Schedule Released
2. Sports Day Announcement  
3. Welcome to New Semester
4. Hostel Maintenance Notice
5. Library Extended Hours

**Actions to test:**
- Pull to refresh (drag down)
- Scroll through notices
- Each notice shows:
  - Title
  - Body text
  - Published date

---

### Test 3: Out-Pass Management ✅

#### 3a. View Out-Pass List

**Expected:** 4 out-passes

1. **Approved** - Going to city center (valid today)
2. **Pending** - Family function (requested 2 hours ago)
3. **Approved** - Doctor appointment (expired, from 7 days ago)
4. **Declined** - Meeting friends (from 10 days ago)

**Actions to test:**
- Pull to refresh
- Tap on any out-pass card
- See status colors:
  - 🟡 Pending = Amber
  - 🟢 Approved = Green
  - 🔴 Declined = Red
  - ⚫ Expired = Gray

#### 3b. View Out-Pass Detail

**Steps:**
1. Tap on any out-pass
2. **Expected:**
   - Full details shown
   - Reason, status, dates
   - Optional note
   - "Back to Out-Passes" button

#### 3c. Create New Out-Pass

**Steps:**
1. Tap "+ Request New" button
2. **Expected:** Create out-pass form
3. Select reason (Normal/Leave/Sick)
4. Toggle overnight stay
5. Add optional note
6. Tap "Submit Request"
7. **Expected:**
   - Success message
   - Navigate back to list
   - New out-pass appears in list

**API Call to Check:**
```bash
curl -X POST http://192.168.29.90:8000/api/v1/outpasses \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason":"normal","overnight":false,"note":"Test"}'
```

---

### Test 4: Payments Screen ✅

#### 4a. Payment History

**Expected:** 
- Empty or test payments (if any exist)
- Pull to refresh works
- Shows paid/failed payments

#### 4b. Pending Payments

**Expected:**
- Shows pending payments (if any)
- "Pay Now" button visible
- Tap shows payment simulation alert

---

### Test 5: Profile Screen ✅

**Expected to see:**

**Personal Information:**
- Name: Test Student
- Student ID: STU001
- Phone: +919900000999
- Email: teststudent@example.com

**Accommodation Details:**
- Hostel: Demo Hostel
- (Room/Bed may be empty - that's OK)

**Actions to test:**
- Pull to refresh
- Tap "Logout" button
- **Expected:**
  - Confirmation dialog
  - "Are you sure you want to logout?"
  - Tap "Logout"
  - Returns to OTP login screen

---

### Test 6: Logout Functionality ✅

**Steps:**
1. Navigate to Profile tab
2. Scroll to bottom
3. Tap "Logout" button
4. **Expected:** Alert dialog
5. Tap "Logout" (not Cancel)
6. **Expected:**
   - Loading indicator
   - Navigate to login screen
   - Token cleared from storage

**API Call:**
```
POST /api/v1/auth/logout
```

**Check Console:**
```
✅ API POST /auth/logout - 204
LOG  [Analytics] Track: logout
LOG  [SecureStorage] Removing token
```

---

### Test 7: Navigation ✅

**Bottom Tab Navigation:**

1. **🏠 Home** - Notices list
2. **🚪 Out-Pass** - Out-pass management  
3. **💳 Payments** - Payment history
4. **👤 Profile** - Student profile

**Actions to test:**
- Tap each tab
- Active tab highlighted (#1E56D9 blue)
- Inactive tabs gray
- Tab switches instantly
- Content persists between tabs

---

### Test 8: Pull-to-Refresh ✅

**Test on all these screens:**
- Home/Notices ✅
- Out-Pass List ✅
- Payment History ✅
- Profile ✅

**Steps:**
1. Drag screen down from top
2. **Expected:**
   - Spinner appears
   - Data reloads
   - Spinner disappears

---

### Test 9: Error Handling ✅

#### 9a. Invalid OTP

**Steps:**
1. Request OTP
2. Change the auto-filled OTP
3. Enter wrong 6 digits
4. Tap "Verify & Login"
5. **Expected:**
   - Error message
   - "Invalid OTP" alert
   - Stay on login screen

#### 9b. Network Error

**Steps:**
1. Stop backend server
2. Try to login
3. **Expected:**
   - "NETWORK_ERROR" message
   - Error alert

#### 9c. Expired OTP

**Steps:**
1. Request OTP
2. Wait 5+ minutes
3. Try to verify
4. **Expected:**
   - "Invalid or expired OTP" error

---

## 📊 API Testing Commands

### 1. Test OTP Flow
```bash
# Send OTP
curl -X POST http://192.168.29.90:8000/api/v1/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"+919900000999","device_name":"test"}'

# Response: {"data":{"message":"OTP sent successfully","expires_in":300,"otp":"123456"}}

# Verify OTP (use OTP from above)
curl -X POST http://192.168.29.90:8000/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"+919900000999","otp":"123456","device_name":"test"}'

# Response: {"data":{"token":"xxx","user":{...}}}
```

### 2. Test Authenticated Endpoints
```bash
# Get user profile
curl http://192.168.29.90:8000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get notices
curl http://192.168.29.90:8000/api/v1/notices \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get out-passes
curl http://192.168.29.90:8000/api/v1/outpasses?mine=true \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get profile
curl http://192.168.29.90:8000/api/v1/me/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Create Out-Pass
```bash
curl -X POST http://192.168.29.90:8000/api/v1/outpasses \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "normal",
    "overnight": false,
    "note": "Test out-pass from curl"
  }'
```

---

## 🐛 Troubleshooting

### Problem: Can't see OTP Login screen

**Solution:**
```bash
# Kill all expo processes
pkill -9 -f "expo start"

# Clear cache and restart
cd /Users/paragmasteh/Downloads/MAP/mobile
rm -rf node_modules/.cache
npx expo start --port 8082 --clear
```

### Problem: OTP not auto-filling

**Check:**
1. Make sure you're in development mode
2. Look for "🔧 Dev OTP: xxx" on screen
3. Check backend logs for OTP code

**Backend logs:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
tail -f storage/logs/laravel.log | grep "OTP Login"
```

### Problem: "NETWORK_ERROR" on login

**Check:**
1. Backend running? `curl http://192.168.29.90:8000/api/v1/health`
2. Phone and computer on same WiFi?
3. API_BASE correct in app.config.json?

**Fix:**
```bash
# Check API base
cat /Users/paragmasteh/Downloads/MAP/mobile/app.config.json | grep API_BASE
# Should show: "API_BASE": "http://192.168.29.90:8000/api/v1"
```

### Problem: Logout returns 500 error

**Check backend logs:**
```bash
tail -50 /Users/paragmasteh/Downloads/MAP/api/storage/logs/laravel.log
```

**Test logout endpoint:**
```bash
curl -X POST http://192.168.29.90:8000/api/v1/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN"
# Should return: 204 No Content
```

### Problem: Out-passes not showing

**Check database:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
php artisan tinker --execute="
echo 'Out-passes: ' . App\Models\Domain\OutPass\OutPass::count();
"
```

**Re-seed if needed:**
```bash
php artisan db:seed --class=StudentDummyDataSeeder
```

---

## ✅ Success Checklist

Use this to verify everything is working:

- [ ] OTP login works
- [ ] OTP auto-fills in dev mode
- [ ] Can verify OTP and login
- [ ] See 5 notices on Home screen
- [ ] See 4 out-passes in list
- [ ] Can view out-pass details
- [ ] Can create new out-pass
- [ ] Profile shows student info
- [ ] Pull-to-refresh works on all screens
- [ ] Can logout successfully
- [ ] Logout returns to login screen
- [ ] Bottom tabs all accessible
- [ ] Navigation works smoothly
- [ ] API calls succeed (check logs)
- [ ] Token stored properly

---

## 🎯 Test Credentials

```
Phone: +919900000999
```

No password needed - OTP only!

---

## 📝 Test Data Summary

### Users:
- 1 test student

### Notices:
- 5 total notices

### Out-Passes:
- 1 approved (valid today)
- 1 pending (requested recently)
- 1 approved but expired
- 1 declined

### Profile:
- Name, ID, email, phone
- Hostel assignment
- All fields populated

---

## 🚀 Quick Reset

If you need to start fresh:

```bash
# Re-seed all data
cd /Users/paragmasteh/Downloads/MAP/api
php artisan db:seed --class=MobileTestDataSeeder
php artisan db:seed --class=StudentDummyDataSeeder

# Clear mobile cache
cd /Users/paragmasteh/Downloads/MAP/mobile
rm -rf node_modules/.cache

# Restart servers
# Terminal 1:
cd api && php artisan serve --host=0.0.0.0 --port=8000

# Terminal 2:
cd mobile && npx expo start --port 8082 --clear
```

---

## 📊 Expected Test Results

### API Endpoints: 10/10 ✅
- send-otp ✅
- verify-otp ✅
- logout ✅
- me ✅
- notices ✅
- outpasses (list) ✅
- outpasses (create) ✅
- outpasses (detail) ✅
- profile ✅
- health ✅

### Mobile Screens: 8/8 ✅
- OTP Login ✅
- Home/Notices ✅
- Out-Pass List ✅
- Out-Pass Create ✅
- Out-Pass Detail ✅
- Payment History ✅
- Pending Payments ✅
- Profile ✅

### Features: 15/15 ✅
- OTP authentication ✅
- Auto-fill OTP ✅
- Countdown timer ✅
- Resend OTP ✅
- Login ✅
- Logout ✅
- Navigation ✅
- Pull-to-refresh ✅
- Loading states ✅
- Error handling ✅
- Form validation ✅
- API integration ✅
- Token management ✅
- Real data display ✅
- Create out-pass ✅

---

**🎉 Everything is ready for testing!**

**Start now:** Open Expo Go → Scan `exp://127.0.0.1:8082` → Login with `+919900000999`

