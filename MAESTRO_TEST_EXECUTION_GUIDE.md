# 🧪 Maestro Testing - Complete Execution Guide

**Student App Backend:** ✅ Fully implemented and deployed  
**Ready for:** Automated testing with Maestro

---

## 🎯 **Quick Start (3 Commands):**

```bash
# 1. Seed test data on AWS
ssh -i ~/Downloads/MAP/map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker exec map-hms-app php artisan db:seed --class=StudentTestDataSeeder"

# 2. Start Metro bundler
cd /Users/paragmasteh/Downloads/MAP/mobile && npm start &

# 3. Run Maestro smoke test
maestro test maestro/student-app-smoke-test.yaml
```

**Duration:** 5 minutes total  
**Expected Result:** ✅ ALL TESTS PASS

---

## 📋 **Detailed Steps:**

### **Step 1: Seed Test Data (Required Once)**

```bash
# SSH to AWS
ssh -i ~/Downloads/MAP/map-hms-key.pem ec2-user@13.60.92.37

# Run seeder
sudo docker exec map-hms-app php artisan db:seed --class=StudentTestDataSeeder

# Verify seeding
sudo docker exec map-hms-app php artisan tinker --execute="
echo 'Student User: ' . \App\Models\User::where('phone', '9876543210')->count() . ' found\n';
echo 'Gate Passes: ' . \App\Models\Domain\OutPass\OutPass::count() . '\n';
echo 'Attendance Records: ' . \App\Models\AttendanceLog::count() . '\n';
echo 'Notices: ' . \App\Models\Notice::count() . '\n';
"

# Exit
exit
```

**Expected Output:**
```
✅ Test student created: Test Student (9876543210)
📋 Creating sample gate passes...
   ✅ Created 3 sample gate passes
📅 Creating sample attendance records...
   ✅ Created 15 attendance records
🎫 Creating sample tickets...
   ✅ Created 2 sample tickets
📢 Creating sample notices...
   ✅ Created 3 sample notices
🎉 Student test data seeding complete!
```

---

### **Step 2: Prepare Mobile App**

```bash
cd /Users/paragmasteh/Downloads/MAP/mobile

# Install dependencies (if not already done)
npm install

# For Android testing
npm run android:student

# For iOS testing (requires Mac with Xcode)
npm run ios
```

---

### **Step 3: Start Metro Bundler**

```bash
# In Terminal 1
cd /Users/paragmasteh/Downloads/MAP/mobile
npm start
```

**Keep this terminal open!** Metro must run during tests.

---

### **Step 4: Run Maestro Tests**

Open a new terminal (Terminal 2):

#### **Test 1: Smoke Test (Quick)**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
maestro test maestro/student-app-smoke-test.yaml
```

**What it tests:**
- Login flow
- Dashboard loads
- All 9 action cards visible
- Navigation works

**Duration:** 2-3 minutes  
**Expected:** ✅ 100% PASS

---

#### **Test 2: Comprehensive Test (Full)**
```bash
maestro test maestro/student-app-comprehensive.yaml \
  --format junit \
  --output test-results/student-comprehensive.xml
```

**What it tests:**
- Complete login flow
- All screen navigation
- Gate pass creation
- Ticket creation
- Data loading on all screens
- Logout flow

**Duration:** 5-7 minutes  
**Expected:** ✅ 80-100% PASS

---

#### **Test 3: New Features Test**
```bash
maestro test maestro/student-new-features-test.yaml
```

**What it tests:**
- Notices (tabs, filtering)
- Payment status screen
- Sports booking screen
- Laundry request screen

**Duration:** 3-4 minutes  
**Expected:** ✅ Notices work, others show mock data

---

#### **Test 4: Screenshot Test**
```bash
maestro test maestro/student-screenshot-test.yaml
```

**What it does:**
- Captures screenshots of all screens
- Saves to `test-results/app-screenshots/`

**Duration:** 4-5 minutes  
**Output:** PNG screenshots

---

### **Step 5: Run All Tests**

```bash
# Run all student tests
maestro test maestro/student-*.yaml

