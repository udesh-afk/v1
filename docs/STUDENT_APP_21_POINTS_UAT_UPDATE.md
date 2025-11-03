# UAT Update: Student App - 21 UI/UX Points Implementation

## Document Version: 1.0
## Date: 2025-11-03
## Author: QA Team

---

## Overview

This document outlines the User Acceptance Testing (UAT) updates required for the 21 UI/UX improvement points implemented in the Student Application. All features have been implemented and require comprehensive testing before deployment.

---

## Test Coverage Summary

| Feature | Test Cases | Priority | Status |
|---------|-----------|----------|--------|
| Header Logos & Greeting | 5 | High | Pending |
| Services Reorganization | 3 | High | Pending |
| Tickets/Repair/Housekeeping | 8 | High | Pending |
| Leaves Feature | 12 | High | Pending |
| Sick Leave Feature | 12 | High | High |
| Guest Entry Feature | 15 | High | Pending |
| Room Change Feature | 12 | Medium | Pending |
| Gate Pass Updates | 6 | Medium | Pending |
| Ticket Detail Screen | 5 | Medium | Pending |

**Total Test Cases: 78**

---

## 1. Header & Greeting (Points 1-2)

### Test Cases

#### TC-001: Dual Logo Display
- **Priority**: High
- **Steps**:
  1. Log in as student
  2. Navigate to Dashboard
  3. Verify MAP logo displays on left
  4. Verify tenant logo displays on right (if configured)
  5. Verify both logos are 60x60px
  6. Verify logos are aligned horizontally
- **Expected**: Both logos visible and properly aligned
- **Note**: Test with tenant logo configured and without

#### TC-002: Time-Based Greeting - Morning
- **Priority**: Medium
- **Steps**:
  1. Access dashboard between 00:00-11:59
  2. Verify greeting shows "Good morning"
- **Expected**: "Good morning, {Student Name}"

#### TC-003: Time-Based Greeting - Afternoon
- **Priority**: Medium
- **Steps**:
  1. Access dashboard between 12:00-17:59
  2. Verify greeting shows "Good afternoon"
- **Expected**: "Good afternoon, {Student Name}"

#### TC-004: Time-Based Greeting - Evening
- **Priority**: Medium
- **Steps**:
  1. Access dashboard between 18:00-23:59
  2. Verify greeting shows "Good evening"
- **Expected**: "Good evening, {Student Name}"

#### TC-005: Tenant Logo from API
- **Priority**: High
- **Steps**:
  1. Configure tenant logo in admin panel
  2. Verify logo URL in profile API response
  3. Verify logo displays in mobile app
- **Expected**: Tenant logo loads from API correctly

---

## 2. Services Reorganization (Point 3)

### Test Cases

#### TC-006: Gate Pass Removed from Tabs
- **Priority**: High
- **Steps**:
  1. Log in as student
  2. Verify bottom tabs do not include "Gate Pass"
  3. Verify only Home, Attendance, Notices, Profile tabs visible
- **Expected**: Gate Pass removed from tabs

#### TC-007: Services Grid Display
- **Priority**: High
- **Steps**:
  1. Navigate to Dashboard
  2. Scroll to "Additional Services" section
  3. Verify 11 services displayed in grid:
     - Gate Pass, House Keeping, Repair and Maintenance, Laundry, Sports, Sick Leave Token, Leaves, Guest Entry, Room Change, Payment, Feedback
- **Expected**: All 11 services visible in grid layout

#### TC-008: Service Navigation
- **Priority**: High
- **Steps**:
  1. Tap each service card
  2. Verify navigation to correct screen
  3. Verify House Keeping navigates to Tickets with category filter
  4. Verify Repair and Maintenance navigates to Tickets with category filter
- **Expected**: All services navigate correctly

---

## 3. Tickets/Repair/Housekeeping (Points 4-6)

### Test Cases

#### TC-009: Ticket Preview Layout
- **Priority**: High
- **Steps**:
  1. Navigate to Tickets screen
  2. Verify ticket cards show:
     - Student Name
     - Room Number
     - Title
     - Status (right side)
     - Department
     - Ticket Raised Time
     - Time Elapsed
  3. Verify priority badge is NOT visible
