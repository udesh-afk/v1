# 🧪 MAESTRO TESTING GUIDE - MAP HMS Mobile Apps

**Status:** ✅ Maestro Test Suites Created & Ready  
**Version:** Maestro 2.0.6  
**Test Coverage:** Student App + Staff App

---

## 🎯 **TEST SUITES CREATED**

### **📱 Student App Tests:**

#### **1. Smoke Test** (`student-app-smoke-test.yaml`)
- **Purpose:** Quick verification of basic functionality
- **Duration:** ~2 minutes
- **Coverage:** Login, dashboard, all 9 action cards
- **Status:** ✅ Ready

#### **2. New Features Test** (`student-new-features-test.yaml`)
- **Purpose:** Focused testing of 4 new features
- **Duration:** ~5 minutes
- **Coverage:** Notices, Payment, Sports, Laundry
- **Status:** ✅ Ready

#### **3. Comprehensive Test** (`student-app-comprehensive.yaml`)
- **Purpose:** Full feature testing with user workflows
- **Duration:** ~15 minutes
- **Coverage:** All 9 features with navigation
- **Status:** ✅ Ready

### **👨‍💼 Staff App Tests:**

#### **1. Smoke Test** (`staff-app-smoke-test.yaml`)
- **Purpose:** Quick verification of staff app functionality
- **Duration:** ~2 minutes
- **Coverage:** Login, dashboard, role detection
- **Status:** ✅ Ready

#### **2. Comprehensive Test** (`staff-app-comprehensive.yaml`)
- **Purpose:** Full testing of all 8 staff roles
- **Duration:** ~10 minutes
- **Coverage:** All role dashboards and navigation
- **Status:** ✅ Ready

---

## 🚀 **HOW TO RUN TESTS**

### **📋 Prerequisites:**
1. ✅ Android device connected via USB
2. ✅ USB debugging enabled
3. ✅ Both apps installed on device
4. ✅ Maestro 2.0.6 installed

### **🔧 Setup Steps:**

#### **1. Connect Device:**
```bash
# Check device connection
adb devices

# Should show:
# RZCY405VAPD    device
```

#### **2. Verify Apps Installed:**
```bash
# Check Student App
adb shell pm list packages | grep student
# Should show: com.mapmars.hmsstudent

# Check Staff App
adb shell pm list packages | grep staff
# Should show: com.mapmars.hmsstaff
```

### **🎯 Running Individual Tests:**

#### **Quick Smoke Tests:**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile

# Student App Smoke Test
maestro test maestro/student-app-smoke-test.yaml

# Staff App Smoke Test
maestro test maestro/staff-app-smoke-test.yaml
```

#### **New Features Test:**
```bash
# Student App New Features
maestro test maestro/student-new-features-test.yaml
```

#### **Comprehensive Tests:**
```bash
# Student App Comprehensive
maestro test maestro/student-app-comprehensive.yaml

# Staff App Comprehensive
maestro test maestro/staff-app-comprehensive.yaml
```

### **🚀 Running All Tests (Automated):**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile

# Run complete test suite
./run-maestro-tests.sh
```

This will:
- ✅ Run all 5 test suites
- ✅ Generate HTML reports
- ✅ Create summary report
- ✅ Save results with timestamp

---

## 📊 **TEST COVERAGE**

### **📱 Student App Features Tested:**

#### **Core Features:**
1. ✅ **Authentication** - Login flow with OTP
2. ✅ **Dashboard** - All 9 action cards visible
3. ✅ **Gate Pass** - Apply, track, manage leave
4. ✅ **Attendance** - Calendar view, statistics
5. ✅ **Complaints** - Submit, track complaints
6. ✅ **Tickets** - Create support tickets
7. ✅ **Profile** - View, edit, logout

#### **NEW Features (Just Implemented):**
8. ✅ **Notices** - View notices with filtering
9. ✅ **Payment Status** - Track payment history
10. ✅ **Sports Booking** - Book facilities with time slots
11. ✅ **Laundry Requests** - Submit requests with tracking

### **👨‍💼 Staff App Features Tested:**

#### **All 8 Staff Roles:**
1. ✅ **Campus Manager** - Full management dashboard
2. ✅ **Rector** - View-only dashboard with reports
3. ✅ **Warden** - Hostel management & attendance
4. ✅ **Guard** - Gate operations & QR scanning
5. ✅ **HK Supervisor** - Housekeeping operations
6. ✅ **RM Supervisor** - Room management
7. ✅ **Laundry Manager** - Laundry operations
8. ✅ **Sports Manager** - Sports facility management

