# PRD Update: Student App - 21 UI/UX Points Implementation

## Document Version: 1.2
## Date: 2025-11-03
## Author: Development Team

---

## Overview

This document updates the Product Requirements Document (PRD) to include the 21 UI/UX improvement points implemented for the Student Application. These changes enhance user experience, improve feature discoverability, and streamline common workflows.

---

## 1. Header & Greeting Enhancements

### 1.1 Dual Logo Display
**Requirement**: Display both MAP logo and Tenant logo side-by-side in the dashboard header.

**Implementation Details**:
- MAP logo: Static asset (`map-logo.png`)
- Tenant logo: Dynamically fetched from tenant settings via profile API
- Logo storage: Supports both S3 (presigned URLs) and local storage
- Layout: Horizontal flex layout with 60x60px logo sizes

**API Changes**:
- `GET /api/v1/student/profile` now returns `tenant_logo_url` field

**Files Modified**:
- `api/app/Http/Controllers/Api/V1/Student/ProfileController.php`
- `mobile/src/screens/student/DashboardScreen.tsx`

### 1.2 Time-Based Greeting
**Requirement**: Replace static "Welcome back" with time-sensitive greeting.

**Implementation Details**:
- Morning: "Good morning" (00:00 - 11:59)
- Afternoon: "Good afternoon" (12:00 - 17:59)
- Evening: "Good evening" (18:00 - 23:59)
- Format: "{Greeting}, {Student Name}"

**Files Created**:
- `mobile/src/utils/greeting.util.ts`

**Files Modified**:
- `mobile/src/screens/student/DashboardScreen.tsx`

---

## 2. Services Reorganization

### 2.1 Navigation Restructure
**Requirement**: Remove Gate Pass from bottom tab navigation and reorganize Additional Services.

**Changes**:
- **Removed**: Gate Pass from bottom tabs
- **Added**: Gate Pass as stack screen (accessible from dashboard)
- **Services Grid**: Updated to show 11 services:
  1. Gate Pass
  2. House Keeping (tickets category: housekeeping)
  3. Repair and Maintenance (tickets category: repair_maintenance)
  4. Laundry
  5. Sports
  6. Sick Leave Token
  7. Leaves
  8. Guest Entry
  9. Room Change
  10. Payment
  11. Feedback

**Files Modified**:
- `mobile/src/screens/student/DashboardScreen.tsx`
- `mobile/src/navigation/student.tabs.tsx`
- `mobile/src/navigation/RootNavigator.tsx`

---

## 3. Tickets/Repair/Housekeeping Updates

### 3.1 Ticket Preview Layout
**Requirement**: Update ticket cards to show comprehensive information.

**Display Elements**:
- Student Name
- Room Number
- Title
- Status (right side)
- Department
- Ticket Raised Time
- Time Elapsed

**Removed**: Priority badge

**Files Modified**:
- `mobile/src/types/index.ts` (Ticket interface updated)
- `mobile/src/screens/student/TicketsScreen.tsx`

### 3.2 Ticket Creation Form
**Requirement**: Redesign ticket creation modal.

**Form Fields**:
- Request Type * (dropdown: Repair/Maintenance, House Keeping)
- Issue * (text input)
- Description * (text area)
- Upload Photo / Document (Optional) (button)

**Actions**:
- Back button (closes modal)
- Submit button (creates ticket)

**Files Modified**:
- `mobile/src/screens/student/TicketsScreen.tsx`

### 3.3 Ticket Terminology
**Requirement**: Update terminology from "Support Tickets" to "Tickets".

**Changes**:
- Screen title: "Tickets"
- Empty state text: "No tickets"
- Header dynamically updates based on category filter

**Files Modified**:
- `mobile/src/screens/student/TicketsScreen.tsx`
- `mobile/src/navigation/RootNavigator.tsx`

---

## 4. Leaves Feature

### 4.1 Leave Preview Screen
**Requirement**: Display list of leave requests with key information.

**Display Elements**:
- Title of leave
- Unique ID (left side)
- Status badge (right side)
- Description (2-line preview)
- Submitted date