- **Expected**: All elements displayed correctly

#### TC-010: Ticket Creation Form
- **Priority**: High
- **Steps**:
  1. Tap "New" button on Tickets screen
  2. Verify "Create Ticket" modal opens
  3. Verify "Request Type" dropdown present (Repair/Maintenance, House Keeping)
  4. Verify "Issue" text input present
  5. Verify "Description" text area present
  6. Verify "Upload Photo / Document (Optional)" button present
  7. Verify "Back" and "Submit" buttons present
- **Expected**: All form fields displayed correctly

#### TC-011: Ticket Creation - Validation
- **Priority**: High
- **Steps**:
  1. Open ticket creation form
  2. Leave all fields empty
  3. Tap "Submit"
  4. Verify validation error shown
  5. Fill required fields
  6. Tap "Submit"
  7. Verify ticket created successfully
- **Expected**: Validation works correctly

#### TC-012: Ticket Terminology
- **Priority**: Medium
- **Steps**:
  1. Navigate to Tickets screen
  2. Verify header title is "Tickets" (not "Support Tickets")
  3. Verify empty state text uses "tickets"
- **Expected**: Terminology updated throughout

#### TC-013: Ticket Category Filter
- **Priority**: Medium
- **Steps**:
  1. Navigate from "House Keeping" service card
  2. Verify Tickets screen shows only housekeeping tickets
  3. Navigate from "Repair and Maintenance" service card
  4. Verify Tickets screen shows only repair tickets
- **Expected**: Category filter works correctly

#### TC-014: Ticket Detail Screen
- **Priority**: High
- **Steps**:
  1. Tap on a ticket card
  2. Verify TicketDetailScreen opens
  3. Verify all ticket information displayed
  4. Verify photos displayed if attached
- **Expected**: Detail screen shows complete information

#### TC-015: Ticket Status Display
- **Priority**: Medium
- **Steps**:
  1. View tickets with different statuses
  2. Verify status badges show correct colors:
     - Pending: Yellow/Orange
     - Done: Green
  3. Verify status labels are readable
- **Expected**: Status display is clear and accurate

#### TC-016: Ticket Time Elapsed
- **Priority**: Low
- **Steps**:
  1. Create a ticket
  2. Wait a few minutes
  3. Refresh tickets list
  4. Verify time elapsed updates
- **Expected**: Time elapsed calculates correctly

---

## 4. Leaves Feature (Points 7-9)

### Test Cases

#### TC-017: Leave Preview Screen
- **Priority**: High
- **Steps**:
  1. Navigate to Leaves screen
  2. Verify list of leave requests displayed
  3. Verify each card shows:
     - Title
     - Unique ID (left)
     - Status badge (right)
     - Description (2-line preview)
     - Submitted date
  4. Verify "New" button in header
- **Expected**: All elements displayed correctly

#### TC-018: Leave Creation
- **Priority**: High
- **Steps**:
  1. Tap "New" button
  2. Fill in leave form:
     - Reason for Leave *
     - From Date *
     - To Date *
     - Emergency Contact (Optional)
  3. Tap "Submit Request"
  4. Verify leave created with unique ID (format: LEV-XXXXXXXX)
  5. Verify leave appears in list
- **Expected**: Leave created successfully

#### TC-019: Leave Form Validation
- **Priority**: High
- **Steps**:
  1. Open leave form
  2. Leave required fields empty
  3. Tap "Submit Request"
  4. Verify validation error shown
  5. Select "To Date" before "From Date"
  6. Verify validation error shown
- **Expected**: Validation works correctly

#### TC-020: Leave Detail Screen
- **Priority**: Medium
- **Steps**:
  1. Tap on a leave card
  2. Verify LeaveDetailScreen opens
  3. Verify "Reason for Leave" label with Status badge (right side)
  4. Verify Unique ID displayed
  5. Verify Description displayed
  6. Verify Submitted Date displayed
- **Expected**: All details displayed correctly

