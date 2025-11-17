# 🔐 All Staff Role Test Credentials

**Complete list of test mode credentials for all staff roles**

---

## 📱 Test Mode Credentials

**All credentials use OTP: `123456`**

### Staff Roles (For Staff App):

| Role | Phone Number | Name | Email | Dashboard Access |
|------|--------------|------|-------|------------------|
| **Campus Manager** | `8888888888` | Test Campus Manager | campus@test.com | Full admin dashboard, room allocations, student management |
| **Sports Manager** | `7777777777` | Test Sports Manager | sports@test.com | Sports facility bookings, events management |
| **Rector** | `1111111111` | Test Rector | rector@test.com | Rector dashboard, approvals, incidents |
| **Warden** | `2222222222` | Test Warden | warden@test.com | Warden tabs, room management, student requests |
| **Guard** | `3333333333` | Test Guard | guard@test.com | Guard dashboard, gate operations, QR scanning |
| **HK Supervisor** | `4444444444` | Test HK Supervisor | hk@test.com | Housekeeping supervisor dashboard, requests |
| **RM Supervisor** | `5555555555` | Test RM Supervisor | rm@test.com | Room maintenance supervisor dashboard |
| **Laundry Manager** | `6666666666` | Test Laundry Manager | laundry@test.com | Laundry manager dashboard, QR scanner, gate pass |

### Student Role (For Student App):

| Role | Phone Number | Name | Email | Dashboard Access |
|------|--------------|------|-------|------------------|
| **Student** | `9999999999` | Test Student | student@test.com | Student dashboard with all features |

---

## 🚀 How to Use

1. **Launch Staff App** (already running)
2. **Enter Phone Number** from the table above
3. **Tap "Send OTP"**
4. **Enter OTP:** `123456`
5. **Tap "Verify & Login"**
6. **You're logged in!** 🎉

---

## 🎨 Frontend Development Workflow

### Test Different Roles:

1. **Login with one role** (e.g., `7777777777` for Sports Manager)
2. **Make frontend changes** in `mobile/src/screens/staff/`
3. **Save file** (Ctrl+S)
4. **App auto-reloads** with changes
5. **Logout and login with different role** to test other dashboards
6. **Repeat** for all roles you need to test

### Quick Role Switching:

```powershell
# Clear app data and relaunch
adb shell pm clear com.mapmars.hmsstaff
adb shell monkey -p com.mapmars.hmsstaff -c android.intent.category.LAUNCHER 1
```

Then login with different credentials.

---

## 📋 Role-Specific Features

### Campus Manager (`8888888888`)
- Full admin access
- Room allocations
- Student management
- Notices management
- Bulk imports

### Sports Manager (`7777777777`)
- Sports facility bookings
- Events management
- Facility monitoring
- QR scanning

### Rector (`1111111111`)
- Approvals dashboard
- Incidents management
- Insights and analytics
- High-level oversight

### Warden (`2222222222`)
- Room management
- Student requests
- Attendance tracking
- Checklist management

### Guard (`3333333333`)
- Gate operations
- Entry/exit logging
- QR code scanning
- Gate pass verification

### HK Supervisor (`4444444444`)
- Housekeeping requests
- Room cleaning management
- Request status updates

### RM Supervisor (`5555555555`)
- Room maintenance requests
- Maintenance tracking
- Room status management

### Laundry Manager (`6666666666`)
- Laundry requests
- QR code scanning
- Gate pass management
- Laundry cycles

---

## ✅ Test Mode Benefits

- ✅ **No API/Database Required** - Works offline
- ✅ **Instant Login** - No network delays
- ✅ **All Roles Available** - Test every dashboard
- ✅ **Perfect for Frontend Dev** - Focus on UI/UX
- ✅ **Hot Reload Enabled** - See changes instantly

---

## 🔄 Quick Reference

**Metro Bundler:** Running on port 8081  
**App Package:** `com.mapmars.hmsstaff`  
**OTP for all:** `123456`

**To reload app:**
- Press `r` in Metro terminal, OR
- Shake device (Ctrl+M) → Reload

**To clear and restart:**
```powershell
adb shell pm clear com.mapmars.hmsstaff
adb shell monkey -p com.mapmars.hmsstaff -c android.intent.category.LAUNCHER 1
```

---

**Status:** ✅ All staff roles configured for test mode!
**Ready for frontend development!** 🎨





