# Maestro Testing Guide - Warden & RM Supervisor Enhancements

**Date:** January 2025  
**Device:** RZCY405VAPD  
**Status:** Connection Issue - Manual Testing Recommended

---

## 🔍 Issue

Maestro is experiencing connection timeout errors:
- **Error:** `DEADLINE_EXCEEDED: deadline exceeded after 119s`
- **Cause:** Maestro driver on device not responding
- **Status:** Port 7001 forwarded, but Maestro Studio service not responding

---

## ✅ Manual Testing Checklist

Since Maestro has connection issues, here's a manual testing guide:

### **Warden Role Testing** (Phone: 8888888890, OTP: 123456)

#### **1. Dashboard Enhancements**
- [ ] **Login** and verify dashboard loads
- [ ] **MAP Logo** visible before "Warden App" title
- [ ] **Kebab Menu (⋮)** visible in top right corner
- [ ] **Tap Kebab Menu** - verify options:
  - [ ] Profile
  - [ ] Announcements
  - [ ] Notifications
  - [ ] Logout
- [ ] **Time-based Greeting** displays:
  - [ ] "Good morning" (if before 12 PM)
  - [ ] "Good afternoon" (if 12 PM - 6 PM)
  - [ ] "Good evening" (if after 6 PM)
- [ ] **Greeting** shows "Warden {name}"
- [ ] **"Requests Raised Today"** section visible with:
  - [ ] Request count badge
  - [ ] Grouped requests by type
  - [ ] Request cards with student name, room, time

#### **2. Attendance Tab**
- [ ] **Tap "Attendance"** tab
- [ ] **Current day and date** displayed in header
- [ ] **Tap a room** (e.g., Room 101)
- [ ] **Mark student as "Absent"**
- [ ] **"Reason for absence"** text input appears
- [ ] **Enter reason** (e.g., "Medical appointment")
- [ ] **Mark another student as "Present"**
- [ ] **"Submit Attendance"** button enabled
- [ ] **Tap "Submit Attendance"** - verify success message

#### **3. Checklist Tab**
- [ ] **Tap "Checklist"** tab
- [ ] **Tasks displayed** with checkboxes
- [ ] **Check a task** that requires photo
- [ ] **"Add Photo"** button appears
- [ ] **Add notes** for a task requiring notes
- [ ] **"Submit Checklist"** button disabled until all requirements met
- [ ] **Complete all tasks** and verify submit button enabled
- [ ] **Tap "Submit Checklist"** - verify success

#### **4. Requests Tab**
- [ ] **Tap "Requests"** tab
- [ ] **Filter buttons** visible: All, Housekeeping, Repair & Maintenance, Leave, Out Pass, Guest Entry
- [ ] **Request counts** displayed on filter buttons
- [ ] **Tap a request card**
- [ ] **Request detail screen** opens showing:
  - [ ] Issue
  - [ ] Status
  - [ ] Description
  - [ ] Student details (name & room)
  - [ ] Back button works

#### **5. Students Tab**
- [ ] **Tap "Students"** tab
- [ ] **Student list** displayed
- [ ] **Tap "View"** button on a student card
- [ ] **Student detail screen** opens with dropdown sections:
  - [ ] Personal Information
  - [ ] Academic Details
  - [ ] Parent/Guardian Information
  - [ ] Local Guardian Details
  - [ ] Medical and Health Information
  - [ ] Emergency Contact Details
- [ ] **Tap each section** - verify it expands/collapses

---

### **RM Supervisor Role Testing** (Phone: 8888888893, OTP: 123456)

#### **1. Dashboard Enhancements**
- [ ] **Login** and verify dashboard loads
- [ ] **MAP Logo** visible before "RM Supervisor App" title
- [ ] **Kebab Menu (⋮)** visible in top right corner
- [ ] **Tap Kebab Menu** - verify options:
  - [ ] Profile
  - [ ] Announcements
  - [ ] Notifications
  - [ ] Logout
- [ ] **Time-based Greeting** displays correctly
- [ ] **Greeting** shows "RM Supervisor {name}"
- [ ] **"Today's Raised Tickets"** section visible with:
  - [ ] Total count badge
  - [ ] Open count
  - [ ] In Progress count
  - [ ] Completed count
- [ ] **"Recent Requests"** section visible with preview cards:
  - [ ] Issue/title
  - [ ] Student name and room number
  - [ ] Status badge (OPEN/IN PROGRESS/COMPLETED)
  - [ ] Time
  - [ ] "View" button
- [ ] **Tap "View"** button - navigates to Requests tab

#### **2. Requests Tab**
- [ ] **Tap "Requests"** tab
- [ ] **Header** shows "Requests" and "Manage all repair & maintenance requests"
- [ ] **Request cards** displayed with:
  - [ ] Issue/title
  - [ ] Student name and room number
  - [ ] Time
  - [ ] Status badge
  - [ ] "View Details" button
- [ ] **Tap "View Details"** on a request
- [ ] **Request detail screen** opens showing:
  - [ ] Issue
  - [ ] Status
  - [ ] Description
  - [ ] Images (if available)
  - [ ] Student details (name & room)
  - [ ] "Update Status" button
- [ ] **Tap "Update Status"** button
- [ ] **Status update modal** opens showing:
  - [ ] Current Status badge
  - [ ] Next Status badge
  - [ ] "Confirm Status Update" button
  - [ ] "Cancel" button
- [ ] **Tap "Cancel"** - modal closes
- [ ] **Tap "Update Status"** again
- [ ] **Tap "Confirm Status Update"** - status progresses:
  - [ ] Open → In Progress
  - [ ] In Progress → Resolved
- [ ] **Verify status** updates correctly
- [ ] **Tap "Close"** button (back arrow) - returns to Requests tab

#### **3. Checklist Tab**
- [ ] **Tap "Checklist"** tab
- [ ] **Daily maintenance checklist** displayed
- [ ] **Tasks** have checkboxes
- [ ] **Check tasks** as done
- [ ] **Add photos** for tasks requiring photos
- [ ] **Add notes** for tasks requiring notes
- [ ] **"Submit Checklist"** button enabled when all requirements met
- [ ] **Submit checklist** - verify success

---

## 🔧 Maestro Connection Troubleshooting

If you want to fix Maestro connection:

1. **Install Maestro Studio on device:**
   ```bash
   # Maestro should auto-install, but if not:
   adb install -r ~/.maestro/android/maestro.apk
   ```

2. **Verify port forwarding:**
   ```bash
   adb forward tcp:7001 tcp:7001
   adb forward --list  # Should show tcp:7001 tcp:7001
   ```

3. **Restart Maestro service:**
   ```bash
   adb shell am broadcast -a maestro.START
   ```

4. **Check device logs:**
   ```bash
   adb logcat | grep maestro
   ```

---

## 📝 Test Results Template

After manual testing, record results:

- **Warden Role:** ✅ / ❌ / ⚠️
- **RM Supervisor Role:** ✅ / ❌ / ⚠️
- **Issues Found:** [List any bugs or issues]
- **Notes:** [Any observations]

---

## 🎯 Quick Test (5 minutes)

**Minimum validation:**
1. Login as Warden → Verify dashboard enhancements
2. Login as RM Supervisor → Verify dashboard enhancements
3. Test one feature from each role (e.g., Requests tab)

---