#### TC-021: Leave Status Updates
- **Priority**: Medium
- **Steps**:
  1. Create a leave request
  2. Verify status is "pending"
  3. (Admin approves/rejects)
  4. Refresh leaves list
  5. Verify status updated correctly
- **Expected**: Status updates reflect correctly

#### TC-022: Leave Rejection with Reason
- **Priority**: Medium
- **Steps**:
  1. Create a leave request
  2. (Admin rejects with reason)
  3. View leave detail
  4. Verify rejection reason displayed
  5. Verify status badge shows "REJECTED (with reason)"
- **Expected**: Rejection reason visible

#### TC-023: Leave Unique ID Format
- **Priority**: Low
- **Steps**:
  1. Create multiple leaves
  2. Verify all have unique IDs
  3. Verify format: LEV-XXXXXXXX (8 alphanumeric)
  4. Verify IDs are unique
- **Expected**: Unique IDs generated correctly

#### TC-024: Leave API Integration
- **Priority**: High
- **Steps**:
  1. Test API endpoints:
     - GET /api/v1/student/leaves
     - POST /api/v1/student/leaves
     - GET /api/v1/student/leaves/{id}
  2. Verify responses match expected format
  3. Verify error handling
- **Expected**: API works correctly

#### TC-025: Leave Date Selection
- **Priority**: Medium
- **Steps**:
  1. Open leave form
  2. Select "From Date"
  3. Verify date picker works (iOS/Android)
  4. Select "To Date"
  5. Verify "To Date" cannot be before "From Date"
- **Expected**: Date pickers work correctly

#### TC-026: Leave Emergency Contact
- **Priority**: Low
- **Steps**:
  1. Create leave with emergency contact
  2. Verify contact saved
  3. Create leave without emergency contact
  4. Verify leave still created
- **Expected**: Optional field works correctly

#### TC-027: Leave List Refresh
- **Priority**: Medium
- **Steps**:
  1. Pull down to refresh leaves list
  2. Verify loading indicator shown
  3. Verify list updates
- **Expected**: Pull-to-refresh works

#### TC-028: Leave Empty State
- **Priority**: Low
- **Steps**:
  1. Log in as new student (no leaves)
  2. Navigate to Leaves screen
  3. Verify empty state message
  4. Tap "Create First Leave"
  5. Verify form opens
- **Expected**: Empty state handled gracefully

---

## 5. Sick Leave Feature (Points 10-12)

### Test Cases

#### TC-029: Sick Leave Preview Screen
- **Priority**: High
- **Steps**: Similar to TC-017
- **Expected**: All elements displayed correctly

#### TC-030: Sick Leave Creation
- **Priority**: High
- **Steps**:
  1. Tap "New" button
  2. Fill in sick leave form:
     - Illness *
     - Illness Details *
     - Need Medical Attention toggle
     - Contact Parents toggle
  3. Tap "Submit Request"
  4. Verify sick leave created with unique ID (format: SLK-XXXXXXXX)
- **Expected**: Sick leave created successfully

#### TC-031: Sick Leave Toggles
- **Priority**: High
- **Steps**:
  1. Open sick leave form
  2. Toggle "Need Medical Attention" on/off
  3. Verify toggle state persists
  4. Toggle "Contact Parents" on/off
  5. Verify toggle state persists
- **Expected**: Toggles work correctly

#### TC-032: Sick Leave Detail Screen
- **Priority**: Medium
- **Steps**: Similar to TC-020
- **Expected**: All details displayed correctly

#### TC-033: Sick Leave Rejection with Reason
- **Priority**: Medium
- **Steps**: Similar to TC-022
- **Expected**: Rejection reason visible

#### TC-034 through TC-042: Similar test cases as Leaves (TC-023 to TC-028)
- **Priority**: Various
- **Expected**: Same as corresponding Leave test cases

---

## 6. Guest Entry Feature (Points 19-21)

### Test Cases

#### TC-043: Guest Entry Preview Screen
- **Priority**: High
- **Steps**: Similar to TC-017
- **Expected**: All elements displayed correctly

