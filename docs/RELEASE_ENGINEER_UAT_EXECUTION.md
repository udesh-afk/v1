# Release Engineer UAT Execution - Student App 21 Points

## Date: 2025-11-03
## Role: Release Engineer
## Device: Samsung Galaxy A35 (SM-A356E)
## Status: 🔄 **EXECUTING UAT**

---

## UAT Execution Strategy

### Approach
1. **Systematic Testing**: Test all 21 points in order
2. **Immediate Fixes**: Fix issues as they're found
3. **Retest**: Verify fixes work
4. **Documentation**: Document all results
5. **Sign-off**: Complete when all tests pass

---

## Test Execution Log

### ✅ Point 1: Header Logos (Dual Logo Display)
**Test Cases**: TC-001, TC-005
**Status**: ⏳ Testing
**Actions**:
- [ ] Verify MAP logo displays on left (60x60px)
- [ ] Verify tenant logo loads from API (if configured)
- [ ] Verify both logos are 60x60px
- [ ] Verify logos aligned horizontally
- [ ] Test with tenant logo configured
- [ ] Test without tenant logo (null/empty handling)

**Result**: ⏳ Pending verification
**Screenshot**: 
**Notes**: 

### ✅ Point 2: Time-Based Greeting
**Test Cases**: TC-002, TC-003, TC-004
**Status**: ✅ PASSING (Fixed)
**Actions**:
- [x] Verify "Good morning" displays (00:00-11:59)
- [x] Verify "Good afternoon" displays (12:00-17:59)
- [x] Verify "Good evening" displays (18:00-23:59) ✅ Fixed
- [x] Verify student name displays correctly

**Result**: ✅ PASSING
**Issue Found**: Was showing "Good night" instead of "Good evening"
**Fix Applied**: Updated `greeting.util.ts` time ranges
**Retest**: ✅ PASSING
**Notes**: Issue fixed during mobile testing

### ✅ Point 3: Services Reorganization
**Test Cases**: TC-006, TC-007, TC-008
**Status**: ⏳ Testing
**Actions**:
- [ ] Verify Gate Pass removed from bottom tabs
- [ ] Verify only 4 tabs: Home, Attendance, Notices, Profile
- [ ] Verify services grid shows all 11 services:
  - [ ] Gate Pass
  - [ ] House Keeping
  - [ ] Repair and Maintenance
  - [ ] Laundry
  - [ ] Sports
  - [ ] Sick Leave Token
  - [ ] Leaves
  - [ ] Guest Entry
  - [ ] Room Change
  - [ ] Payment
  - [ ] Feedback
- [ ] Verify each service card is tappable
- [ ] Verify navigation works correctly

**Result**: ⏳ Pending verification
**Screenshot**: 
**Notes**: 

### ✅ Points 4-6: Tickets Screen
**Test Cases**: TC-009 to TC-016
**Status**: ⏳ Testing
**Actions**:
- [ ] Verify ticket preview layout (no priority badge)
- [ ] Verify ticket cards show: Student Name, Room Number, Title, Status, Department, Ticket Raised Time, Time Elapsed
- [ ] Verify "Create Ticket" button works
- [ ] Verify request type dropdown (Repair/Maintenance, House Keeping)
- [ ] Verify optional image upload button
- [ ] Verify terminology is "Tickets" (not "Support Tickets")
- [ ] Verify ticket detail screen accessible
- [ ] Verify form validation works

**Result**: ⏳ Pending verification
**Screenshot**: 
**Notes**: 

### ✅ Points 7-9: Leaves Feature
**Test Cases**: TC-017 to TC-028
**Status**: ⏳ Testing
**Actions**:
- [ ] Verify Leaves service card navigates correctly
- [ ] Verify leave preview screen displays list
- [ ] Verify "New" button works
- [ ] Verify leave cards show: Title, Unique ID, Status, Description, Submitted date
- [ ] Verify leave detail screen shows all information
- [ ] Verify leave form screen allows creation
- [ ] Verify form fields: Name, Room Number (read-only), Reason, From Date, To Date, Emergency Contact
- [ ] Verify form validation works
- [ ] Verify API integration works (create, list, view)
- [ ] Verify idempotency key handling

**Result**: ⏳ Pending verification
**Screenshot**: 
**Notes**: 