**Actions**:
- "New" button in header (creates new leave)
- Card tap (navigates to detail screen)

**Backend API**:
- `GET /api/v1/student/leaves` - List leaves
- `POST /api/v1/student/leaves` - Create leave
- `GET /api/v1/student/leaves/{id}` - Get leave details

**Files Created**:
- `api/database/migrations/tenant/2025_11_03_120000_create_leaves_table.php`
- `api/app/Domain/Leaves/Models/Leave.php`
- `api/app/Http/Controllers/Api/V1/Student/LeaveController.php`
- `mobile/src/screens/student/LeavePreviewScreen.tsx`

### 4.2 Leave Detail Screen
**Requirement**: Display full leave request details.

**Display Elements**:
- "Reason for Leave" label with Status badge (right side)
- Unique ID
- Description
- Submitted Date

**Files Created**:
- `mobile/src/screens/student/LeaveDetailScreen.tsx`

### 4.3 Leave Form Screen
**Requirement**: Create new leave request form.

**Form Fields**:
- Name and Room Number (default, read-only)
- Reason for Leave * (text input)
- From Date * (date picker)
- To Date * (date picker)
- Emergency Contact (Optional) (text input)

**Actions**:
- Close button
- Submit Request button

**Files Created**:
- `mobile/src/screens/student/LeaveFormScreen.tsx`

---

## 5. Sick Leave Feature

### 5.1 Sick Leave Preview Screen
**Requirement**: Display list of sick leave requests.

**Display Elements**:
- Title of sick leave
- Unique ID (left side)
- Status badge (right side, shows "with reason" if rejected)
- Description (2-line preview)
- Submitted date

**Files Created**:
- `api/database/migrations/tenant/2025_11_03_120001_create_sick_leaves_table.php`
- `api/app/Domain/SickLeaves/Models/SickLeave.php`
- `api/app/Http/Controllers/Api/V1/Student/SickLeaveController.php`
- `mobile/src/screens/student/SickLeavePreviewScreen.tsx`

### 5.2 Sick Leave Detail Screen
**Requirement**: Display full sick leave details.

**Display Elements**:
- "Illness for Sick Leave" label with Status badge (right side, shows "with reason" if rejected)
- Unique ID
- Description
- Submitted Date

**Files Created**:
- `mobile/src/screens/student/SickLeaveDetailScreen.tsx`

### 5.3 Sick Leave Form Screen
**Requirement**: Create new sick leave request form.

**Form Fields**:
- Name and Room Number (default, read-only)
- Illness * (text input)
- Illness Details * (text area)
- Need Medical Attention toggle ("Do you need to see a doctor?")
- Contact Parents toggle ("Should we inform your parents?")

**Files Created**:
- `mobile/src/screens/student/SickLeaveFormScreen.tsx`

---

## 6. Outpass/Gate Pass Updates

### 6.1 Gate Pass Preview Layout
**Requirement**: Update gate pass cards to match new layout pattern.

**Display Elements**:
- Title/Purpose
- Unique ID (if available, left side)
- Status badge (right side)
- Out date/time
- Expected In date/time
- Actual In date/time (if available)
- Approved by (if available)
- Requested timestamp

**Files Modified**:
- `mobile/src/screens/student/GatePassScreen.tsx`

---

## 7. Room Change Feature

### 7.1 Room Change Preview Screen
**Requirement**: Display list of room change requests.

**Display Elements**:
- "Room Change Request" title
- Unique ID (left side)
- Status badge (right side, shows "with reason" if rejected)
- Description (2-line preview)
- Submitted date

**Backend API**:
- `GET /api/v1/student/room-changes` - List room changes
- `POST /api/v1/student/room-changes` - Create room change
- `GET /api/v1/student/room-changes/{id}` - Get room change details

**Files Created**:
- `api/database/migrations/tenant/2025_11_03_120003_create_room_changes_table.php`
- `api/app/Domain/RoomChanges/Models/RoomChange.php`
- `api/app/Http/Controllers/Api/V1/Student/RoomChangeController.php`
- `mobile/src/screens/student/RoomChangePreviewScreen.tsx`