#### TC-044: Guest Entry Creation - Single Guest
- **Priority**: High
- **Steps**:
  1. Tap "New" button
  2. Fill in guest entry form:
     - Guest Name *
     - Relationship *
     - Guest ID Proof Type *
     - Guest ID Number *
     - Primary Contact Mobile Number *
     - Visit Date *
     - Check-in Time *
     - Check-out Time *
     - Purpose to Visit *
  3. Tap "Submit"
  4. Verify guest entry created with unique ID (format: GST-XXXXXXXX)
- **Expected**: Guest entry created successfully

#### TC-045: Guest Entry Creation - Multiple Guests (up to 4)
- **Priority**: High
- **Steps**:
  1. Open guest entry form
  2. Tap "Add Guest" button
  3. Add up to 4 guests
  4. Fill details for each guest
  5. Verify "Add Guest" disabled after 4 guests
  6. Submit form
  7. Verify all guests saved
- **Expected**: Multiple guests handled correctly

#### TC-046: Guest Entry - Remove Guest
- **Priority**: Medium
- **Steps**:
  1. Add multiple guests
  2. Tap remove icon on a guest
  3. Verify guest removed
  4. Verify cannot remove last guest
- **Expected**: Guest removal works correctly

#### TC-047: Guest Entry - Relationship Dropdown
- **Priority**: Medium
- **Steps**:
  1. Open guest entry form
  2. Scroll through relationship options
  3. Select a relationship
  4. Verify selection highlighted
- **Expected**: Relationship selection works

#### TC-048: Guest Entry - ID Type Dropdown
- **Priority**: Medium
- **Steps**:
  1. Select ID Proof Type
  2. Verify options: Aadhar Card, Driving License, Passport, Voter ID
  3. Verify selection works
- **Expected**: ID type selection works

#### TC-049: Guest Entry - Time Pickers
- **Priority**: High
- **Steps**:
  1. Select Check-in Time
  2. Verify time picker works (iOS/Android)
  3. Select Check-out Time
  4. Verify check-out time cannot be before check-in time
- **Expected**: Time pickers work correctly

#### TC-050: Guest Entry Detail Screen
- **Priority**: Medium
- **Steps**:
  1. Tap on guest entry card
  2. Verify GuestEntryDetailScreen opens
  3. Verify all guests displayed with details
  4. Verify visit date, times, purpose displayed
- **Expected**: All details displayed correctly

#### TC-051 through TC-057: Similar test cases as Leaves
- **Priority**: Various
- **Expected**: Same as corresponding Leave test cases

---

## 7. Room Change Feature (Points 16-18)

### Test Cases

#### TC-058: Room Change Preview Screen
- **Priority**: Medium
- **Steps**: Similar to TC-017
- **Expected**: All elements displayed correctly

#### TC-059: Room Change Creation
- **Priority**: Medium
- **Steps**:
  1. Tap "New" button
  2. Fill in room change form:
     - Description *
     - Preferred Room Number (Optional)
     - Preferred Floor (Optional)
     - Sharing Preference (Optional)
     - Date Required (Optional)
  3. Tap "Submit Request"
  4. Verify room change created with unique ID (format: RMC-XXXXXXXX)
- **Expected**: Room change created successfully

#### TC-060: Room Change - Sharing Preference
- **Priority**: Low
- **Steps**:
  1. Open room change form
  2. Select sharing preference (Single/Double/Triple/Quad)
  3. Verify selection highlighted
- **Expected**: Sharing preference selection works

#### TC-061 through TC-069: Similar test cases as Leaves
- **Priority**: Various
- **Expected**: Same as corresponding Leave test cases

---

## 8. Gate Pass Updates (Points 13-15)

### Test Cases

#### TC-070: Gate Pass Preview Layout
- **Priority**: Medium
- **Steps**:
  1. Navigate to Gate Pass screen
  2. Verify cards show:
     - Title/Purpose
     - Unique ID (if available, left side)
     - Status badge (right side)
     - Out date/time
     - Expected In date/time
     - Actual In date/time (if available)
  3. Verify layout matches new pattern
- **Expected**: Layout updated correctly