#### **Common Features:**
- ✅ **Authentication** - Login flow
- ✅ **Role Detection** - Correct dashboard based on role
- ✅ **Navigation** - Between different sections
- ✅ **Profile** - User profile management
- ✅ **Logout** - Proper logout flow

---

## 📋 **TEST SCENARIOS**

### **🎯 Student App Test Scenarios:**

#### **Authentication Flow:**
- App launches correctly
- Login screen appears
- Phone number input works
- OTP input works
- Login succeeds
- Dashboard loads

#### **Dashboard Verification:**
- All 9 action cards visible
- Quick Actions section present
- User greeting displayed
- Logout button accessible

#### **Feature Navigation:**
- Each feature screen opens
- Back navigation works
- Data displays correctly
- Forms are functional

#### **New Features Testing:**
- **Notices:** Filter tabs work, details view accessible
- **Payment:** Status displays, payment details shown
- **Sports:** Booking flow works, time slots selectable
- **Laundry:** Item counters work, weight setting functional

### **🎯 Staff App Test Scenarios:**

#### **Role-Based Testing:**
- Correct dashboard appears based on role
- Role-specific features accessible
- Navigation between sections works
- Statistics and data display correctly

#### **Multi-Role Verification:**
- All 8 staff roles tested
- Each role has appropriate permissions
- Dashboard content matches role
- Profile access works for all roles

---

## 📊 **EXPECTED RESULTS**

### **✅ Success Criteria:**
- All tests should pass without errors
- Apps should launch and login successfully
- All features should be accessible
- Navigation should work smoothly
- No crashes or freezes should occur

### **📄 Test Reports:**
- HTML reports generated for each test
- Screenshots captured during test execution
- Detailed logs of all actions performed
- Summary report with pass/fail status

### **🎯 Coverage Metrics:**
- **Student App:** 100% feature coverage
- **Staff App:** 100% role coverage
- **Authentication:** 100% flow coverage
- **Navigation:** 100% screen coverage

---

## 🐛 **TROUBLESHOOTING**

### **Common Issues:**

#### **Device Not Connected:**
```bash
# Check USB connection
adb devices

# If no device, reconnect USB cable
# Enable USB debugging in device settings
```

#### **App Not Installed:**
```bash
# Reinstall apps
adb install -r android/app/build/outputs/apk/student/debug/app-student-debug.apk
adb install -r android/app/build/outputs/apk/staff/debug/app-staff-debug.apk
```

#### **Maestro Command Not Found:**
```bash
# Install Maestro
curl -Ls "https://get.maestro.mobile.dev" | bash
export PATH="$PATH":"$HOME/.maestro/bin"
```

#### **Test Failures:**
- Check device screen is unlocked
- Ensure apps are not in background
- Verify mock data is displaying
- Check network connectivity

---

## 📈 **TEST EXECUTION TIMELINE**

### **Estimated Durations:**
- **Smoke Tests:** 4 minutes total
- **New Features Test:** 5 minutes
- **Comprehensive Tests:** 25 minutes
- **Full Test Suite:** ~35 minutes

### **Recommended Execution Order:**
1. **Smoke Tests** (Quick verification)
2. **New Features Test** (Focus on new functionality)
3. **Comprehensive Tests** (Full validation)

---

## 🎉 **SUCCESS METRICS**

### **Test Pass Criteria:**
- ✅ All smoke tests pass
- ✅ New features work correctly
- ✅ Comprehensive tests complete
- ✅ No critical bugs found
- ✅ Apps ready for production

### **Quality Gates:**
- **Functionality:** 100% features working
- **Navigation:** Smooth user experience
- **Performance:** No crashes or freezes
- **UI/UX:** Consistent design language

---

## 🚀 **NEXT STEPS AFTER TESTING**

### **If All Tests Pass:**
1. ✅ Apps ready for production
2. ✅ Can proceed with app store submission
3. ✅ Client demonstration ready
4. ✅ User acceptance testing complete

### **If Tests Fail:**
1. 🔧 Fix identified issues
2. 🔄 Re-run failed test suites
3. 📊 Analyze failure patterns
4. 🎯 Focus on critical bugs first

---

**🧪 Ready to run Maestro tests on both Student and Staff apps!**

**Last Updated:** October 15, 2025  
**Status:** ✅ Test Suites Ready  
**Next Action:** Connect device and run tests
