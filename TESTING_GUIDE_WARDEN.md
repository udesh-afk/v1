# Warden Attendance Testing Guide

**Feature:** Consolidated Warden Attendance with Session History  
**Date:** October 12, 2025  
**Status:** Ready for Testing ✅

---

## 🎯 Prerequisites

### Backend Setup
1. Ensure `attendance_v2` feature flag is ENABLED:
   ```bash
   cd api
   php artisan feature:check attendance_v2
   ```

2. Database should have:
   - ✅ `attendance_sessions_v2` table populated
   - ✅ `attendance_logs` table with some historical data
   - ✅ Active warden user with hostel assignment
   - ✅ Students allocated to rooms

3. Start Laravel API:
   ```bash
   cd api
   php artisan serve --port=8001
   ```

### Mobile Setup
1. Install dependencies (if not already):
   ```bash
   cd mobile
   npm install
   ```

2. Update API base URL in `mobile/app.config.json`:
   ```json
   {
     "API_BASE": "http://localhost:8001"
   }
   ```

3. Start Metro bundler:
   ```bash
   npm start
   ```

4. Run app (choose platform):
   ```bash
   # iOS
   npm run ios
   
   # Android
   npm run android
   ```

---

## 🧪 Testing Flows

### **Test 1: Today's Session Overview**

**Goal:** Verify today's session loads and displays correctly

**Steps:**
1. Login as Warden (use demo account: `warden.h1@demo.map.ac.in` / `demo123`)
2. Navigate to Warden section (should land on AttendanceSessionTodayV2)
3. Verify screen displays:
   - ✅ "Today's Attendance Session" title
   - ✅ Session date (today)
   - ✅ Time window (start - end)
   - ✅ Status badge (ACTIVE / SCHEDULED / CLOSED)
   - ✅ Attendance counts: Total, Present, Absent, Unmarked
   - ✅ "Load Rooms" button (if session is active)
   - ✅ 📅 History button in header (top right)

4. Tap "Load Rooms"
5. Verify room cards appear with:
   - ✅ Room name (e.g., "A-1-101")
   - ✅ Total students count
   - ✅ Present / Absent / Unmarked counts
   - ✅ Progress bar with percentage
   - ✅ Room cards are tappable

**Expected Result:** ✅ Pass if all elements display correctly and rooms load

---

### **Test 2: Mark Attendance (Happy Path)**

**Goal:** Mark students present/absent and submit room

**Steps:**
1. From Today's Session, tap any room card
2. Verify RoomRosterV2 screen opens with:
   - ✅ Room name in header
   - ✅ Back button works
   - ✅ Student list with masked UIDs
   - ✅ "Tap to reveal UID" buttons (shows placeholder alert)
   - ✅ Present / Absent buttons for each student
   - ✅ "On Leave" badge for students with approved outpass
   - ✅ Footer showing "X/Y marked"
   - ✅ Submit button (disabled until all marked)

3. Mark several students:
   - Tap "Present" for Student 1 (button turns blue)
   - Tap "Absent" for Student 2 (button turns blue)
   - Verify button states update immediately

4. Complete marking all students

5. Verify submit button becomes enabled (opacity 1)

6. Tap "Submit Room"

7. Verify:
   - ✅ Alert "Success: Room attendance submitted successfully"
   - ✅ On OK, navigates back to Today's Session
   - ✅ Room card shows updated progress (100%)

**Expected Result:** ✅ Pass if marking and submission works correctly

---

### **Test 3: Session History Access**

**Goal:** View past attendance sessions

**Steps:**
1. From Today's Session screen
2. Tap 📅 History button (top right header)
3. Verify SessionHistory screen opens with:
   - ✅ "Past Sessions" or "Session History" title
   - ✅ "Past 7 Days" header
   - ✅ "N sessions found" count
   - ✅ List of session cards with:
     - Date (Today / Yesterday / formatted date)
     - Status badge (Active / Scheduled / Closed)
     - Room completion: "X/Y Rooms"
     - Attendance percentage: "N%"
     - Progress bar
   - ✅ Pull to refresh works

