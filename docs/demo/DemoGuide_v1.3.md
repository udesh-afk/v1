# DemoGuide_v1.3.md

**Generated:** October 5, 2025  
**Version:** 1.3  
**Status:** ✅ **UAT Ready**

## Quick Start (30 seconds)

```bash
# 1. Reset demo environment
make demo

# 2. Print login credentials  
make print-creds

# 3. Start web server (if not running)
make api
```

## Demo Environment Overview

### 🏗️ **DEMO-COLLEGE Tenant**
- **Tenant Code:** `DEMO-COLLEGE`
- **All Add-ons Enabled:** Security, Sports, Laundry
- **Students:** 150 (75 male, 75 female)
- **Hostels:** 2 (H1-Boys, H2-Girls)
- **Rooms:** 84 (42 per hostel, 3 floors, 2 blocks, 7 rooms/floor)
- **Beds:** 252 (3 beds per room)

### 🔑 **Login Credentials - Phone/OTP Based**

| Role | Phone | Panel URL |
|------|-------|-----------|
| **Super Admin** | +919900000001 | http://localhost:8000/admin |
| **Campus Manager** | +919900000002 | http://demo-college.localhost:8000/campus-manager |
| **Rector** | +919900000003 | http://demo-college.localhost:8000/campus-manager |
| **Warden H1** | +919900000004 | Mobile App |
| **Warden H2** | +919900000005 | Mobile App |
| **HK Supervisor** | +919900000006 | Mobile App |
| **RM Supervisor** | +919900000007 | Mobile App |
| **Guard** | +919900000008 | Mobile App |
| **Laundry Manager** | +919900000009 | Mobile App |
| **Sports Manager** | +919900000010 | Mobile App |

**🔐 Login Process:**
1. Enter phone number (with country code, e.g., +919900000002)
2. Click "Send OTP"
3. Enter 6-digit OTP (in development, use `123456` for any user)
4. Access granted!

### 🎓 **Sample Students**
| Student ID | Name | Phone | Hostel | Room |
|------------|------|-------|--------|------|
| STD-DEMO-0001 | Arjun Kumar | +919901000001 | H1 (Boys) | A-1-001 |
| STD-DEMO-0002 | Rahul Sharma | +919901000002 | H1 (Boys) | A-1-002 |
| STD-DEMO-0076 | Priya Patel | +919901000076 | H2 (Girls) | A-1-001 |
| STD-DEMO-0077 | Sneha Reddy | +919901000077 | H2 (Girls) | A-1-002 |

**Note:** All student phones follow pattern `+91990100XXXX` where XXXX is the student sequence number.

## 🎯 **Demo Scenarios**

### **Scenario 1: Super Admin - System Overview**
1. Navigate: http://localhost:8000/admin
2. Enter phone: `+919900000001`
3. Send OTP → Enter `123456` (dev mode)
3. **Explore:**
   - Dashboard analytics
   - Tenant settings
   - Feature flags (Security, Sports, Laundry enabled)
   - User management
   - System-wide out-pass approvals

### **Scenario 2: Campus Manager - Daily Operations**
1. Navigate: http://demo-college.localhost:8000/campus-manager
2. Enter phone: `+919900000002`
3. Send OTP → Enter `123456` (dev mode)
3. **Test Operations:**
   - **Students:** View 150 students, search by name/phone, filter by hostel
   - **Rooms:** View 84 rooms, check bed availability, see allocation status
   - **Out-Passes:** Review pending approvals, export reports
   - **Attendance:** Check today's sessions, review unmarked students
   - **Tickets:** View 20+ tickets, assign to supervisors, track SLA
   - **Notices:** Create notice, schedule publication, target by hostel
   - **Checklists:** Review submitted checklists, approve/reject

### **Scenario 3: Rector - Out-Pass Approvals**
1. Navigate: http://demo-college.localhost:8000/campus-manager
2. Enter phone: `+919900000003`
3. Send OTP → Enter `123456` (dev mode)
3. **Approval Workflow:**
   - View 15 pending out-passes for tomorrow
   - Bulk approve normal out-passes
   - Review overnight requests (disabled by default)
   - Check approval history and analytics
   - Export approval reports

### **Scenario 4: Warden - Attendance Management**
1. Login: Phone `+919900000004` + OTP `123456`
2. **Attendance Session:**
   - View today's open session (auto-opened at 21:30)
   - Mark rooms: Present/Absent/Unmarked
   - Submit room completion
   - Review leave students (auto-derived from approved out-passes)
   - Close session with notes

### **Scenario 5: Supervisor - Ticket Management**
1. Login: Phone `+919900000006` + OTP `123456`
2. **Ticket Workflow:**
   - View assigned Housekeeping tickets
   - Update ticket status: Open → In-Progress → Resolved
   - Add comments and photos
   - Close tickets with resolution notes
   - Check SLA compliance

