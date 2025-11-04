# Warden App - Manual Testing Guide

**Device Connected:** ✅ RZCY405VAPD  
**App Installed:** ✅ com.mapmars.hmsstaff  
**Date:** January 2025

---

## 📱 Manual Testing Steps

### **Phase 1: Dashboard Enhancements**

1. **Open the app** on your device
2. **Login** as Warden:
   - Phone: `8888888890`
   - OTP: `123456`
3. **Verify Dashboard:**
   - ✅ MAP logo displays before "Warden App" title
   - ✅ Kebab menu (⋮) visible in header (no logout button)
   - ✅ Tap kebab menu → Should show: Profile, Announcements, Notifications, Logout
   - ✅ Time-based greeting displays (Good Morning/Afternoon/Evening)
   - ✅ "Hi Warden {name}" displays with greeting
   - ✅ "Requests Raised Today" section shows with count badge
   - ✅ Requests displayed in two-column layout grouped by department
   - ✅ All 9 request types visible: Gate pass, Housekeeping, Repair, Laundry, Sports, Sick leave, Leaves, Guest entry, Room change
   - ✅ Quick Stats section removed

**Expected Results:**
- Logo visible before title
- Kebab menu works
- Greeting changes based on time
- Requests organized in two columns
- No Quick Stats section

---

### **Phase 2: Attendance Screen Enhancements**

1. **Navigate to Attendance tab**
2. **Verify Header:**
   - ✅ "Attendance" header displays
   - ✅ Current day and date displayed (e.g., "Monday, January 15, 2025")
3. **Test Attendance Marking:**
   - Tap on a room (e.g., "Room 101")
   - Select "Absent (A)" for a student
   - ✅ Text input field appears with "Reason for absence" label
   - Enter reason: "Medical appointment"
   - Select "Leave (L)" for another student
   - ✅ Text input field appears with "Leave details" label
   - Enter leave details
   - ✅ Submit button should be disabled until all students marked
   - ✅ Submit button should be disabled if Absent/Leave students missing notes
   - Mark all students and provide notes
   - ✅ Submit button becomes enabled
   - Tap "Submit Attendance"
   - ✅ Success message appears

**Expected Results:**
- Date header shows correctly
- Text fields appear for Absent/Leave
- Submit validation works
- Success message on submission

---

### **Phase 3: Checklist Screen Enhancements**

1. **Navigate to Checklist tab**
2. **Verify Checklist Items:**
   - ✅ Each task has a checkbox
   - ✅ Check a task → Checkbox shows checked state
3. **Test Photo Upload:**
   - Find a task that requires photo (`require_photo=true`)
   - ✅ "Add Photo" button visible
   - Tap "Add Photo"
   - ✅ Camera/Gallery options appear
   - Select a photo
   - ✅ Photo displays in task card
   - ✅ Remove photo option works
4. **Test Notes:**
   - Find a task that requires notes (`require_comment=true`)
   - ✅ Notes field marked as required (*)
   - Enter notes: "Task completed successfully"
   - ✅ Notes field accepts text input
5. **Test Submit:**
   - Check all tasks
   - Upload required photos
   - Add required notes
   - ✅ "Submit Checklist" button visible at bottom
   - ✅ Submit button enabled when all requirements met
   - Tap "Submit Checklist"
   - ✅ Success message appears

**Expected Results:**
- Checkboxes work
- Photo upload works
- Notes field works
- Submit validation works
- Success message on submission

---

### **Phase 4: Requests Screen Enhancements**

1. **Navigate to Requests tab**
2. **Verify Filters:**
   - ✅ Filters display: All, Housekeeping, Repair & Maintenance, Leave, Out Pass, Guest Entry
   - ✅ Filter counts display correctly
   - Tap different filters
   - ✅ Filter selection works correctly
3. **Test Request Detail:**
   - Tap on a Housekeeping/Repair request
   - ✅ Detail screen opens
   - ✅ Shows: Request type, Student name & room, Submitted date/time, Time elapsed, Description, Attachment (if available)
   - ✅ Back button works
   - Go back, tap on a Leave/Out Pass request
   - ✅ Detail screen opens
   - ✅ Shows: Request type, Student name & room, Approved by (Rector name), From date-to date (Leave) or From time-to time (Out Pass), Status, Reason

**Expected Results:**
- Filters work correctly
- Request detail screens show correct information
- Navigation works

---

### **Phase 5: Students Screen Enhancements**

1. **Navigate to Students tab**
2. **Verify Student List:**
   - ✅ Student cards display with "View" button
   - Tap "View" button
   - ✅ Detail screen opens (not Alert dialog)
3. **Test Dropdown Sections:**
   - ✅ 6 sections visible: Personal Information, Academic Details, Parent/Guardian Information, Local Guardian Details, Medical & Health Information, Emergency Contact Details
   - Tap "Personal Information"
   - ✅ Section expands showing: Full Name, Gender, DOB, Blood Group, Nationality, Mobile, Email, Addresses
   - Tap "Academic Details"
   - ✅ Section expands showing: Roll Number, Course, Department, Year of Study, Admission Year, College ID, Mode of Admission
   - Tap "Parent/Guardian Information"
   - ✅ Section expands showing: Father's Name, Mother's Name, Guardian Details, Relationship, Contact Numbers, Email, Occupation & Address
   - Tap "Local Guardian Details"
   - ✅ Section expands showing: Name, Relationship, Address, Contact Numbers
   - Tap "Medical and Health Information"
   - ✅ Section expands showing: Medical Conditions, Disabilities, Allergies, Medications, Insurance Details
   - Tap "Emergency Contact Details"
   - ✅ Section expands showing: Name, Relationship, Address, Contact Numbers
   - ✅ All fields display correct data or "N/A" if empty
   - ✅ Sections expand/collapse correctly

**Expected Results:**
- View button navigates to detail screen
- All 6 sections work
- Fields display correctly
- Expand/collapse works

---

## ✅ Testing Checklist

### Dashboard
- [ ] MAP logo displays
- [ ] Kebab menu works
- [ ] Greeting displays correctly
- [ ] Requests in two-column layout
- [ ] Quick Stats removed

### Attendance
- [ ] Date header displays
- [ ] Text field for Absent
- [ ] Text field for Leave
- [ ] Submit validation works

### Checklist
- [ ] Checkboxes work
- [ ] Photo upload works
- [ ] Notes field works
- [ ] Submit validation works

### Requests
- [ ] Filters work
- [ ] Request detail screen works
- [ ] Type-specific views work

### Students
- [ ] View button navigates
- [ ] All 6 sections work
- [ ] Fields display correctly

---

## 📝 Notes

- Test on physical device for best results
- Verify all features work as expected
- Report any issues found
- All lint checks pass
- Code is ready for UAT validation

---

## 🚀 Next Steps

1. Complete manual testing
2. Run Maestro tests when device is ready
3. Validate against UAT checklist
4. Sign off on implementation

