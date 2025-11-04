# 🧪 Quick Testing Guide - Warden App Enhancements

**Device:** RZCY405VAPD  
**App:** com.mapmars.hmsstaff  
**Date:** January 2025

---

## 🚀 Quick Start

1. **Open the app** on your phone
2. **Login:**
   - Phone: `8888888890`
   - OTP: `123456`
3. **Test each phase** below

---

## ✅ Phase 1: Dashboard (2 minutes)

### Test Items:
1. **Logo & Header**
   - [ ] MAP logo visible before "Warden App" title
   - [ ] Kebab menu (⋮) visible in header (top right)
   - [ ] No logout button visible

2. **Kebab Menu**
   - [ ] Tap ⋮ menu
   - [ ] See: Profile, Announcements, Notifications, Logout
   - [ ] Tap "Back" or outside to close

3. **Greeting**
   - [ ] Time-based greeting shows (Good Morning/Afternoon/Evening)
   - [ ] "Hi Warden {name}" displays below greeting

4. **Requests Section**
   - [ ] "Requests Raised Today" section visible
   - [ ] Count badge shows (e.g., "12 requests")
   - [ ] Requests in **two-column layout**
   - [ ] See these request types:
     - Gate Pass
     - Housekeeping
     - Repair & Maintenance
     - Laundry
     - Sports
     - Sick Leave Token
     - Leaves
     - Guest Entry
     - Room Change

5. **Quick Stats**
   - [ ] Quick Stats section **NOT visible** (removed)

**✅ Pass if:** Logo, kebab menu, greeting, and two-column requests all work

---

## ✅ Phase 2: Attendance (3 minutes)

1. **Tap "Attendance" tab**

2. **Check Header**
   - [ ] "Attendance" title visible
   - [ ] Current day and date shown (e.g., "Monday, January 15, 2025")

3. **Test Attendance Marking**
   - [ ] Tap on a room (e.g., "Room 101")
   - [ ] Student list displays
   - [ ] Mark a student as **"Absent (A)"**
   - [ ] **Text input field appears** with "Reason for absence" label
   - [ ] Enter reason: "Medical appointment"
   - [ ] Mark another student as **"Leave (L)"**
   - [ ] **Text input field appears** with "Leave details" label
   - [ ] Enter leave details

4. **Test Submit Validation**
   - [ ] Submit button **disabled** if not all students marked
   - [ ] Submit button **disabled** if Absent/Leave students missing notes
   - [ ] Mark all students and provide notes
   - [ ] Submit button becomes **enabled**
   - [ ] Tap "Submit Attendance"
   - [ ] Success message appears

**✅ Pass if:** Date header, notes fields, and validation all work

---

## ✅ Phase 3: Checklist (3 minutes)

1. **Tap "Checklist" tab**

2. **Test Checkboxes**
   - [ ] Each task has a checkbox
   - [ ] Tap checkbox → Checked state visible
   - [ ] Can uncheck

3. **Test Photo Upload** (if required)
   - [ ] Find task with `require_photo=true`
   - [ ] "Add Photo" button visible
   - [ ] Tap "Add Photo"
   - [ ] Camera/Gallery options appear
   - [ ] Select a photo
   - [ ] Photo displays in task card
   - [ ] "Remove" button works

4. **Test Notes** (if required)
   - [ ] Find task with `require_comment=true`
   - [ ] Notes field marked as required (*)
   - [ ] Enter notes: "Task completed successfully"
   - [ ] Notes field accepts input

5. **Test Submit**
   - [ ] "Submit Checklist" button at bottom
   - [ ] Submit button **disabled** if:
     - Not all tasks checked
     - Required photos missing
     - Required notes missing
   - [ ] Check all, upload photos, add notes
   - [ ] Submit button becomes **enabled**
   - [ ] Tap "Submit Checklist"
   - [ ] Success message appears

**✅ Pass if:** Checkboxes, photo upload, notes, and validation all work

---

## ✅ Phase 4: Requests (2 minutes)

1. **Tap "Requests" tab**

2. **Test Filters**
   - [ ] Filters visible: All, Housekeeping, Repair & Maintenance, Leave, Out Pass, Guest Entry
   - [ ] Filter counts display
   - [ ] Tap different filters
   - [ ] List updates correctly

3. **Test Request Detail - Housekeeping/Repair**
   - [ ] Tap on a Housekeeping or Repair request
   - [ ] Detail screen opens (not Alert)
   - [ ] Shows: Request type, Student name & room, Submitted date/time, Time elapsed, Description, Attachment (if available)
   - [ ] Back button works

4. **Test Request Detail - Leave/Out Pass**
   - [ ] Tap on a Leave or Out Pass request
   - [ ] Detail screen opens
   - [ ] Shows: Request type, Student name & room, Approved by (Rector name), From date-to date (Leave) or From time-to time (Out Pass), Status, Reason
   - [ ] Back button works

**✅ Pass if:** Filters work and detail screens show correct info

---

## ✅ Phase 5: Students (2 minutes)

1. **Tap "Students" tab**

2. **Test Student List**
   - [ ] Student cards display
   - [ ] "View" button visible on each card
   - [ ] Tap "View" button
   - [ ] Detail screen opens (not Alert dialog)

3. **Test Dropdown Sections**
   - [ ] 6 sections visible:
     - Personal Information
     - Academic Details
     - Parent/Guardian Information
     - Local Guardian Details
     - Medical & Health Information
     - Emergency Contact Details

4. **Test Each Section**
   - [ ] Tap "Personal Information" → Expands, shows: Full Name, Gender, DOB, Blood Group, Nationality, Mobile, Email, Addresses
   - [ ] Tap "Academic Details" → Expands, shows: Roll Number, Course, Department, Year of Study, Admission Year, College ID, Mode of Admission
   - [ ] Tap "Parent/Guardian Information" → Expands, shows: Father's Name, Mother's Name, Guardian Details, Relationship, Contact Numbers, Email, Occupation & Address
   - [ ] Tap "Local Guardian Details" → Expands, shows: Name, Relationship, Address, Contact Numbers
   - [ ] Tap "Medical and Health Information" → Expands, shows: Medical Conditions, Disabilities, Allergies, Medications, Insurance Details
   - [ ] Tap "Emergency Contact Details" → Expands, shows: Name, Relationship, Address, Contact Numbers
   - [ ] All fields display correctly or "N/A" if empty
   - [ ] Sections expand/collapse smoothly

**✅ Pass if:** View button navigates and all 6 sections work

---

## 📊 Test Summary

**Total Time:** ~12 minutes  
**Total Tests:** 5 phases

### Results:
- [ ] Phase 1: Dashboard - ✅ Pass / ❌ Fail
- [ ] Phase 2: Attendance - ✅ Pass / ❌ Fail
- [ ] Phase 3: Checklist - ✅ Pass / ❌ Fail
- [ ] Phase 4: Requests - ✅ Pass / ❌ Fail
- [ ] Phase 5: Students - ✅ Pass / ❌ Fail

### Issues Found:
```
[Write any issues here]
```

---

## 🎯 All Pass? ✅ Ready for UAT!

