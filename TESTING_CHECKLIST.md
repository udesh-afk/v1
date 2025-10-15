# 📱 MOBILE APPS TESTING CHECKLIST

**Date:** October 15, 2025  
**Device:** RZCY405VAPD  
**Status:** ✅ APKs Installed Successfully

---

## 🚀 **APPS INSTALLED**

### ✅ Student App
- **Package:** `com.mapmars.hmsstudent`
- **App Name:** MAP HMS Student
- **APK:** app-student-debug.apk (114MB)
- **Status:** ✅ Installed Successfully

### ✅ Staff App  
- **Package:** `com.mapmars.hmsstaff`
- **App Name:** MAP HMS Staff
- **APK:** app-staff-debug.apk (101MB)
- **Status:** ✅ Installed Successfully

---

## 📋 **TESTING CHECKLIST**

### **🏠 STUDENT APP - Dashboard Testing**

#### **1. Launch & Navigation**
- [ ] Open "MAP HMS Student" app
- [ ] Verify login screen appears
- [ ] Check app icon and name
- [ ] Test OTP login flow (use mock data)

#### **2. Dashboard Verification**
- [ ] Verify all 9 action cards are visible:
  1. 🚪 Gate Pass
  2. 📅 Attendance  
  3. 📝 Complaints
  4. 🎫 Tickets
  5. 📢 **Notices** ✨ NEW
  6. 💰 **Payment** ✨ NEW
  7. ⚽ **Sports** ✨ NEW
  8. 🧺 **Laundry** ✨ NEW
  9. 👤 Profile

#### **3. NEW FEATURE TESTING**

##### **📢 Notices Screen**
- [ ] Tap "Notices" card
- [ ] Verify notices list loads
- [ ] Test filter tabs (All, Urgent, Events, General)
- [ ] Tap a notice to view details modal
- [ ] Check notice information (title, description, date, author)
- [ ] Test pull-to-refresh
- [ ] Verify back navigation

##### **💰 Payment Status Screen**
- [ ] Tap "Payment" card
- [ ] Verify payment status displays (Paid/Unpaid)
- [ ] Check payment details (amount, mode, date, reference)
- [ ] Test payment mode icons (Cash, UPI, Card, Bank, Cheque)
- [ ] Verify contact office button
- [ ] Test pull-to-refresh
- [ ] Verify back navigation

##### **⚽ Sports Booking Screen**
- [ ] Tap "Sports" card
- [ ] Verify info banner shows booking rules
- [ ] Tap "+ New" button
- [ ] Select facility (Basketball, Tennis, etc.)
- [ ] Select date (up to 7 days ahead)
- [ ] Select time slot (06:00-22:00, 60-min slots)
- [ ] Confirm booking
- [ ] Verify "1 active booking" limit enforced
- [ ] Test cancel booking (>1h before)
- [ ] View booking history
- [ ] Test pull-to-refresh

##### **🧺 Laundry Request Screen**
- [ ] Tap "Laundry" card
- [ ] Verify info banner shows process
- [ ] Tap "+ New" button
- [ ] Add item counts (shirts, pants, towels, bedsheets, others)
- [ ] Set total weight using sliders
- [ ] Submit request
- [ ] Verify status tracking (Requested → Processing → Ready)
- [ ] Check "Ready for pickup" notification
- [ ] View completed requests
- [ ] Test pull-to-refresh

#### **4. Existing Features**
- [ ] **Gate Pass** - Apply, view status, track
- [ ] **Attendance** - Calendar view, statistics
- [ ] **Complaints** - Submit, track status
- [ ] **Tickets** - Create support tickets
- [ ] **Profile** - View user info, logout

---

### **👨‍💼 STAFF APP - Dashboard Testing**

#### **1. Launch & Navigation**
- [ ] Open "MAP HMS Staff" app
- [ ] Verify login screen appears
- [ ] Test OTP login flow
- [ ] Verify role-based dashboard appears

#### **2. Role-Based Dashboards**
Test all 8 staff roles:

