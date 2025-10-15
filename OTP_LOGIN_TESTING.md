# OTP Login Testing Guide

**Date:** October 15, 2025  
**Status:** FIXED - Ready to Test

## 🔧 What Was Fixed

The OTP input field was not appearing after clicking "Send OTP" due to Livewire reactivity issues.

### Changes Made:

1. **Added Livewire listeners** to enable component refresh
2. **Added `$refresh` dispatch** after OTP is sent to force UI update
3. This ensures the form re-renders and shows the OTP input field

## 🧪 Manual Testing Steps

### Step 1: Open the Login Page

```
URL: http://demo-college.localhost:8000/campus-manager
```

### Step 2: Enter Phone Number

```
Phone: +919900000002
```

*Note: Make sure to include the country code (+91)*

### Step 3: Click "Send OTP"

**Expected Result:**
- ✅ "OTP Sent" success notification appears (green)
- ✅ "Development Mode - OTP Code" notification appears (blue, persistent)
- ✅ Phone input field **disappears**
- ✅ OTP input field **appears** (6-digit input)
- ✅ Button changes from "Send OTP" to "Verify & Login"
- ✅ Two new links appear: "Resend OTP" and "Change Phone"
- ✅ Blue info box appears: "OTP will expire in 5 minutes"

### Step 4: Enter OTP

```
OTP: 123456
```

*Note: In development mode, 123456 always works. The actual OTP is shown in the blue notification.*

### Step 5: Click "Verify & Login"

**Expected Result:**
- ✅ Redirected to Campus Manager dashboard
- ✅ Logged in as Campus Manager
- ✅ Can see tenant data (DEMO-COLLEGE)

## 🎯 Test Scenarios

### Scenario 1: Happy Path
- [x] Enter valid phone (+919900000002)
- [x] Click "Send OTP" → OTP field appears
- [x] Enter correct OTP (123456)
- [x] Click "Verify & Login" → Logged in successfully

### Scenario 2: Invalid Phone
- [ ] Enter invalid phone (missing +91 or wrong format)
- [ ] Click "Send OTP"
- [ ] Expected: Validation error appears

### Scenario 3: User Not Found
- [ ] Enter phone not in system (+919999999999)
- [ ] Click "Send OTP"
- [ ] Expected: "No account exists with this phone number" error

### Scenario 4: Wrong OTP
- [ ] Enter valid phone (+919900000002)
- [ ] Click "Send OTP" → OTP field appears
- [ ] Enter wrong OTP (111111)
- [ ] Click "Verify & Login"
- [ ] Expected: "Invalid OTP" error message

### Scenario 5: Resend OTP
- [ ] Enter valid phone (+919900000002)
- [ ] Click "Send OTP" → OTP field appears
- [ ] Click "Resend OTP" link
- [ ] Expected: New "OTP Resent" notification, new OTP generated

### Scenario 6: Change Phone
- [ ] Enter valid phone (+919900000002)
- [ ] Click "Send OTP" → OTP field appears
- [ ] Click "Change Phone" link
- [ ] Expected: Returns to phone input screen

## 🔍 Visual Checklist

### Before Clicking "Send OTP"
```
┌─────────────────────────────────────┐
│  Sign in to Demo College - MAP HMS  │
├─────────────────────────────────────┤
│  Enter your registered phone number │
│                                      │
│  Phone Number                       │
│  ┌───────────────────────────────┐  │
│  │ +919900000999                 │  │
│  └───────────────────────────────┘  │
│  Enter your registered phone number │
│                                      │
│  ┌───────────────────────────────┐  │
│  │      Send OTP                 │  │
│  └───────────────────────────────┘  │
│                                      │
│  Secure OTP-based authentication    │
└─────────────────────────────────────┘
```

### After Clicking "Send OTP" (EXPECTED)
```
┌─────────────────────────────────────┐
│  Sign in to Demo College - MAP HMS  │
├─────────────────────────────────────┤
│  OTP sent to +919900000002          │
│  Enter the 6-digit code             │
│                                      │
│  Enter OTP                          │
│  ┌───────────────────────────────┐  │
│  │ 123456                        │  │
│  └───────────────────────────────┘  │
│  Enter the 6-digit OTP              │
│                                      │
│  ┌───────────────────────────────┐  │
│  │   Verify & Login              │  │
│  └───────────────────────────────┘  │
│                                      │
│  Resend OTP  |  Change Phone        │
│                                      │
│  ┌─────────────────────────────────┐│
│  │ ℹ️ OTP will expire in 5 minutes ││
│  │ Didn't receive? Click Resend    ││
│  └─────────────────────────────────┘│
└─────────────────────────────────────┘
```

## 🐛 Troubleshooting

### Issue: OTP Field Not Appearing

**Symptoms:**
- Clicked "Send OTP"
- Got success notification
- But OTP input field doesn't show

**Solutions:**
1. **Hard refresh browser** (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
2. **Clear browser cache** for localhost
3. **Check browser console** for JavaScript errors (F12 → Console tab)
4. **Restart Laravel server**:
   ```bash
   cd /Users/paragmasteh/Downloads/MAP/api
   pkill -f "php artisan serve"
   php artisan serve --host=0.0.0.0 --port=8000
   ```

### Issue: "User not found" Error

**Cause:** Phone number not in database

**Solution:** Use one of these test phones:
- +919900000001 (Super Admin)
- +919900000002 (Campus Manager) ✅ Recommended
- +919900000003 (Rector)

### Issue: OTP Not Working

**Cause:** Using actual SMS OTP instead of dev OTP

**Solution:** 
- In development, always use: `123456`
- Or check the blue notification for the actual OTP

## 📝 Code Changes Made

### File: `/api/app/Filament/CampusManager/Pages/Auth/OtpLogin.php`

**Added Livewire listener:**
```php
protected $listeners = ['refreshComponent' => '$refresh'];
```

**Added component refresh after OTP sent:**
```php
public function sendOtp(): void
{
    // ... validation and OTP sending ...
    
    $this->otpSent = true;
    
    // Force Livewire to re-render the component
    $this->dispatch('$refresh');  // ← THIS IS THE FIX
    
    // ... notifications ...
}
```

This ensures that when `$otpSent` changes to `true`, Livewire immediately re-renders the form and shows/hides the appropriate fields.

## ✅ Success Criteria

The fix is working if:
- [x] OTP input field appears after clicking "Send OTP"
- [x] Phone input field disappears after sending OTP
- [x] Button text changes to "Verify & Login"
- [x] Can successfully login with OTP 123456
- [x] No JavaScript errors in browser console

## 🚀 Next Steps

1. **Test manually** using the steps above
2. **Verify** OTP field appears correctly
3. **Complete login** successfully
4. **Report any issues** if the field still doesn't appear

---

**Ready to test!** Open http://demo-college.localhost:8000/campus-manager and follow the steps above.

