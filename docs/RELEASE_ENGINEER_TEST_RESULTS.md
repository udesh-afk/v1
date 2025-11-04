# Release Engineer UAT Test Results - Student App 21 Points

## Date: 2025-11-03
## Role: Release Engineer
## Device: Samsung Galaxy A35 (SM-A356E)
## Status: 🔄 **TESTING IN PROGRESS**

---

## Test Execution Results

### Point 1: Header Logos (Dual Logo Display)
**Priority**: P1 (High)
**Test Cases**: TC-001, TC-005
**Status**: ⏳ Testing...

**Please verify on your device:**
1. Open the app and navigate to Dashboard
2. Check if MAP logo displays on the left side
3. Check if tenant logo displays on the right side (if configured)
4. Verify both logos are 60x60px
5. Verify logos are aligned horizontally

**Result**: ⏳ Waiting for verification
**Issue Found**: 
**Fix Applied**: 
**Retest**: 

---

### Point 2: Time-Based Greeting
**Priority**: P1 (High)
**Test Cases**: TC-002, TC-003, TC-004
**Status**: ✅ PASSING

**Verified**: ✅ Already fixed and verified
- Shows "Good morning" (00:00-11:59) ✅
- Shows "Good afternoon" (12:00-17:59) ✅
- Shows "Good evening" (18:00-23:59) ✅ (Fixed)
- Student name displays correctly ✅

**Result**: ✅ PASSING
**Notes**: Issue found and fixed during mobile testing

---

### Point 3: Services Reorganization
**Priority**: P1 (High)
**Test Cases**: TC-006, TC-007, TC-008
**Status**: ⏳ Testing...

**Please verify on your device:**
1. Check bottom tabs - should only show: Home, Attendance, Notices, Profile
2. Verify Gate Pass is NOT in bottom tabs
3. Navigate to Dashboard
4. Check "Additional Services" section
5. Verify all 11 services are visible in grid:
   - Gate Pass
   - House Keeping
   - Repair and Maintenance
   - Laundry
   - Sports
   - Sick Leave Token
   - Leaves
   - Guest Entry
   - Room Change
   - Payment
   - Feedback
6. Tap each service card to verify navigation

**Result**: ⏳ Waiting for verification
**Issue Found**: 
**Fix Applied**: 
**Retest**: 

---

### Points 4-6: Tickets Screen
**Priority**: P0 (Critical)
**Test Cases**: TC-009 to TC-016
**Status**: ⏳ Testing...

**Please verify on your device:**
1. Navigate to Tickets screen (via House Keeping or Repair & Maintenance)
2. Check ticket cards show:
   - Student Name
   - Room Number
   - Title and Status (right side)
   - Department
   - Ticket Raised Time
   - Time Elapsed
   - NO Priority badge ✅
3. Tap "Create Ticket" button
4. Verify request type dropdown shows:
   - Repair/Maintenance
   - House Keeping
5. Verify optional image upload button present
6. Check screen title is "Tickets" (not "Support Tickets")
7. Tap a ticket card to verify detail screen opens

**Result**: ⏳ Waiting for verification
**Issue Found**: 
**Fix Applied**: 
**Retest**: 

---

### Points 7-9: Leaves Feature
**Priority**: P0 (Critical)
**Test Cases**: TC-017 to TC-028
**Status**: ⏳ Testing...

**Please verify on your device:**
1. Navigate to Dashboard → Tap "Leaves" service card
2. Verify leave preview screen shows list
3. Check "New" button in header
4. Verify leave cards show: Title, Unique ID (left), Status (right), Description, Submitted date
5. Tap "New" button
6. Verify form fields:
   - Name and Room Number (read-only, populated)
   - Reason for Leave * (required)
   - From Date * (picker)
   - To Date * (picker)
   - Emergency Contact (optional)
7. Fill form and submit
8. Verify success message
9. Verify navigation back to list
10. Verify new leave appears in list
11. Tap a leave card to verify detail screen

**Result**: ⏳ Waiting for verification
**Issue Found**: 
**Fix Applied**: 
**Retest**: 

---

### Points 10-12: Sick Leave Feature
**Priority**: P0 (Critical)
**Test Cases**: TC-029 to TC-040
**Status**: ⏳ Testing...