##### **🏢 Campus Manager**
- [ ] Verify full management dashboard
- [ ] Check quick actions (Gate Pass Approvals, Student Management, etc.)
- [ ] Verify statistics overview
- [ ] Test pending approvals section

##### **🎓 Rector**
- [ ] Verify view-only dashboard
- [ ] Check reports and monitoring sections
- [ ] Verify no approval powers (as per PRD)

##### **🏠 Warden**
- [ ] Verify hostel management dashboard
- [ ] Check attendance marking features
- [ ] Test gate pass approvals

##### **🛡️ Guard**
- [ ] Verify gate operations dashboard
- [ ] Check QR scanner, manual entry
- [ ] Test gate in/out functionality

##### **🧹 HK Supervisor**
- [ ] Verify housekeeping operations
- [ ] Check cleaning requests, maintenance

##### **🔧 RM Supervisor**
- [ ] Verify room management operations
- [ ] Check room maintenance, inventory

##### **🧺 Laundry Manager**
- [ ] Verify laundry operations
- [ ] Check request queue, item tracking

##### **⚽ Sports Manager**
- [ ] Verify sports facility management
- [ ] Check bookings, facility status

#### **3. Staff Profile**
- [ ] Test staff profile screen
- [ ] Verify logout functionality
- [ ] Check role-specific information

---

## 🎯 **CRITICAL TEST SCENARIOS**

### **Student App Critical Tests:**
1. **Navigation Flow:** Login → Dashboard → All 9 screens → Back
2. **New Features:** All 4 new screens work without crashes
3. **Data Display:** Mock data displays correctly
4. **UI Consistency:** All screens follow same design
5. **Error Handling:** Graceful handling of API failures

### **Staff App Critical Tests:**
1. **Role Detection:** Correct dashboard based on user role
2. **Navigation:** All role dashboards accessible
3. **UI Consistency:** Same design language across roles
4. **Mock Data:** Statistics and data display correctly

---

## 🐛 **BUG REPORTING**

### **If Issues Found:**
1. **Screenshot:** Take screenshot of issue
2. **Steps:** Document exact steps to reproduce
3. **Expected:** What should happen
4. **Actual:** What actually happened
5. **Device Info:** Android version, device model
6. **Logs:** Any error messages

### **Common Issues to Check:**
- [ ] App crashes on launch
- [ ] Navigation not working
- [ ] Mock data not displaying
- [ ] UI elements not visible
- [ ] Buttons not responding
- [ ] Pull-to-refresh not working

---

## 📊 **SUCCESS CRITERIA**

### **Student App (Must Pass):**
- ✅ All 9 screens accessible
- ✅ All 4 new features working
- ✅ Navigation smooth
- ✅ Mock data displays
- ✅ No crashes
- ✅ UI consistent

### **Staff App (Must Pass):**
- ✅ All 8 role dashboards working
- ✅ Role detection correct
- ✅ Navigation working
- ✅ Mock data displays
- ✅ No crashes
- ✅ UI consistent

---

## 🚀 **TESTING COMMANDS**

### **Start Metro Bundler (for live testing):**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
npm start
```

### **Reload Apps:**
- Shake device or press Ctrl+M
- Select "Reload" to refresh with latest code

### **Debug Mode:**
- Enable Developer Options on device
- Enable USB Debugging
- Metro bundler will connect automatically

---

## 📱 **DEVICE INFO**

- **Device ID:** RZCY405VAPD
- **Status:** Connected ✅
- **APKs Installed:** Both Student & Staff ✅
- **Ready for Testing:** ✅

---

## 🎯 **TESTING PRIORITY**

### **High Priority (Must Test First):**
1. Student App - All 4 new features
2. Navigation between all screens
3. UI/UX consistency
4. No crashes or errors

### **Medium Priority:**
1. Staff App - All role dashboards
2. Mock data display
3. Pull-to-refresh functionality

### **Low Priority:**
1. Performance optimization
2. Edge cases
3. Error scenarios

---

**Ready to start testing!** 🚀

**Last Updated:** October 15, 2025  
**Testing Status:** Ready to Begin
