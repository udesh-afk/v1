# Guard Role - UAT Test Plan v1.0

**Date:** October 12, 2025  
**Purpose:** Comprehensive testing procedures for Guard mobile app  
**Tester:** QA Team / Product Owner  
**Environment:** Staff App on iOS/Android device

---

## 📋 Pre-Test Setup

### **Requirements:**
- [ ] Staff app installed on device
- [ ] Guard user credentials (email/password)
- [ ] Backend API running at configured URL
- [ ] Test student with valid QR code
- [ ] Test hostel with configured gate settings
- [ ] Network connectivity (for online tests)

### **Test Data Required:**
```
Guard Credentials:
- Email: guard@demo.mapmars.in
- Password: [from demo seeder]

Test Students:
- Student UID: STU001 (with approved outpass)
- Student UID: STU002 (no outpass)
- Student QR Code: [valid static QR]

Test Hostel: H1 (Boys Hostel)
Visiting Hours: 16:00 - 19:00
```

---

## 🧪 Test Cases

### **TC-01: Login and Authentication**

**Objective:** Verify guard can log in successfully

**Steps:**
1. Open Staff app
2. Enter guard email and password
3. Tap "Login"
4. Verify role-based navigation

**Expected Results:**
- ✅ Login successful
- ✅ Guard navigator loads
- ✅ GateHome screen displays
- ✅ No "Unsupported Role" error

**Status:** [ ] Pass  [ ] Fail  
**Notes:** ___________

---

### **TC-02: Offline Banner - Offline State**

**Objective:** Verify offline banner appears when network is unavailable

**Steps:**
1. Navigate to GateHome
2. Enable airplane mode on device
3. Attempt to record a Gate OUT action
4. Observe banner

**Expected Results:**
- ✅ Red banner appears at top: "🔴 Offline - N actions pending sync"
- ✅ Action is queued (not failed)
- ✅ Count increments when more actions queued

**Status:** [ ] Pass  [ ] Fail  
**Screenshot:** ___________

---

### **TC-03: Offline Banner - Syncing State**

**Objective:** Verify banner shows syncing status when reconnected

**Steps:**
1. Start with offline queued actions (from TC-02)
2. Disable airplane mode
3. Observe banner

**Expected Results:**
- ✅ Banner changes to orange: "🔄 Syncing N actions..."
- ✅ Banner disappears when sync complete
- ✅ Success notification appears

**Status:** [ ] Pass  [ ] Fail  
**Screenshot:** ___________

---

### **TC-04: QR Scanner - GateOut**

**Objective:** Verify QR scanner works for student exit

**Steps:**
1. Navigate to "Record OUT"
2. Tap "📷 Scan" button
3. Grant camera permission (if first time)
4. Point camera at valid student QR code
5. Observe result

**Expected Results:**
- ✅ Camera permission dialog appears (first time)
- ✅ QR scanner modal opens with camera view
- ✅ Scanning frame visible
- ✅ Student UID auto-populates on successful scan
- ✅ Alert shows: "Success: Scanned STU001"
- ✅ Modal closes

**Status:** [ ] Pass  [ ] Fail  
**Screenshot:** ___________

---

### **TC-05: QR Scanner - Expired QR Code**

**Objective:** Verify expired QR codes are rejected

**Steps:**
1. Navigate to "Record OUT"
2. Tap "📷 Scan"
3. Scan an expired QR code (created > 24h ago)

**Expected Results:**
- ✅ Alert shows: "Error: QR code has expired"
- ✅ Student UID field remains empty
- ✅ Modal closes

**Status:** [ ] Pass  [ ] Fail  
**Notes:** ___________

---

### **TC-06: QR Scanner - Invalid QR Code**

**Objective:** Verify non-student QR codes are rejected

**Steps:**
1. Navigate to "Record OUT"
2. Tap "📷 Scan"
3. Scan a random QR code (not student QR)

**Expected Results:**
- ✅ Alert shows: "Error: Invalid QR code"
- ✅ Student UID field remains empty
- ✅ Modal closes

**Status:** [ ] Pass  [ ] Fail  
**Notes:** ___________

---

### **TC-07: Gate OUT - Manual Verification**

**Objective:** Record student exit with manual method

**Steps:**
1. Navigate to "Record OUT"
2. Enter Student UID: "STU001"
3. Select method: "Manual"
4. Add note: "Late night pass"
5. Tap "Record OUT"

**Expected Results:**
- ✅ Success alert: "Student OUT recorded successfully"
- ✅ Shows "Manual (Unverified)"
- ✅ Form clears for next entry
- ✅ Returns to ready state

**Status:** [ ] Pass  [ ] Fail  
**API Response:** ___________

---

### **TC-08: Gate OUT - OTP Verification**

**Objective:** Record student exit with OTP method

**Steps:**
1. Navigate to "Record OUT"
2. Enter Student UID: "STU001"
3. Select method: "OTP"
4. Enter 6-digit OTP from student's device
5. Tap "Record OUT"

