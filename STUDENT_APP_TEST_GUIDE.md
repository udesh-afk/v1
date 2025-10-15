# 📱 Student App Testing Guide

## ✅ Setup Complete

Your student app is now installed and running on your Android device (SM-A356E)!

## 🔌 Current Configuration

- **Device**: SM-A356E (RZCY405VAPD)
- **App**: React Native 0.82 Student App
- **API**: Running on `http://192.168.0.124:8000/api/v1`
- **Metro Bundler**: Running on port 8081

## 🧪 Test Account

### OTP Login (Recommended for Students)
```
Phone Number: 9876543210
Name: Dr. Allison Leuschke
Email: lelah.schamberger@example.org
```

**Important Notes:**
- Enter phone number **without country code** (just `9876543210`)
- The app will automatically add `+91` prefix
- In **development mode**, the OTP code will be **displayed automatically** on screen after you send the OTP
- No need to wait for SMS - the OTP appears in a yellow hint banner at the top

### Email/Password Login (Alternative)
```
Email: student1@demo.com
Password: password
```

## 📋 Testing Steps

### 1. Login Flow Test

**Step 1: Open the App**
- You should see a splash screen with the MAP-HMS logo
- Then the OTP login screen will appear

**Step 2: Send OTP**
1. Enter phone number: `9876543210`
2. Tap "Send OTP" button
3. ⚠️ **Look for the yellow dev hint banner** at the top showing the OTP code
4. Note down the 6-digit OTP shown

**Step 3: Verify OTP**
1. Enter the 6-digit OTP from the hint banner
2. Tap "Verify OTP"
3. You should be logged in successfully

### 2. Student Dashboard Test

After login, you should see:
- **Student Profile** with name and details
- **Quick Actions**: Create Out-Pass, View Notices, etc.
- **Recent Out-Passes** list
- **Notices** section

### 3. Out-Pass Creation Test

1. Tap "Create Out-Pass" button
2. Fill in the form:
   - **Reason**: "Going home"
   - **From Date/Time**: Select current date + time
   - **To Date/Time**: Select tomorrow's date
   - **Destination**: "Home"
3. Tap "Submit"
4. Verify the out-pass appears in your list with status "Pending"

### 4. Profile Test

1. Navigate to Profile tab
2. Verify your details are displayed:
   - Name
   - Email
   - Phone
   - Room assignment (if any)
3. Check if logout button works

### 5. Notices Test

1. Navigate to Notices section
2. Verify you can see posted notices
3. Tap on a notice to view details

## 🔍 What to Look For

### ✅ Expected Behavior
- App loads smoothly without crashes
- API connection successful (check for "Offline" banner - should NOT appear)
- OTP is sent and received successfully
- Navigation between screens is smooth
- All data loads correctly
- Forms submit successfully

### ❌ Issues to Report
- App crashes or freezes
- "Offline" banner appears (indicates API connection issue)
- OTP not displayed in dev mode
- Data not loading
- Forms fail to submit
- Navigation errors
- UI rendering issues

## 🔧 Quick Fixes

### If App Doesn't Load or Shows Offline
1. Verify your phone and computer are on the **same Wi-Fi network**
2. Check API is running: `lsof -ti:8000` (should return a process ID)
3. Check the API URL in `app.config.json`: should be `http://192.168.0.124:8000/api/v1`
4. Reload the app: Shake device → "Reload"

### If OTP Hint Doesn't Appear
1. Make sure you're in **development mode** (you are, since you're running via Metro)
2. Check Metro bundler terminal for errors
3. Try sending OTP again

### If Login Fails
1. Verify API is accessible: Open browser on phone and go to `http://192.168.0.124:8000/api/health`
2. Should see a JSON response with status "ok"
3. Check phone number is correct: `9876543210`

### Reload App
**Method 1**: Shake device → Tap "Reload"
**Method 2**: Press `r` in Metro bundler terminal
**Method 3**: Open dev menu on device → Tap "Reload"

### View Logs
- **Device Logs**: `adb -s RZCY405VAPD logcat | grep ReactNativeJS`
- **Metro Bundler**: Check terminal where `npm start` is running

## 📱 Dev Menu Access

To access React Native developer menu:
1. **Shake your device** vigorously, OR
2. Run: `adb -s RZCY405VAPD shell input keyevent 82`

Available options:
- **Reload**: Refresh the app
- **Debug**: Open Chrome DevTools
- **Enable Fast Refresh**: Auto-reload on code changes
- **Show Inspector**: Inspect UI elements

## 🎯 Key Features to Test

### Priority 1 (Core Functionality)
- [x] OTP Login
- [ ] Student Dashboard loads
- [ ] Create Out-Pass
- [ ] View Out-Pass list
- [ ] View Out-Pass details
- [ ] View Profile
- [ ] Logout

### Priority 2 (Secondary Features)
- [ ] View Notices
- [ ] View Notice details
- [ ] Pull-to-refresh on lists
- [ ] Search/filter out-passes
- [ ] Offline indicator when no network

### Priority 3 (Edge Cases)
- [ ] Handle invalid OTP
- [ ] Handle expired OTP
- [ ] Form validation errors
- [ ] Network timeout handling
- [ ] App backgrounding and resuming

## 📊 Test Status Tracking

Create issues for any bugs found with:
1. **Title**: Brief description
2. **Steps to reproduce**: Numbered list
3. **Expected**: What should happen
4. **Actual**: What actually happened
5. **Screenshots**: If applicable
6. **Device**: SM-A356E, Android 15
7. **App Version**: React Native 0.82

## 🆘 Need Help?

### Check Logs
```bash
# API logs
cd /Users/paragmasteh/Downloads/MAP/api && tail -f storage/logs/laravel.log

# Metro bundler logs (already visible in terminal)

# Android device logs
adb -s RZCY405VAPD logcat *:E
```

### Common Commands
```bash
# Reload app
adb -s RZCY405VAPD shell input text "RR"

# Clear app data
adb -s RZCY405VAPD shell pm clear com.map82mobile

# Reinstall app
cd /Users/paragmasteh/Downloads/MAP/map82mobile
npm run android
```

## 🎉 Happy Testing!

The student app is ready for testing. Start with the login flow and work your way through the features. Report any issues you find!

---

**Last Updated**: $(date)  
**Device**: SM-A356E (Android 15)  
**App**: MAP-HMS Student App v0.0.1 (RN 0.82)