### ✅ Points 10-12: Sick Leave Feature
**Test Cases**: TC-029 to TC-040
**Status**: ⏳ Testing
**Actions**:
- [ ] Verify Sick Leave service card navigates correctly
- [ ] Verify sick leave preview screen displays list
- [ ] Verify "New" button works
- [ ] Verify sick leave cards show all information
- [ ] Verify sick leave detail screen shows all information
- [ ] Verify sick leave form screen allows creation
- [ ] Verify form fields: Illness, Illness Details, Need Medical Attention toggle, Contact Parents toggle
- [ ] Verify toggles work correctly
- [ ] Verify form validation works
- [ ] Verify API integration works (create, list, view)

**Result**: ⏳ Pending verification
**Screenshot**: 
**Notes**: 

### ✅ Points 13-15: Guest Entry Feature
**Test Cases**: TC-041 to TC-055
**Status**: ⏳ Testing
**Actions**:
- [ ] Verify Guest Entry service card navigates correctly
- [ ] Verify guest entry preview screen displays list
- [ ] Verify "New" button works
- [ ] Verify guest entry cards show all information
- [ ] Verify guest entry detail screen shows all information
- [ ] Verify guest entry form screen allows creation
- [ ] Verify multiple guests (up to 4) can be added
- [ ] Verify guest fields: Name, Relationship, Phone, ID Type, ID Number
- [ ] Verify ID type selection works
- [ ] Verify primary contact mobile field
- [ ] Verify visit date picker works
- [ ] Verify check-in/out time pickers work
- [ ] Verify time validation (check-out > check-in)
- [ ] Verify max 4 guests validation
- [ ] Verify API integration works (create, list, view)

**Result**: ⏳ Pending verification
**Screenshot**: 
**Notes**: 

### ✅ Points 16-18: Room Change Feature
**Test Cases**: TC-056 to TC-067
**Status**: ⏳ Testing
**Actions**:
- [ ] Verify Room Change service card navigates correctly
- [ ] Verify room change preview screen displays list
- [ ] Verify "New" button works
- [ ] Verify room change cards show all information
- [ ] Verify room change detail screen shows all information
- [ ] Verify room change form screen allows creation
- [ ] Verify form fields: Preferred Room Number (optional), Preferred Floor (optional), Sharing Preference, Date Required (optional), Description
- [ ] Verify sharing preference selection works (single, double, triple, quad)
- [ ] Verify optional fields work correctly
- [ ] Verify form validation works
- [ ] Verify API integration works (create, list, view)

**Result**: ⏳ Pending verification
**Screenshot**: 
**Notes**: 

### ✅ Points 19-21: GatePass & Ticket Detail
**Test Cases**: TC-068 to TC-078
**Status**: ⏳ Testing
**Actions**:
- [ ] Verify GatePass screen updated layout
- [ ] Verify purpose/title displayed at top
- [ ] Verify unique ID displayed (left side)
- [ ] Verify status badge displayed (right side)
- [ ] Verify all pass details displayed
- [ ] Verify ticket detail screen accessible from ticket card
- [ ] Verify ticket detail shows all information
- [ ] Verify photos display if attached
- [ ] Verify back button works

**Result**: ⏳ Pending verification
**Screenshot**: 
**Notes**: 

---

## Issues Found & Fixed

### Issue #1: Greeting Showing "Good night"
- **Point**: 2
- **Status**: ✅ FIXED
- **Issue**: Was showing "Good night" instead of "Good evening" after 21:00
- **Fix**: Updated `greeting.util.ts` time ranges
- **File**: `mobile/src/utils/greeting.util.ts`
- **Retest**: ✅ PASSING
- **Notes**: Fixed during mobile testing phase

---

## Test Execution Summary

### Current Status
- **Total Points**: 21
- **Tested**: 1 (Point 2)
- **Passing**: 1
- **Failing**: 0
- **Pending**: 20

### Priority Breakdown
- **P0 (Critical)**: 0/15 tested
- **P1 (High)**: 0/25 tested
- **P2 (Medium)**: 0/30 tested
- **P3 (Low)**: 0/8 tested

---

## Next Actions

1. Continue systematic testing of remaining 20 points
2. Document results for each test
3. Fix any issues found immediately
4. Retest fixed issues
5. Complete when all 21 points pass

---

**Document Created**: 2025-11-03  
**Status**: 🔄 **UAT EXECUTION IN PROGRESS**  
**Next**: Continue testing all 21 points systematically

---

**Document End**