4. Verify sessions are sorted by date (newest first)

5. Scroll through list (if more than 7 sessions)

**Expected Result:** ✅ Pass if history loads and displays properly

---

### **Test 4: View Past Session Detail**

**Goal:** Navigate to specific session detail screen

**Steps:**
1. From Session History, tap any past session card
2. Verify SessionDetail screen opens with:
   - ✅ "Session Details" title
   - ✅ Back button (navigates to history)
   - ✅ Session date (formatted with weekday)
   - ✅ Status badge
   - ✅ Time window
   - ✅ Attendance counts (Total/Present/Absent/Unmarked)
   - ✅ If closed: Yellow banner "This session is closed..."
   - ✅ Room list with:
     - Room names
     - Total students per room
     - Present / Absent / Unmarked counts
     - Progress bars
   - ✅ Room cards are tappable

3. Tap any room card

**Expected Result:** ✅ Pass if session detail displays correctly

---

### **Test 5: Read-Only Mode (Closed Session)**

**Goal:** Verify closed sessions cannot be edited

**Steps:**
1. From SessionHistory, select a CLOSED session
2. Navigate to SessionDetail
3. Verify yellow banner: "ℹ️ This session is closed..."
4. Tap a room card
5. Verify RoomRosterV2 opens in READ-ONLY mode:
   - ✅ No Present/Absent buttons visible
   - ✅ Final status displayed with icons:
     - ✅ Present (green)
     - ❌ Absent (red)
     - ⚠️ Unmarked (yellow)
   - ✅ No submit button in footer
   - ✅ Read-only banner: "📋 Read-only view - This session is closed"
   - ✅ Back button works

6. Verify you cannot make any changes

**Expected Result:** ✅ Pass if read-only mode prevents editing

---

### **Test 6: Offline Support**

**Goal:** Verify attendance marking works offline

**Prerequisites:**
- Must have active internet to load session first

**Steps:**
1. Load today's session and rooms (online)
2. Navigate to a room (RoomRosterV2)
3. Enable Airplane Mode / Disable WiFi
4. Mark 2-3 students as present/absent
5. Verify marks update optimistically in UI
6. Try to submit room (may fail or queue)
7. Re-enable internet
8. Verify:
   - ✅ Marks sync automatically
   - ✅ No data loss

**Expected Result:** ✅ Pass if offline queue works correctly

---

### **Test 7: Navigation Flow End-to-End**

**Goal:** Test complete navigation flow

**Steps:**
1. Login as Warden
2. Land on Today's Session ✅
3. Tap History → SessionHistory ✅
4. Tap back → Today's Session ✅
5. Tap History → SessionHistory ✅
6. Tap past session → SessionDetail ✅
7. Tap back → SessionHistory ✅
8. Tap back → Today's Session ✅
9. Tap room → RoomRosterV2 ✅
10. Tap back → Today's Session ✅
11. Tap History → Tap session → Tap room → RoomRosterV2 (read-only) ✅
12. Navigate back through all screens ✅

**Expected Result:** ✅ Pass if all navigation works without crashes

---

### **Test 8: Error Handling**

**Goal:** Verify error states

**Steps:**
1. **No Network:** 
   - Start offline
   - Open Warden screens
   - Verify error alerts display properly
   - Verify "Refresh" / "Try Again" options work

2. **No Session Today:**
   - If no active session exists
   - Verify empty state: "No Active Session"
   - Verify appropriate message

3. **Invalid Session:**
   - Manually navigate with wrong sessionId (if possible)
   - Verify "Session Not Found" error

4. **All Students Not Marked:**
   - Try to submit room with unmarked students
   - Verify submit button is disabled
   - Verify hint: "Mark all students before submitting"

**Expected Result:** ✅ Pass if all error cases handled gracefully

---

### **Test 9: Loading States**

**Goal:** Verify loading indicators