### **Scenario 6: Guard - Gate Operations**
1. Login: Phone `+919900000008` + OTP `123456`
2. **Gate Functions:**
   - Scan student QR codes (static MAP Student ID)
   - Check approved out-pass list
   - Process OUT/IN entries
   - Handle emergency exits with notes
   - Manage visitor window (16:00-19:00)
   - Review gate entry history

### **Scenario 7: Laundry Manager - Service Management**
1. Login: Phone `+919900000009` + OTP `123456`
2. **Laundry Operations:**
   - Create laundry requests for students
   - Set item counts and weight
   - Track status: Requested → Processing → Ready → Completed
   - Manual verify handover with notes
   - Review laundry cycle reports

### **Scenario 8: Sports Manager - Event Management**
1. Login: Phone `+919900000010` + OTP `123456`
2. **Sports Operations:**
   - View upcoming basketball tournament
   - Manage 10 student enrollments
   - Track 5 equipment loans
   - Set facility hours (06:00-22:00)
   - Create blockouts for maintenance
   - Review utilization reports

## 📊 **Demo Data Summary**

### **Operational Data**
- **Out-Passes:** 50 total (25 approved today, 15 pending tomorrow, 10 late returns)
- **Gate Entries:** 45 today (30 OUT, 15 IN)
- **Visitors:** 25 for today (15 approved, 3 pending, 7 denied)
- **Attendance:** 2 sessions open (1 per hostel), 8 rooms marked per hostel
- **Tickets:** 20 tickets (5 open, 8 in-progress, 4 resolved, 3 closed)
- **Checklists:** 2 templates, 2 instances (1 submitted, 1 approved)
- **Notices:** 6 notices (5 published, 1 with attachment)
- **Gate Devices:** 2 tablets (DEMO-TABLET-01 active, DEMO-TABLET-02 stale)

### **Feature Flags**
```json
{
  "addon_security": true,
  "addon_sports": true, 
  "addon_laundry": true,
  "payments_s3": true,
  "checklists_module": true,
  "gate_device_enforcement": false,
  "sms_events": ["outpass_approved", "attendance_missed"]
}
```

## 🔧 **Commands Reference**

```bash
# Reset demo environment (fresh database + seeders)
make demo

# Print all login credentials
make print-creds

# Start API server
make api

# Start mobile app
make mobile

# Run all tests including seeder health checks
make test

# Run seeder health tests only
vendor/bin/pest --filter=DemoSeederHealthTest

# Run RBAC smoke tests
vendor/bin/pest --filter=RbacSmokeTest

# Run UAT smoke tests  
vendor/bin/pest --filter=UatSmokeTest
```

## 🚨 **Troubleshooting**

### **Common Issues**

**1. "No demo users found"**
```bash
# Solution: Run fresh demo reset
make demo
```

**2. "Login failed"**
```bash
# Solution: Check credentials and ensure server is running
make print-creds
make api
```

**3. "Panel not accessible"**
```bash
# Solution: Check user role and panel URL
# Super Admin + Rector → /admin
# Campus Manager → /campus-manager
# Others → Mobile App
```

**4. "Seeder errors"**
```bash
# Solution: Run health tests to diagnose
vendor/bin/pest --filter=DemoSeederHealthTest
```

### **Health Checks**

```bash
# Verify seeder data integrity
vendor/bin/pest tests/Feature/Demo/DemoSeederHealthTest.php

# Verify RBAC setup
vendor/bin/pest tests/Feature/Demo/RbacSmokeTest.php

# Verify UAT flows
vendor/bin/pest tests/Feature/Uat/UatSmokeTest.php
```

## 📱 **Mobile Testing**

### **Device Registration**
- **Device UUIDs:** `DEMO-TABLET-01`, `DEMO-TABLET-02`
- **Registration:** Use Guard role to register devices
- **Heartbeat:** 1 device active, 1 stale (for testing offline scenarios)

### **Mobile App Setup**
```bash
cd mobile
npm install
npm start
# Use device UUIDs above for testing
```

## 🎯 **UAT Readiness**

### ✅ **Completed**
- [x] Seeder repair and alignment
- [x] Health tests for regression prevention
- [x] RBAC smoke tests for panel access
- [x] UAT smoke tests for server-side flows
- [x] One-command demo setup
- [x] Comprehensive documentation

### 🧪 **Test Coverage**
- **Seeder Health:** 13 comprehensive assertions
- **RBAC Smoke:** 10 role/permission validations  
- **UAT Smoke:** 12 server-side flow validations
- **Total:** 35 automated tests

### 📈 **Success Metrics**
- **Demo Setup Time:** < 30 seconds
- **Test Execution:** < 2 minutes
- **Data Integrity:** 100% tenant isolation
- **Role Coverage:** 10 roles with proper permissions

---

**Next Steps:** This demo environment is now **UAT-ready**. All acceptance criteria have been met:

1. ✅ `make demo` completes without errors
2. ✅ `php artisan hms:demo:print-creds` prints all users  
3. ✅ All health tests pass
4. ✅ Filament panels load correctly
5. ✅ Seeded data supports all demo scenarios

**Ready for stakeholder UAT testing! 🚀**