### 7.2 Room Change Detail Screen
**Requirement**: Display full room change details.

**Display Elements**:
- "Room Change Request" label with Status badge (right side, shows "with reason" if rejected)
- Unique ID
- Description
- Preferred Room Number (if specified)
- Preferred Floor (if specified)
- Sharing Preference (if specified)
- Date Required (if specified)
- Submitted Date

**Files Created**:
- `mobile/src/screens/student/RoomChangeDetailScreen.tsx`

### 7.3 Room Change Form Screen
**Requirement**: Create new room change request form.

**Form Fields**:
- Name and Room Number (default, read-only)
- Description * (text area)
- Preferred Room Number (Optional) (text input)
- Preferred Floor (Optional) (text input)
- Sharing Preference (Optional) (single/double/triple/quad buttons)
- Date Required (Optional) (date picker)

**Files Created**:
- `mobile/src/screens/student/RoomChangeFormScreen.tsx`

---

## 8. Guest Entry Feature

### 8.1 Guest Entry Preview Screen
**Requirement**: Display list of guest entry requests.

**Display Elements**:
- "Parents Visit" title
- Unique ID (left side)
- Status badge (right side, shows "with reason" if rejected)
- Description (2-line preview)
- Submitted date

**Backend API**:
- `GET /api/v1/student/guest-entries` - List guest entries
- `POST /api/v1/student/guest-entries` - Create guest entry (supports up to 4 guests)
- `GET /api/v1/student/guest-entries/{id}` - Get guest entry details

**Files Created**:
- `api/database/migrations/tenant/2025_11_03_120002_create_guest_entries_table.php`
- `api/app/Domain/GuestEntries/Models/GuestEntry.php`
- `api/app/Http/Controllers/Api/V1/Student/GuestEntryController.php`
- `mobile/src/screens/student/GuestEntryPreviewScreen.tsx`

### 8.2 Guest Entry Detail Screen
**Requirement**: Display full guest entry details.

**Display Elements**:
- "Guest Entry" label with Status badge (right side, shows "with reason" if rejected)
- Unique ID
- Description
- Guests list (up to 4 guests, each showing name, relationship, ID type, ID number, phone)
- Visit Date
- Check-in / Check-out Time
- Purpose to Visit
- Submitted Date

**Files Created**:
- `mobile/src/screens/student/GuestEntryDetailScreen.tsx`

### 8.3 Guest Entry Form Screen
**Requirement**: Create new guest entry request form.

**Form Fields**:
- Name and Room Number (default, read-only)
- Guest Name * (up to 4 guests):
  - Guest Name * (text input)
  - Relationship with Student * (dropdown: Father, Mother, Brother, Sister, Uncle, Aunt, Other)
  - Phone (Optional) (text input)
  - Guest ID Proof Type * (dropdown: Aadhar Card, Driving License, Passport, Voter ID)
  - Guest ID Number * (text input)
- Primary Contact Mobile Number * (text input)
- Visit Date * (date picker)
- Check-in Time * (time picker)
- Check-out Time * (time picker)
- Purpose to Visit * (text area)

**Files Created**:
- `mobile/src/screens/student/GuestEntryFormScreen.tsx`

---

## 9. Ticket Detail Screen

### 9.1 Ticket Detail View
**Requirement**: Display comprehensive ticket details.

**Display Elements**:
- Title and Status (right side)
- Student Name and Room
- Request Type
- Department
- Description
- Photos/Attachments (if any)
- Ticket Raised Time (with time elapsed)
- Ticket ID

**Files Created**:
- `mobile/src/screens/student/TicketDetailScreen.tsx`

---

## Database Schema Updates

### New Tables

1. **leaves**
   - Stores leave requests
   - Auto-generates unique IDs (format: LEV-XXXXXXXX)
   - Status: pending, approved, rejected

2. **sick_leaves**
   - Stores sick leave requests
   - Auto-generates unique IDs (format: SLK-XXXXXXXX)
   - Includes medical attention and parent contact flags