**Expected Results:**
- ✅ OTP field appears when method selected
- ✅ Success alert: "Student OUT recorded successfully"
- ✅ Shows "Verified" if OTP correct
- ✅ Shows out-pass ID if linked
- ✅ Form clears

**Status:** [ ] Pass  [ ] Fail  
**Notes:** ___________

---

### **TC-09: Gate OUT - No Out-Pass Error**

**Objective:** Verify error when student has no approved out-pass

**Steps:**
1. Navigate to "Record OUT"
2. Enter Student UID without approved outpass
3. Select method: "Manual"
4. Tap "Record OUT"

**Expected Results:**
- ✅ Alert: "Out-Pass Required"
- ✅ Message: "No approved out-pass found for this student"
- ✅ Option to use manual override mentioned

**Status:** [ ] Pass  [ ] Fail  
**Notes:** ___________

---

### **TC-10: Gate IN - On Time Entry**

**Objective:** Record student entry before curfew

**Steps:**
1. Navigate to "Record IN"
2. Scan/enter Student UID: "STU001" (who exited earlier)
3. Select method: "Manual"
4. Tap "Record IN"

**Expected Results:**
- ✅ Success alert: "Student IN recorded successfully"
- ✅ Shows "✓ On time"
- ✅ No late minutes indicated
- ✅ Form clears

**Status:** [ ] Pass  [ ] Fail  
**Time Entered:** ___________

---

### **TC-11: Gate IN - Late Entry**

**Objective:** Record student entry after curfew

**Steps:**
1. Set device time to after hostel curfew
2. Navigate to "Record IN"
3. Enter Student UID: "STU002"
4. Select method: "Manual"
5. Tap "Record IN"

**Expected Results:**
- ✅ Success alert with late warning
- ✅ Shows "⚠️ Late by XX minutes"
- ✅ Manual verification note included
- ✅ Form clears

**Status:** [ ] Pass  [ ] Fail  
**Late Minutes:** ___________

---

### **TC-12: OutPassesToday - Status Display**

**Objective:** Verify out-pass list shows correct statuses

**Steps:**
1. Navigate to GateHome
2. Tap "View Today's Out-Passes →"
3. Observe list items

**Expected Results:**
- ✅ List shows all today's approved outpasses
- ✅ Status badges display correctly:
  - Green badge: "approved"
  - Red badge: "expired"
  - Blue badge: "completed"
- ✅ Student ID visible
- ✅ Validity window shows times
- ✅ Pull-to-refresh works

**Status:** [ ] Pass  [ ] Fail  
**Screenshot:** ___________

---

### **TC-13: VisitorsToday - Within Window**

**Objective:** Allow visitor during visiting hours

**Steps:**
1. Navigate to "View Today's Visitors"
2. During visiting window (16:00-19:00)
3. Find pre-registered visitor
4. Tap "Allow"
5. Confirm action

**Expected Results:**
- ✅ Visitor card shows no "Outside Hours" badge
- ✅ "Allow" button is enabled
- ✅ Confirmation: "Visitor allowed"
- ✅ List refreshes
- ✅ Visitor removed or status updated

**Status:** [ ] Pass  [ ] Fail  
**Time Tested:** ___________

---

### **TC-14: VisitorsToday - Outside Window**

**Objective:** Verify visitor cannot be allowed outside hours

**Steps:**
1. Navigate to "View Today's Visitors"
2. Outside visiting window (e.g., 10:00 AM)
3. Find pre-registered visitor
4. Observe "Allow" button

**Expected Results:**
- ✅ Visitor card shows "Outside Hours" badge (red)
- ✅ "Allow" button is disabled (grayed out)
- ✅ "Deny" button still works
- ✅ Visiting hours displayed at bottom

**Status:** [ ] Pass  [ ] Fail  
**Screenshot:** ___________

---

### **TC-15: VisitorsToday - Deny Visitor**

**Objective:** Deny a visitor entry

**Steps:**
1. Navigate to "View Today's Visitors"
2. Find any visitor
3. Tap "Deny"
4. Confirm in alert dialog
5. Observe result

**Expected Results:**
- ✅ Confirmation dialog: "Are you sure?"
- ✅ Success alert: "Visitor denied"
- ✅ List refreshes
- ✅ Visitor removed from list

**Status:** [ ] Pass  [ ] Fail  
**Notes:** ___________

---

### **TC-16: Security Incident - Text Only**

**Objective:** Report security incident without photos

**Steps:**
1. Navigate to GateHome
2. Tap "🚨 Report Security Incident"
3. Read info banner
4. Enter incident details:
   ```
   Suspicious person loitering near gate at 11:45 PM.
   Male, approx 30 years, blue shirt.
   Left when approached.
   ```
5. Tap "🚨 Report Incident"

**Expected Results:**
- ✅ Info banner explains purpose
- ✅ Text area accepts multi-line input
- ✅ Helper text provides guidance
- ✅ Photo upload shows "Coming soon"
- ✅ Success: "Security incident reported successfully"
- ✅ Returns to GateHome

**Status:** [ ] Pass  [ ] Fail  
**API Response:** ___________