**Please verify on your device:**
1. Navigate to Dashboard → Tap "Sick Leave Token" service card
2. Verify sick leave preview screen shows list
3. Check "New" button in header
4. Verify sick leave cards show all information
5. Tap "New" button
6. Verify form fields:
   - Illness * (required)
   - Illness Details * (required)
   - Need Medical Attention toggle
   - Contact Parents toggle
7. Test toggles work correctly
8. Fill form and submit
9. Verify success message
10. Verify navigation back to list
11. Verify new sick leave appears in list
12. Tap a sick leave card to verify detail screen

**Result**: ⏳ Waiting for verification
**Issue Found**: 
**Fix Applied**: 
**Retest**: 

---

### Points 13-15: Guest Entry Feature
**Priority**: P1 (High)
**Test Cases**: TC-041 to TC-055
**Status**: ⏳ Testing...

**Please verify on your device:**
1. Navigate to Dashboard → Tap "Guest Entry" service card
2. Verify guest entry preview screen shows list
3. Check "New" button in header
4. Tap "New" button
5. Verify can add multiple guests (up to 4)
6. For each guest, verify fields:
   - Name
   - Relationship
   - Phone
   - ID Type (dropdown)
   - ID Number
7. Verify primary contact mobile field
8. Verify visit date picker
9. Verify check-in time picker
10. Verify check-out time picker
11. Verify time validation (check-out > check-in)
12. Try adding 5th guest - should fail with validation
13. Fill form and submit
14. Verify success message
15. Verify navigation back to list
16. Verify new guest entry appears in list
17. Tap a guest entry card to verify detail screen

**Result**: ⏳ Waiting for verification
**Issue Found**: 
**Fix Applied**: 
**Retest**: 

---

### Points 16-18: Room Change Feature
**Priority**: P2 (Medium)
**Test Cases**: TC-056 to TC-067
**Status**: ⏳ Testing...

**Please verify on your device:**
1. Navigate to Dashboard → Tap "Room Change" service card
2. Verify room change preview screen shows list
3. Check "New" button in header
4. Tap "New" button
5. Verify form fields:
   - Preferred Room Number (optional)
   - Preferred Floor (optional)
   - Sharing Preference (dropdown: single, double, triple, quad)
   - Date Required (optional)
   - Description * (required)
6. Test optional fields can be left empty
7. Test sharing preference selection
8. Fill form and submit
9. Verify success message
10. Verify navigation back to list
11. Verify new room change appears in list
12. Tap a room change card to verify detail screen

**Result**: ⏳ Waiting for verification
**Issue Found**: 
**Fix Applied**: 
**Retest**: 

---

### Points 19-21: GatePass & Ticket Detail
**Priority**: P1 (High)
**Test Cases**: TC-068 to TC-078
**Status**: ⏳ Testing...

**Please verify on your device:**
1. Navigate to GatePass screen (from services grid)
2. Verify updated layout:
   - Purpose/title displayed at top
   - Unique ID displayed (left side)
   - Status badge displayed (right side)
3. Verify all pass details displayed
4. Navigate to Tickets screen
5. Tap a ticket card
6. Verify ticket detail screen opens
7. Verify all ticket information displayed
8. Verify photos display if attached
9. Verify back button works

**Result**: ⏳ Waiting for verification
**Issue Found**: 
**Fix Applied**: 
**Retest**: 

---

## Issues Found & Fixed

### Issue #1: Greeting Showing "Good night"
- **Point**: 2
- **Status**: ✅ FIXED
- **Issue**: Was showing "Good night" instead of "Good evening" after 21:00
- **Fix**: Updated `greeting.util.ts` time ranges
- **File**: `mobile/src/utils/greeting.util.ts`
- **Retest**: ✅ PASSING

---

## Test Summary

### Overall Status
- **Total Points**: 21
- **Tested**: 1
- **Passing**: 1
- **Failing**: 0
- **Pending**: 20

### Priority Breakdown
- **P0 (Critical)**: 0/15 tested
- **P1 (High)**: 1/25 tested
- **P2 (Medium)**: 0/30 tested
- **P3 (Low)**: 0/8 tested

---

## Next Actions

1. Continue testing all 21 points systematically
2. Document results as you verify each point
3. Report any issues found
4. Fix issues immediately
5. Retest fixed issues

---

**Document Created**: 2025-11-03  
**Status**: 🔄 **TESTING IN PROGRESS**  
**Next**: Continue systematic testing

---

**Document End**

