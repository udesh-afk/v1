# 🧪 Testing Session - Warden App Enhancements

**Date:** January 2025  
**Device:** RZCY405VAPD  
**App:** com.mapmars.hmsstaff

---

## 🚀 Quick Start

1. **Open the app** on your phone
2. **Login:**
   - Phone: `8888888890`
   - OTP: `123456`
3. **Follow the checklist below** and check off items as you test

---

## ✅ Phase 1: Dashboard Enhancements

### Header & Logo
- [ ] MAP logo displays before "Warden App" title
- [ ] Kebab menu (⋮) visible in header (no logout button)
- [ ] Tap kebab menu → Shows: Profile, Announcements, Notifications, Logout
- [ ] Menu closes when tapping outside or "Back"

### Greeting
- [ ] Time-based greeting displays (Good Morning/Afternoon/Evening)
- [ ] Greeting changes based on current time
- [ ] "Hi Warden {name}" displays below greeting

### Requests Section
- [ ] "Requests Raised Today" section visible
- [ ] Count badge displays (e.g., "12 requests")
- [ ] Requests displayed in **two-column layout**
- [ ] Requests grouped by type:
  - [ ] Gate Pass
  - [ ] Housekeeping
  - [ ] Repair & Maintenance
  - [ ] Laundry
  - [ ] Sports
  - [ ] Sick Leave Token
  - [ ] Leaves
  - [ ] Guest Entry
  - [ ] Room Change
- [ ] Quick Stats section **removed** (not visible)

**Issues Found:**
```
[Write any issues here]
```

---

## ✅ Phase 2: Attendance Screen Enhancements

### Header
- [ ] "Attendance" header displays
- [ ] Current day and date displayed (e.g., "Monday, January 15, 2025")

### Attendance Marking
- [ ] Tap on a room (e.g., "Room 101")
- [ ] Student list displays
- [ ] Can mark students as Present (P), Absent (A), or Leave (L)

### Notes for Absent/Leave
- [ ] Mark a student as "Absent (A)"
- [ ] Text input field appears with "Reason for absence" label
- [ ] Can enter reason text
- [ ] Mark a student as "Leave (L)"
- [ ] Text input field appears with "Leave details" label
- [ ] Can enter leave details

### Submit Validation
- [ ] Submit button **disabled** if not all students marked
- [ ] Submit button **disabled** if Absent/Leave students missing notes
- [ ] Mark all students and provide notes
- [ ] Submit button becomes **enabled**
- [ ] Tap "Submit Attendance"
- [ ] Success message appears

**Issues Found:**
```
[Write any issues here]
```

---

## ✅ Phase 3: Checklist Screen Enhancements

### Checkboxes
- [ ] Each task has a checkbox
- [ ] Can check/uncheck tasks
- [ ] Checkbox shows checked state visually

### Photo Upload
- [ ] Tasks with `require_photo=true` show "Add Photo" button
- [ ] Tap "Add Photo" → Camera/Gallery options appear
- [ ] Select a photo → Photo displays in task card
- [ ] Can see uploaded photo preview
- [ ] "Remove" button works to delete photo

### Notes Field
- [ ] Tasks with `require_comment=true` show notes field
- [ ] Notes field marked as required (*)
- [ ] Can enter text in notes field
- [ ] Notes field accepts input

### Submit Validation
- [ ] "Submit Checklist" button visible at bottom
- [ ] Submit button **disabled** if:
  - [ ] Not all tasks checked
  - [ ] Required photos missing
  - [ ] Required notes missing
- [ ] Check all tasks, upload required photos, add required notes
- [ ] Submit button becomes **enabled**
- [ ] Tap "Submit Checklist"
- [ ] Success message appears

**Issues Found:**
```
[Write any issues here]
```

---

## ✅ Phase 4: Requests Screen Enhancements

