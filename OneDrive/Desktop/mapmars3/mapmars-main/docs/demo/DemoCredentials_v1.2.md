# DemoCredentials_v1.2.md

**Generated:** October 1, 2025  
**Tenant:** DEMO-COLLEGE

## Staff Login Credentials

All staff accounts use password: `demo123`

| Role | Email | Phone | Panel | Notes |
|------|-------|-------|-------|-------|
| Super Admin | super@demo.map.ac.in | +919900000001 | Web (Admin) | Full system access |
| Campus Manager | campus@demo.map.ac.in | +919900000002 | Web (Campus Manager) | Campus-wide operations |
| Rector | rector@demo.map.ac.in | +919900000003 | Web + Mobile | Approve outpasses |
| Warden H1 | warden.h1@demo.map.ac.in | +919900000004 | Mobile | Hostel 1 (Boys) |
| Warden H2 | warden.h2@demo.map.ac.in | +919900000005 | Mobile | Hostel 2 (Girls) |
| HK Supervisor | hk@demo.map.ac.in | +919900000006 | Mobile | Housekeeping tasks |
| RM Supervisor | rm@demo.map.ac.in | +919900000007 | Mobile | Repairs & Maintenance |
| Guard | guard@demo.map.ac.in | +919900000008 | Mobile (Guard App) | Gate operations |
| Laundry Manager | laundry@demo.map.ac.in | +919900000009 | Mobile | Laundry cycles |
| Sports Manager | sports@demo.map.ac.in | +919900000010 | Mobile | Sports events/equipment |

## Student Login Credentials

Total Students: 150 (75 per hostel)

Sample student accounts (password: `demo123`):

| Student ID | Name | Phone | Hostel | Room |
|------------|------|-------|--------|------|
| STD-DEMO-0001 | Arjun Kumar | +919901000001 | H1 | A-1-001 |
| STD-DEMO-0002 | Rahul Sharma | +919901000002 | H1 | A-1-001 |
| STD-DEMO-0076 | Priya Patel | +919901000076 | H2 | A-1-001 |
| STD-DEMO-0077 | Sneha Reddy | +919901000077 | H2 | A-1-001 |

**Note:** All student phones follow pattern `+91990100XXXX` where XXXX is the student sequence number.

## Access URLs

### Web Panels
- **Admin Panel:** http://localhost:8000/admin
- **Campus Manager Panel:** http://localhost:8000/campus-manager

### API
- **Base URL:** http://localhost:8000/api/v1
- **Login Endpoint:** POST /api/v1/auth/login
- **Docs:** See API_Spec_v1.1.yaml

### Mobile Apps
- **Guard App (React Native)**
  - Run: `cd mobile && npm start`
  - Device UUID for testing: `DEMO-TABLET-01` or `DEMO-TABLET-02`
  - API Base: http://localhost:8000/api/v1

## Demo Data Summary

### Organizational Structure
- **Tenant:** DEMO-COLLEGE
- **Campus:** Main Campus (MAIN)
- **Hostels:** 
  - H1 (Boys) - 42 rooms, 126 beds, 75 students
  - H2 (Girls) - 42 rooms, 126 beds, 75 students

### Operational Data
- **Out-Passes:** 40 approved for today, 15 for tomorrow
- **Gate Entries:** 30 OUT entries, 15 IN entries (today)
- **Visitors:** 15 pre-registered (5 allowed, 3 pending, 7 denied)
- **Attendance:** Today's session open, 8 rooms marked (5 fully, 3 partially)
- **Checklists:** 3 templates, daily instances created
- **Laundry Requests:** 8 active requests in current cycle
- **Sports Events:** 1 upcoming tournament, 10 enrollments, 5 equipment loans
- **Notices:** 6 published notices (mix of student/staff/both)
- **Gate Devices:** 2 registered tablets (1 active, 1 stale heartbeat)

## Quick Test Commands

```bash
# Reset demo data
make demo

# Print credentials
make print-creds

# Run review
make review

# Test API login (Super Admin)
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919900000001", "password": "demo123"}'

# Test API login (Guard)
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919900000008", "password": "demo123"}'
```

## Feature Flags

All add-ons enabled for DEMO-COLLEGE:
- ✅ `addon_security` (Gate, Devices, Visitors)
- ✅ `addon_sports` (Events, Equipment)
- ✅ `addon_laundry` (Cycles, Requests)

Settings:
- `payments_s3: true`
- `sms_events: ['outpass_approved', 'attendance_missed']`

## Notes

- All passwords are set to `demo123` for easy testing
- Phone numbers use test ranges (+9199XXXXXXXX) and won't trigger actual SMS
- OTP verification can use any 6-digit code in test mode
- Device registration requires Guard role and valid hostel assignment
- S3 uploads are mocked; presigned URLs will use local storage in dev