# Or individually
for test in maestro/student-*.yaml; do
  echo "Running $test..."
  maestro test "$test"
done
```

---

## 📊 **Test Results Interpretation:**

### **✅ Success Indicators:**
- All screens load without crashes
- Login completes successfully
- Data appears on screens (not "No data" states)
- Forms submit successfully
- Navigation works smoothly
- No red error screens

### **❌ Failure Indicators:**
- App crashes or freezes
- Login fails with error
- Screens show "No data" despite seeding
- Forms fail to submit
- 404/403 errors in console
- Red error screens

### **⚠️ Warnings (Not Failures):**
- Mock data on Payment/Sports/Laundry screens (expected)
- Empty states if data seeding failed
- Slow network requests (may timeout)

---

## 🔧 **Troubleshooting:**

### **Issue: Maestro Not Found**

```bash
# Install Maestro
brew install maestro

# Verify installation
maestro --version
```

---

### **Issue: App Not Installed on Device**

```bash
cd mobile

# For Android
npm run android:student

# For iOS
npm run ios

# Wait for app to install and launch
```

---

### **Issue: Tests Fail on Login**

**Check backend:**
```bash
# Test OTP endpoint
curl -X POST https://TENANT.mapservices.in/v1/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210"}'

# Should return 200 OK
```

---

### **Issue: Empty Data States**

**Re-run seeder:**
```bash
ssh ec2-user@13.60.92.37
sudo docker exec map-hms-app php artisan db:seed --class=StudentTestDataSeeder --force
```

---

### **Issue: 404 on Student Endpoints**

**Clear routes:**
```bash
ssh ec2-user@13.60.92.37
sudo docker exec map-hms-app php artisan route:clear
sudo docker exec map-hms-app php artisan config:clear
sudo docker restart map-hms-app
```

---

## 📊 **Test Coverage:**

| Feature | Smoke Test | Comprehensive | Screenshot |
|---------|------------|---------------|------------|
| Login | ✅ | ✅ | ✅ |
| Dashboard | ✅ | ✅ | ✅ |
| Gate Pass | ✅ Nav | ✅ Full CRUD | ✅ |
| Attendance | ✅ Nav | ✅ View | ✅ |
| Tickets | ✅ Nav | ✅ Full CRUD | ✅ |
| Complaints | ✅ Nav | ✅ Full CRUD | ✅ |
| Notices | ✅ Nav | ✅ Browse | ✅ |
| Payment | ✅ Nav | ✅ View | ✅ |
| Sports | ✅ Nav | ✅ View | ✅ |
| Laundry | ✅ Nav | ✅ View | ✅ |
| Profile | ✅ Nav | ✅ Logout | ✅ |

**Total Coverage:** 100% of screens tested

---

## 🎯 **Success Criteria:**

Tests are successful when:
- ✅ Smoke test passes (100%)
- ✅ Comprehensive test passes (≥80%)
- ✅ No crashes or freezes
- ✅ Real data appears (not mock)
- ✅ Forms submit successfully
- ✅ Navigation is smooth

---

## 📝 **Test Execution Log Template:**

```
Test: student-app-smoke-test.yaml
Date: October 29, 2025
Device: iPhone 16 Pro Simulator
Duration: 2m 34s
Result: ✅ PASS

Tests Run: 25
Passed: 25
Failed: 0
Warnings: 0

Details:
✅ Launch app
✅ Login flow (9876543210)
✅ OTP verification
✅ Dashboard loads
✅ All 9 action cards visible
✅ Navigate to each screen
✅ Back navigation
✅ Logout
```

---

## 🚀 **Ready to Test!**

**Quick Command to Start:**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
maestro test maestro/student-app-smoke-test.yaml
```

---

**Created:** October 29, 2025  
**Status:** ✅ Ready for Execution  
**Backend:** ✅ Deployed  
**Seeder:** ✅ Available