#### TC-071: Gate Pass Unique ID
- **Priority**: Low
- **Steps**:
  1. Create gate pass
  2. Verify unique ID displayed if available
  3. Verify format matches other features
- **Expected**: Unique ID displayed correctly

#### TC-072: Gate Pass Status Badge
- **Priority**: Medium
- **Steps**:
  1. View gate passes with different statuses
  2. Verify status badges positioned on right
  3. Verify colors match pattern
- **Expected**: Status badges displayed correctly

#### TC-073 through TC-075: Additional Gate Pass test cases
- **Priority**: Low
- **Expected**: Gate Pass functionality works as before

---

## 9. Ticket Detail Screen

### Test Cases

#### TC-076: Ticket Detail Display
- **Priority**: Medium
- **Steps**:
  1. Navigate to Tickets screen
  2. Tap on a ticket
  3. Verify TicketDetailScreen opens
  4. Verify all information displayed:
     - Title and Status (right side)
     - Student Name and Room
     - Request Type
     - Department
     - Description
     - Photos (if any)
     - Ticket Raised Time
     - Ticket ID
- **Expected**: All details displayed correctly

#### TC-077: Ticket Detail - Photos
- **Priority**: Low
- **Steps**:
  1. Create ticket with photos
  2. View ticket detail
  3. Verify photos displayed in horizontal scroll
  4. Verify photos are clickable/viewable
- **Expected**: Photos displayed correctly

#### TC-078: Ticket Detail - Time Elapsed
- **Priority**: Low
- **Steps**:
  1. Create ticket
  2. Wait a few minutes
  3. View ticket detail
  4. Verify time elapsed updates
- **Expected**: Time elapsed calculates correctly

---

## Testing Checklist

### Pre-Deployment Testing

- [ ] All 78 test cases executed
- [ ] All High priority test cases passed
- [ ] All API endpoints tested with Postman
- [ ] Database migrations tested
- [ ] Mobile app tested on iOS
- [ ] Mobile app tested on Android
- [ ] Error handling verified
- [ ] Form validation verified
- [ ] Navigation flows verified
- [ ] Status badges verified
- [ ] Empty states verified
- [ ] Pull-to-refresh verified
- [ ] Date/time pickers verified (both platforms)
- [ ] Unique ID generation verified
- [ ] Rejection reasons displayed correctly

### Platform-Specific Testing

- [ ] iOS: Date pickers work correctly
- [ ] iOS: Time pickers work correctly
- [ ] iOS: Navigation animations smooth
- [ ] Android: Date pickers work correctly
- [ ] Android: Time pickers work correctly
- [ ] Android: Navigation animations smooth
- [ ] Android: Back button behavior correct

### Integration Testing

- [ ] API endpoints return correct data
- [ ] Mobile app handles API errors gracefully
- [ ] Mock data fallbacks work correctly
- [ ] Tenant logo loading works
- [ ] Profile API integration works

---

## Known Issues & Workarounds

### Issue 1: Room Change Backend
- **Status**: Implemented but needs testing
- **Risk**: Low
- **Workaround**: None

### Issue 2: Ticket Photo Upload
- **Status**: UI created, backend integration pending
- **Risk**: Medium
- **Workaround**: Feature can be disabled if needed

---

## Test Data Requirements

1. **Student Accounts**: Multiple test students with different states
2. **Leaves**: Mix of pending, approved, rejected leaves
3. **Sick Leaves**: Mix of pending, approved, rejected sick leaves
4. **Guest Entries**: Entries with 1, 2, 3, and 4 guests
5. **Room Changes**: Mix of pending, approved, rejected room changes
6. **Tickets**: Mix of tickets with different statuses and categories
7. **Gate Passes**: Mix of active and completed passes

---

## Sign-Off

### Development Team
- [ ] All features implemented
- [ ] Code reviewed
- [ ] Ready for QA

### QA Team
- [ ] Test plan reviewed
- [ ] Test cases ready
- [ ] Testing started

### Product Owner
- [ ] Requirements met
- [ ] Ready for UAT

---

**Document End**

