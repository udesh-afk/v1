# Campus Manager Manual Validation - Execute Now

**Date**: 2025-11-10  
**Environment**: Production (https://admin.mapservices.in)  
**Status**: ✅ **READY TO EXECUTE** - Data seeded, credentials available

---

## 🎯 Quick Start

**Campus Manager Credentials** (from seeding):
- **Phone**: `+919876543677` (John Stxaviers)
- **Password**: Not needed (OTP-based login)
- **Tenant**: STXAV (St. Xavier's)

**Login URL**: https://admin.mapservices.in/campus-manager/login

---

## 📋 Step-by-Step Validation (30 minutes)

### 1. Login Flow (5 minutes)

**Steps**:
1. Navigate to https://admin.mapservices.in/campus-manager/login
2. Enter phone number: `+919876543677`
3. Click "Send OTP"
4. **Look for blue notification** at top-right with OTP code (Development Mode)
5. Enter the 6-digit OTP
6. Click "Verify & Login"

**Expected Result**:
- ✅ Redirected to Campus Manager dashboard
- ✅ See user name "John Stxaviers" in header
- ✅ Navigation menu visible on left

**If it fails**:
- Check if phone number is correct
- Try another Campus Manager: `+919876543942` (Sarah Annauniv)
- Check browser console for errors (F12)

---

### 2. Dashboard (2 minutes)

**Check**:
- [ ] Dashboard loads without errors
- [ ] Widgets display (occupancy, students, outpasses, etc.)
- [ ] Navigation menu shows all resources
- [ ] User profile accessible (top-right)

**Screenshot**: Take a screenshot of the dashboard

---

### 3. Students Resource (5 minutes)

**Steps**:
1. Click "Students" in navigation menu
2. Verify table loads with student records
3. Try search functionality (search for "student")
4. Click on a student row to view details
5. Try editing a student (if allowed)

**Check**:
- [ ] Student list loads
- [ ] Search works
- [ ] Student details page loads
- [ ] Can see student information (name, hostel, room, etc.)
- [ ] Filters work (hostel, year, etc.)

**Count students**: How many students are shown? ______

---

### 4. Rooms Resource (3 minutes)

**Steps**:
1. Click "Rooms" in navigation menu
2. Verify table loads with room records
3. Click on a room to view details
4. Check bed allocation status

**Check**:
- [ ] Room list loads
- [ ] Can see room number, hostel, capacity
- [ ] Room details show beds and occupancy
- [ ] Filters work (hostel, floor, block)

---

### 5. Out-Passes Resource (5 minutes)

**Steps**:
1. Click "Out-Passes" in navigation menu
2. Verify table loads with outpass records
3. Find a "Pending" outpass
4. Try to approve it
5. Check if status updates

**Check**:
- [ ] OutPass list loads
- [ ] Can see student name, dates, status
- [ ] Can approve/decline outpasses
- [ ] Status updates correctly
- [ ] Filters work (status, date range)

**If no pending outpasses**: Note this, it's okay

---

### 6. Attendance Resource (3 minutes)

**Steps**:
1. Click "Attendance" in navigation menu
2. Verify table loads with attendance sessions
3. Click on a session to view details
4. Check attendance marks

**Check**:
- [ ] Attendance session list loads
- [ ] Can see session date, time, status
- [ ] Session details show attendance marks
- [ ] Filters work (date, hostel)

---

### 7. Notices Resource (3 minutes)

**Steps**:
1. Click "Notices" in navigation menu
2. Verify table loads with notice records
3. Try to create a new notice
4. Fill in title and content
5. Save the notice

**Check**:
- [ ] Notice list loads
- [ ] Can create new notice
- [ ] Form validation works
- [ ] Notice appears in list after saving

---

### 8. Gate Entries Resource (2 minutes)

**Steps**:
1. Click "Gate Entries" in navigation menu
2. Verify table loads with entry/exit records
3. Check recent entries

**Check**:
- [ ] Gate entry list loads
- [ ] Can see student name, type (entry/exit), timestamp
- [ ] Filters work (date, student)

---

### 9. Tickets Resource (2 minutes)

**Steps**:
1. Click "Tickets" in navigation menu
2. Verify table loads with ticket records
3. Try to create a new ticket
4. Check ticket details

**Check**:
- [ ] Ticket list loads
- [ ] Can create new ticket
- [ ] Can view ticket details
- [ ] Can update ticket status

---

## 📊 Validation Results

### Summary

| Resource | Status | Notes |
|----------|--------|-------|
| Login | ⏸️ Pending | |
| Dashboard | ⏸️ Pending | |
| Students | ⏸️ Pending | |
| Rooms | ⏸️ Pending | |
| Out-Passes | ⏸️ Pending | |
| Attendance | ⏸️ Pending | |
| Notices | ⏸️ Pending | |
| Gate Entries | ⏸️ Pending | |
| Tickets | ⏸️ Pending | |

**Overall Status**: ⏸️ Pending validation

---

## 🐛 Issues Found

### Issue 1: [Add as discovered]
**Resource**: 
**Description**: 
**Steps to Reproduce**: 
**Expected**: 
**Actual**: 
**Priority**: P0/P1/P2/P3

---

## ✅ Sign-Off

**Validated By**: _______________________  
**Date**: _______________________  
**Status**: ⏸️ Pending / ✅ Approved / ❌ Blocked

**Notes**:


---

## 🚀 Next Steps After Validation

### If All Tests Pass (✅)
1. Update `CAMPUS_MANAGER_STATUS.md` with results
2. Mark Campus Manager as production-ready
3. Proceed with stakeholder demo

### If Issues Found (❌)
1. Document all issues in `CAMPUS_MANAGER_KNOWN_ISSUES.md`
2. Prioritize P0 blockers for immediate fix
3. Create fix plan with ETAs
4. Re-validate after fixes

---

## 📞 Need Help?

**Common Issues**:

1. **OTP not showing**: 
   - Check if you're on production URL (https://admin.mapservices.in)
   - OTP notification appears at top-right corner
   - It's a blue notification labeled "Development Mode - OTP Code"

2. **Login fails**:
   - Verify phone number format: `+919876543677`
   - Try another Campus Manager phone number
   - Check browser console (F12) for errors

3. **Dashboard empty**:
   - This is okay if tenant has no data yet
   - Try navigating to Students or Rooms to see seeded data

4. **403 Forbidden errors**:
   - Check if user has Campus Manager role
   - Verify tenant is active
   - Check browser console for policy errors

---

**Last Updated**: 2025-11-10  
**Estimated Time**: 30 minutes  
**Prerequisites**: Production data seeded ✅