3. **guest_entries**
   - Stores guest entry requests
   - Auto-generates unique IDs (format: GST-XXXXXXXX)
   - JSON field for guests array (up to 4 guests)

4. **room_changes**
   - Stores room change requests
   - Auto-generates unique IDs (format: RMC-XXXXXXXX)
   - Optional preferences for room, floor, sharing type

---

## API Endpoints Added

### Student APIs

1. **Leaves**
   - `GET /api/v1/student/leaves`
   - `POST /api/v1/student/leaves`
   - `GET /api/v1/student/leaves/{id}`

2. **Sick Leaves**
   - `GET /api/v1/student/sick-leaves`
   - `POST /api/v1/student/sick-leaves`
   - `GET /api/v1/student/sick-leaves/{id}`

3. **Guest Entries**
   - `GET /api/v1/student/guest-entries`
   - `POST /api/v1/student/guest-entries`
   - `GET /api/v1/student/guest-entries/{id}`

4. **Room Changes**
   - `GET /api/v1/student/room-changes`
   - `POST /api/v1/student/room-changes`
   - `GET /api/v1/student/room-changes/{id}`

### Updated Endpoints

1. **Profile**
   - `GET /api/v1/student/profile` - Now includes `tenant_logo_url`

---

## Type Definitions

### New TypeScript Interfaces

- `Leave` - Leave request interface
- `SickLeave` - Sick leave request interface
- `GuestEntry` - Guest entry request interface
- `GuestEntryGuest` - Individual guest information
- `RoomChange` - Room change request interface

### Updated Interfaces

- `Ticket` - Updated to remove priority, add new fields (request_type, student_room, submitted_date_time, time_elapsed, department, photos)

---

## Navigation Updates

### New Screens Added

1. LeavePreview, LeaveDetail, LeaveForm
2. SickLeavePreview, SickLeaveDetail, SickLeaveForm
3. GuestEntryPreview, GuestEntryDetail, GuestEntryForm
4. RoomChangePreview, RoomChangeDetail, RoomChangeForm
5. TicketDetail

All screens configured with:
- Consistent header styling (primary color background)
- Proper navigation options
- Stack navigation (modal/card presentation)

---

## Testing Considerations

1. **API Testing**: All new endpoints require validation testing
2. **Form Validation**: All forms include required field validation
3. **Error Handling**: Mock data fallbacks for development
4. **Navigation**: All navigation flows tested
5. **Status Display**: Status badges tested for all states
6. **Date/Time Pickers**: Tested on iOS and Android
7. **Image Upload**: Ticket photo upload functionality

---

## Migration Checklist

- [ ] Run database migrations for all new tables
- [ ] Configure tenant logo upload in admin panel
- [ ] Test API endpoints with Postman/API client
- [ ] Verify mobile app navigation flows
- [ ] Test form submissions end-to-end
- [ ] Verify status badge colors and labels
- [ ] Test date/time pickers on both platforms
- [ ] Verify unique ID generation
- [ ] Test rejection reason display
- [ ] Verify photo upload for tickets

---

## Future Enhancements

1. Email notifications for approval/rejection
2. Push notifications for status updates
3. Search/filter functionality for request lists
4. Bulk actions for requests
5. Request history/audit trail
6. Export functionality for requests
7. Advanced filtering options

---

## Appendix

### File Structure

```
Backend:
api/
├── app/
│   ├── Domain/
│   │   ├── Leaves/
│   │   ├── SickLeaves/
│   │   ├── GuestEntries/
│   │   └── RoomChanges/
│   └── Http/
│       └── Controllers/
│           └── Api/V1/Student/
├── database/
│   └── migrations/
│       └── tenant/
└── routes/
    └── api/

Mobile:
mobile/src/
├── screens/
│   └── student/
├── navigation/
├── types/
├── config/
└── utils/
```

### Status Badge Colors

- **Approved**: Green (#4CAF50)
- **Pending**: Yellow/Orange (#FF9800)
- **Rejected**: Red (#F44336)
- **Done**: Green (#4CAF50)
- **In Progress**: Blue (#2196F3)

---

**Document End**