### Filters
- [ ] Filters display: All, Housekeeping, Repair & Maintenance, Leave, Out Pass, Guest Entry
- [ ] Filter counts display correctly
- [ ] Can tap different filters
- [ ] Filter selection works correctly
- [ ] List updates based on selected filter

### Request Detail - Housekeeping/Repair
- [ ] Tap on a Housekeeping or Repair request
- [ ] Detail screen opens (not Alert dialog)
- [ ] Shows: Request type
- [ ] Shows: Student name & room
- [ ] Shows: Submitted date/time
- [ ] Shows: Time elapsed
- [ ] Shows: Description
- [ ] Shows: Attachment (if available)
- [ ] Back button works

### Request Detail - Leave/Out Pass
- [ ] Tap on a Leave or Out Pass request
- [ ] Detail screen opens
- [ ] Shows: Request type
- [ ] Shows: Student name & room
- [ ] Shows: Approved by (Rector name)
- [ ] Shows: From date-to date (Leave) or From time-to time (Out Pass)
- [ ] Shows: Status
- [ ] Shows: Reason
- [ ] Back button works

**Issues Found:**
```
[Write any issues here]
```

---

## ✅ Phase 5: Students Screen Enhancements

### Student List
- [ ] Student cards display with "View" button
- [ ] Tap "View" button
- [ ] Detail screen opens (not Alert dialog)

### Dropdown Sections
- [ ] 6 sections visible:
  - [ ] Personal Information
  - [ ] Academic Details
  - [ ] Parent/Guardian Information
  - [ ] Local Guardian Details
  - [ ] Medical & Health Information
  - [ ] Emergency Contact Details

### Personal Information
- [ ] Tap "Personal Information" → Section expands
- [ ] Shows: Full Name, Gender, DOB, Blood Group, Nationality, Mobile, Email, Addresses
- [ ] All fields display correctly or "N/A" if empty

### Academic Details
- [ ] Tap "Academic Details" → Section expands
- [ ] Shows: Roll Number, Course, Department, Year of Study, Admission Year, College ID, Mode of Admission
- [ ] All fields display correctly or "N/A" if empty

### Parent/Guardian Information
- [ ] Tap "Parent/Guardian Information" → Section expands
- [ ] Shows: Father's Name, Mother's Name, Guardian Details, Relationship, Contact Numbers, Email, Occupation & Address
- [ ] All fields display correctly or "N/A" if empty

### Local Guardian Details
- [ ] Tap "Local Guardian Details" → Section expands
- [ ] Shows: Name, Relationship, Address, Contact Numbers
- [ ] All fields display correctly or "N/A" if empty

### Medical and Health Information
- [ ] Tap "Medical and Health Information" → Section expands
- [ ] Shows: Medical Conditions, Disabilities, Allergies, Medications, Insurance Details
- [ ] All fields display correctly or "N/A" if empty

### Emergency Contact Details
- [ ] Tap "Emergency Contact Details" → Section expands
- [ ] Shows: Name, Relationship, Address, Contact Numbers
- [ ] All fields display correctly or "N/A" if empty

### Section Behavior
- [ ] Sections expand/collapse correctly
- [ ] Only one section expanded at a time (or all can be expanded)
- [ ] Smooth animations when expanding/collapsing

**Issues Found:**
```
[Write any issues here]
```

---

## 📊 Test Summary

**Total Tests:** 60+  
**Passed:** ___  
**Failed:** ___  
**Skipped:** ___

### Critical Issues:
```
[List critical issues here]
```

### Minor Issues:
```
[List minor issues here]
```

### Suggestions:
```
[List suggestions for improvement]
```

---

## ✅ Sign Off

**Tester Name:** ________________  
**Date:** ________________  
**Status:** [ ] Pass [ ] Fail [ ] Needs Review  
**Notes:** 

---

## 🚀 Next Steps

- [ ] Fix critical issues
- [ ] Address minor issues
- [ ] Re-test after fixes
- [ ] Update UAT documentation
- [ ] Prepare for production deployment