**Steps:**
1. Clear app cache / Force quit app
2. Login and navigate to Warden section
3. Observe loading indicators:
   - ✅ Today's session loading: Spinner + "Loading today's session..."
   - ✅ Rooms loading: Spinner when "Load Rooms" tapped
   - ✅ Session history loading: Spinner on history screen
   - ✅ Session detail loading: Spinner when opening past session
   - ✅ Room roster loading: Spinner when opening room
   - ✅ Marking: Brief spinner (if visible)
   - ✅ Submitting: Spinner in submit button

**Expected Result:** ✅ Pass if all loading states display appropriately

---

### **Test 10: Status Badges & Colors**

**Goal:** Verify status indicators are correct

**Expected Colors:**
- 🟢 **Active** - Green (#10B981)
- 🟡 **Scheduled** - Yellow/Orange (#F59E0B)
- ⚪ **Closed** - Gray (#6B7280)

**Steps:**
1. View today's session - check status badge color
2. View session history - check all status badge colors
3. View session detail - check status badge color
4. Verify consistency across all screens

**Expected Result:** ✅ Pass if colors match status correctly

---

## 🐛 Known Issues / Pending Features

### **Planned Future Enhancements (Not Blocking):**
- ⏳ Step-up OTP for UID reveal (currently shows placeholder)
- ⏳ Offline queue status banner ("Pending Sync: N")
- ⏳ Bulk mark all present/absent
- ⏳ Search students by name/UID
- ⏳ Attendance reports export

### **Expected TODOs in Code:**
- `RoomRosterV2.tsx:62` - "TODO: Implement OTP flow for UID reveal" ✅ This is expected

---

## 📊 Acceptance Criteria

### **Must Pass:**
- ✅ All 10 test scenarios pass
- ✅ No app crashes
- ✅ No linter errors in codebase
- ✅ Navigation works bidirectionally
- ✅ Data persists correctly
- ✅ Read-only mode enforced for closed sessions
- ✅ Offline marks queue and sync

### **Nice to Have:**
- ⏳ Animations smooth
- ⏳ Performance acceptable on low-end devices
- ⏳ Accessibility features working

---

## 🚨 Bug Reporting Template

If you encounter issues during testing, report using this format:

```markdown
**Bug Title:** [Short description]

**Severity:** Critical / High / Medium / Low

**Steps to Reproduce:**
1. 
2. 
3. 

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Screenshots/Logs:**
[If applicable]

**Environment:**
- Device: iPhone 14 / Pixel 7 / Emulator
- OS: iOS 17 / Android 13
- App Version: [from package.json]
- API Version: [from backend]

**Workaround:**
[If any]
```

---

## ✅ Sign-Off Checklist

After completing all tests:

- [ ] Test 1: Today's Session - ✅ Pass / ❌ Fail
- [ ] Test 2: Mark Attendance - ✅ Pass / ❌ Fail
- [ ] Test 3: Session History - ✅ Pass / ❌ Fail
- [ ] Test 4: Session Detail - ✅ Pass / ❌ Fail
- [ ] Test 5: Read-Only Mode - ✅ Pass / ❌ Fail
- [ ] Test 6: Offline Support - ✅ Pass / ❌ Fail
- [ ] Test 7: Navigation E2E - ✅ Pass / ❌ Fail
- [ ] Test 8: Error Handling - ✅ Pass / ❌ Fail
- [ ] Test 9: Loading States - ✅ Pass / ❌ Fail
- [ ] Test 10: Status Badges - ✅ Pass / ❌ Fail

**Overall Status:** ✅ PASS / ⚠️ PASS WITH ISSUES / ❌ FAIL

**Tested By:** ___________________  
**Date:** ___________________  
**Approved for Merge:** ☐ Yes ☐ No ☐ Conditional

---

## 📚 Related Documentation

- `WARDEN_ATTENDANCE_CONSOLIDATION_COMPLETE.md` - Implementation summary
- `COMMIT_MESSAGE.md` - Detailed commit message
- `PRD_v1.1.md` § 4.6 - Warden attendance requirements
- `API_Spec_v1.1.yaml` - API endpoints documentation
- `docs/uat/mobile/warden.md` - Original UAT guide

---

**Ready to test! 🚀**

