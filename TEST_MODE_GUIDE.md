# 🧪 Test Mode Guide

**Quick Reference for Testing Without API/Database**

---

## 🎯 What is Test Mode?

Test mode allows you to login and test the app **without requiring**:
- ❌ API server running
- ❌ Database connection
- ❌ User accounts in database
- ❌ Network connectivity

Test mode uses **mock authentication** that bypasses the API entirely.

---

## 📱 Available Test Mode Credentials

### Student App Test Mode

**Phone:** `9999999999`  
**OTP:** `123456`

**What you get:**
- Role: `student`
- Name: "Test Student"
- Access: Student dashboard with all student features

**Use in:** Student App (`com.mapmars.hmsstudent`)

---

### Staff App - Campus Manager Test Mode

**Phone:** `8888888888`  
**OTP:** `123456`

**What you get:**
- Role: `campus_manager`
- Name: "Test Staff"
- Access: Campus Manager dashboard

**Use in:** Staff App (`com.mapmars.hmsstaff`)

---

### Staff App - Sports Manager Test Mode

**Phone:** `7777777777`  
**OTP:** `123456`

**What you get:**
- Role: `sports_manager`
- Name: "Test Sports Manager"
- Access: Sports Manager dashboard

**Use in:** Staff App (`com.mapmars.hmsstaff`)

---

## 🚀 How to Use Test Mode

### Step 1: Launch the App
- Student App: `npm run android:student`
- Staff App: `npm run android:staff`

### Step 2: Enter Test Credentials
1. Enter one of the test phone numbers above
2. Tap **"Send OTP"**
3. Enter OTP: **`123456`**
4. Tap **"Verify & Login"**

### Step 3: You're In!
- App authenticates immediately (no API call)
- Mock user data is created
- Feature flags are enabled
- Navigate to your role's dashboard

---

## 🔧 How Test Mode Works

Test mode is implemented in `mobile/src/store/auth.store.ts`:

```typescript
// Test mode - bypass for specific credentials
if ((phone === '9999999999' || phone === '8888888888' || phone === '7777777777') && otp === '123456') {
  // Creates mock user with appropriate role
  // Bypasses API completely
  // Sets feature flags to enabled
}
```

**What happens:**
1. ✅ Checks if phone number matches test mode numbers
2. ✅ Verifies OTP is `123456`
3. ✅ Creates mock user object with correct role
4. ✅ Generates mock authentication token
5. ✅ Sets feature flags (sports, laundry, security enabled)
6. ✅ Stores in local storage
7. ✅ Navigates to appropriate dashboard

---

## 📋 Test Mode Features

### Enabled Feature Flags:
- ✅ Sports Module
- ✅ Laundry Module
- ✅ Security Module
- ✅ Visitor Management
- ✅ Emergency Contacts
- ✅ Push Notifications
- ✅ QR Gate Pass

### Disabled Feature Flags:
- ❌ Medical Module
- ❌ SMS Notifications
- ❌ Email Notifications
- ❌ Payment Integration
- ❌ Biometric Attendance
- ❌ Hostel Transfer
- ❌ Bulk Import

---

## ⚠️ Important Notes

### Test Mode Limitations:
- **No real data** - All data is mocked
- **No API calls** - Can't test API integration
- **No persistence** - Data resets on app restart
- **Limited roles** - Only 3 test roles available

### When to Use Test Mode:
- ✅ UI/UX testing
- ✅ Navigation testing
- ✅ Screen rendering
- ✅ Quick demos
- ✅ Development without API
- ✅ Offline testing

### When NOT to Use Test Mode:
- ❌ API integration testing
- ❌ Real data testing
- ❌ End-to-end workflows
- ❌ Production-like scenarios

---

## 🔄 Switching Between Test Modes

To test different roles:

1. **Logout** from current session
2. **Clear app data** (optional):
   ```bash
   adb shell pm clear com.mapmars.hmsstaff
   ```
3. **Login** with different test credentials

---

## 📊 Test Mode Summary Table

| Phone Number | Role | App | Dashboard |
|--------------|------|-----|-----------|
| `9999999999` | Student | Student App | Student Dashboard |
| `8888888888` | Campus Manager | Staff App | Campus Manager Dashboard |
| `7777777777` | Sports Manager | Staff App | Sports Manager Dashboard |

**All use OTP:** `123456`

---

## 🐛 Troubleshooting

### Test Mode Not Working?

1. **Check phone number** - Must be exact match (no spaces, no +91)
2. **Check OTP** - Must be exactly `123456`
3. **Check app type** - Student phone only works in Student App
4. **Clear app data** - May have cached invalid session
5. **Reload app** - Press `r` in Metro bundler

### Role Mismatch Error?

- **Student phone** (`9999999999`) only works in **Student App**
- **Staff phones** (`8888888888`, `7777777777`) only work in **Staff App**
- Make sure you're using the correct app for the phone number

---

## ✅ Quick Test Checklist

- [ ] App launches successfully
- [ ] Login screen appears
- [ ] Enter test phone number
- [ ] Tap "Send OTP"
- [ ] Enter OTP: `123456`
- [ ] Tap "Verify & Login"
- [ ] Dashboard loads
- [ ] Role-specific features visible
- [ ] Navigation works
- [ ] No API errors in console

---

**Status:** ✅ Test mode fully functional for all 3 roles

**Last Updated:** Test mode includes Student, Campus Manager, and Sports Manager roles





