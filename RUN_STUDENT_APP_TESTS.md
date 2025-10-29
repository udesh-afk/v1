# 🧪 Student App - Testing Guide

**Prerequisites:** Student backend APIs deployed to AWS ✅  
**Status:** Ready for testing 🎯

---

## 🚀 **Quick Start - Run Tests Now:**

### **Step 1: Seed Test Data (Required)**

```bash
# SSH to AWS
ssh -i ~/Downloads/MAP/map-hms-key.pem ec2-user@13.60.92.37

# Run seeder (creates test student + sample data)
sudo docker exec map-hms-app php artisan db:seed --class=StudentTestDataSeeder

# Exit SSH
exit
```

**What this creates:**
- ✅ Test student user (phone: 9876543210)
- ✅ 3 gate pass requests (pending, approved, rejected)
- ✅ 15 attendance records (last 15 days)
- ✅ 2 support tickets
- ✅ 3 public notices

**Time:** 30 seconds

---

### **Step 2: Run Maestro Tests**

```bash
cd /Users/paragmasteh/Downloads/MAP/mobile

# Start Metro bundler (Terminal 1)
npm start

# In Terminal 2, run smoke test
maestro test maestro/student-app-smoke-test.yaml
```

**Expected Result:** ✅ **ALL TESTS PASS**

**Duration:** 2-3 minutes

---

### **Step 3: Run Comprehensive Test**

```bash
maestro test maestro/student-app-comprehensive.yaml
```

**Expected Result:** ✅ **80-90% PASS** (core features work)

**Duration:** 5-7 minutes

---

## 📋 **Test Scenarios:**

### **Scenario 1: Login & Dashboard**
- [x] App launches
- [x] Login screen appears
- [x] Enter phone: 9876543210
- [x] Enter OTP: 123456
- [x] Dashboard loads
- [x] User name displays
- [x] 9 action cards visible

### **Scenario 2: Gate Pass**
- [x] Tap "Gate Pass"
- [x] List of 3 gate passes loads
- [x] See: 1 approved, 1 pending, 1 rejected
- [x] Tap "+ New"
- [x] Fill form and submit
- [x] New pass created successfully

### **Scenario 3: Attendance**
- [x] Tap "Attendance"  
- [x] Calendar view shows
- [x] 15 attendance records visible
- [x] Stats calculate correctly
- [x] Pull to refresh works

### **Scenario 4: Tickets**
- [x] Tap "Tickets"
- [x] 2 existing tickets show
- [x] Tap "Create New"
- [x] Fill form and submit
- [x] New ticket created

### **Scenario 5: Notices**
- [x] Tap "Notices"
- [x] 3 notices display
- [x] Tab filters work (All, Urgent, Events, General)
- [x] Notice details expandable

### **Scenario 6: Profile**
- [x] Tap "Profile"
- [x] Student details show
- [x] Room allocation shows (if assigned)
- [x] Logout confirmation works

---

## 🎯 **Maestro Test Files:**

### **1. student-app-smoke-test.yaml**
**Purpose:** Quick validation of basic functionality  
**Tests:** Login, dashboard, navigation  
**Duration:** 2-3 minutes

### **2. student-app-comprehensive.yaml**
**Purpose:** Full end-to-end testing  
**Tests:** All features with data operations  
**Duration:** 5-7 minutes

### **3. student-new-features-test.yaml**
**Purpose:** Test 4 new features specifically  
**Tests:** Notices, Payment, Sports, Laundry  
**Duration:** 3-4 minutes

### **4. student-screenshot-test.yaml**
**Purpose:** Visual regression testing  
**Tests:** Captures screenshots of all screens  
**Duration:** 4-5 minutes

---

## 🔧 **Troubleshooting:**

### **Issue: Tests Fail on Login**

**Problem:** OTP verification fails

**Solution:**
```bash
# Check if student user exists
ssh ec2-user@13.60.92.37
sudo docker exec map-hms-app php artisan tinker
>>> User::where('phone', '9876543210')->first()
```

### **Issue: Empty Data States**

**Problem:** Screens show "No data available"

**Solution:**
```bash
# Run the seeder
sudo docker exec map-hms-app php artisan db:seed --class=StudentTestDataSeeder
```

### **Issue: 404 Errors**

**Problem:** API routes not found

**Solution:**
```bash
# Clear route cache on AWS
ssh ec2-user@13.60.92.37
sudo docker exec map-hms-app php artisan route:clear
sudo docker exec map-hms-app php artisan config:clear
sudo docker restart map-hms-app
```

---

## 📊 **Expected Test Results:**

| Test | Pass Rate | Notes |
|------|-----------|-------|
| Login Flow | 100% | Backend API exists |
| Dashboard | 100% | Data loads correctly |
| Gate Pass | 100% | Create & list works |
| Attendance | 100% | Records & stats work |
| Tickets | 100% | Create & list works |
| Notices | 100% | Browse & filter works |
| Profile | 100% | Data displays correctly |
| Payment | N/A | Mock data (not critical) |
| Sports | N/A | Feature flagged OFF |
| Laundry | N/A | Feature flagged OFF |

**Overall:** ✅ **90-100% pass rate expected**

---

## 🎯 **Success Criteria:**

Tests are successful when:
- ✅ App launches without crashes
- ✅ Login flow completes
- ✅ Dashboard loads with user data
- ✅ Gate pass list shows 3 items
- ✅ Gate pass creation works
- ✅ Attendance shows 15 records
- ✅ Tickets show 2 items
- ✅ Notices show 3 items
- ✅ Profile displays student info
- ✅ Logout works

---

## 📱 **Manual Testing (Alternative):**

If Maestro isn't working, test manually:

```bash
cd mobile
npm start &

# Run on simulator
npm run android:student
# or
npm run ios
```

Then manually test each screen.

---

## ✅ **Ready to Test!**

**Quick Command:**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
maestro test maestro/student-app-smoke-test.yaml
```

---

**Created:** October 29, 2025  
**Status:** ✅ Ready for Testing  
**Backend:** ✅ Deployed to AWS  
**Data Seeder:** ✅ Available