---

### **TC-17: Security Incident - Offline Queue**

**Objective:** Verify incident queues when offline

**Steps:**
1. Enable airplane mode
2. Navigate to "Report Security Incident"
3. Enter incident details
4. Tap "Report Incident"
5. Observe behavior

**Expected Results:**
- ✅ Alert: "Offline"
- ✅ Message: "This incident report will be submitted when you reconnect"
- ✅ Returns to GateHome
- ✅ Offline banner increments count
- ✅ Syncs when online

**Status:** [ ] Pass  [ ] Fail  
**Notes:** ___________

---

### **TC-18: Heartbeat Cleanup**

**Objective:** Verify no memory leaks on navigation

**Steps:**
1. Open Developer Tools / Console
2. Navigate to GateHome (heartbeat starts)
3. Navigate to any other screen
4. Wait 5 seconds
5. Check console for warnings

**Expected Results:**
- ✅ No warnings about active intervals
- ✅ No memory leak warnings
- ✅ Heartbeat stops when leaving screen
- ✅ App remains responsive

**Status:** [ ] Pass  [ ] Fail  
**Console Output:** ___________

---

### **TC-19: Offline Queue - Multiple Actions**

**Objective:** Verify multiple actions queue and sync correctly

**Steps:**
1. Enable airplane mode
2. Record Gate OUT for STU001
3. Record Gate OUT for STU002
4. Attempt to allow a visitor
5. Observe banner (should show 3 pending)
6. Disable airplane mode
7. Wait for sync

**Expected Results:**
- ✅ Banner shows "Offline - 3 actions pending sync"
- ✅ Each action gets queued without error
- ✅ On reconnect, banner shows "Syncing 3 actions..."
- ✅ All 3 actions POST to server
- ✅ Banner disappears when complete
- ✅ Success notifications appear

**Status:** [ ] Pass  [ ] Fail  
**Notes:** ___________

---

### **TC-20: Offline Queue - Failed Sync Retry**

**Objective:** Verify failed actions remain in queue

**Steps:**
1. Queue offline actions
2. Reconnect to network with API server down
3. Observe behavior

**Expected Results:**
- ✅ Sync attempts but fails
- ✅ Actions remain in queue
- ✅ Banner shows "Offline - N actions pending"
- ✅ Will retry on next connectivity change
- ✅ No data loss

**Status:** [ ] Pass  [ ] Fail  
**Notes:** ___________

---

## 📊 Test Summary

**Total Test Cases:** 20  
**Passed:** _____  
**Failed:** _____  
**Blocked:** _____  
**Pass Rate:** _____%

### **Critical Issues Found:**
1. ___________
2. ___________
3. ___________

### **Minor Issues Found:**
1. ___________
2. ___________

### **Recommendations:**
- ___________
- ___________

---

## 🎯 Sign-Off

**Tested By:** ___________  
**Date:** ___________  
**Status:** [ ] Approved  [ ] Rejected  [ ] Needs Revision  
**Comments:** ___________

---

## 📝 Appendix A: API Endpoint Verification

Run these curl commands to verify backend APIs are working:

```bash
# Get auth token
TOKEN=$(curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"guard@demo.mapmars.in","password":"password"}' \
  | jq -r '.token')

# Get today's outpasses
curl -X GET http://localhost:8001/api/v1/gate/outpasses/today \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Device-UUID: TEST-DEVICE-001"

# Get today's visitors
curl -X GET http://localhost:8001/api/v1/gate/visitors/today \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Device-UUID: TEST-DEVICE-001"

# Record gate OUT
curl -X POST http://localhost:8001/api/v1/gate/out \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Device-UUID: TEST-DEVICE-001" \
  -H "Content-Type: application/json" \
  -d '{
    "student_uid": "STU001",
    "method": "manual",
    "hostel_id": 1
  }'

# Record gate IN
curl -X POST http://localhost:8001/api/v1/gate/in \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Device-UUID: TEST-DEVICE-001" \
  -H "Content-Type: application/json" \
  -d '{
    "student_uid": "STU001",
    "method": "manual",
    "hostel_id": 1
  }'

# Allow visitor
curl -X POST http://localhost:8001/api/v1/gate/visitors/1/allow \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Device-UUID: TEST-DEVICE-001" \
  -H "Content-Type: application/json" \
  -d '{
    "method": "manual",
    "hostel_id": 1
  }'

# Report security incident
curl -X POST http://localhost:8001/api/v1/incidents \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "hostel_id": 1,
    "type": "Security",
    "note": "Test incident report from UAT"
  }'
```

---

## 📝 Appendix B: Device Logs Collection

If tests fail, collect these logs:

```bash
# iOS Device Logs
xcrun simctl spawn booted log stream --predicate 'subsystem contains "com.mapmars.hmsstaff"'

# Android Device Logs
adb logcat | grep "MAP-HMS"

# React Native Metro Logs
Look for errors in Metro bundler terminal

# Network Logs
Use Charles Proxy or React Native Debugger
```

