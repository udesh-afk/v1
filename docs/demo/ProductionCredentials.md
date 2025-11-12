# Production India Seeder - Login Credentials

**Generated:** {{ date('Y-m-d H:i:s') }}  
**Purpose:** Production-ready dummy data for testing all features

---

## ✅ Controlled Access Workflow

- **Requestors:** Submit a demo-access request in Jira/Notion with expected audience, features, and end date.
- **Approvals:** Product Owner + Security Lead must sign off; decisions are logged in the security change log.
- **Credential Issuance:** Generate temporary demo credentials via Vault (default validity: 14 days) scoped to the `demo` tenant only.
- **Distribution:** Share credentials out-of-band; include expiry and revocation instructions in the hand-off.
- **Monitoring:** Ops/Security to monitor `AUDIT_LOG` entries tagged `context=demo` and confirm revocation post-demo.

> **Guardrail:** Demo builds must hit production APIs only for the seeded AWS sample data. Any request for live tenant data requires escalation via the full SecurityPlan MASVS approval path.

---

## 🏛️ Tenants (Colleges/Universities)

### 1. Indian Institute of Technology Delhi (IITD)
- **Subdomain:** `iitd.mapservices.in`
- **Code:** `IITD`
- **Addons:** Security ✅ | Sports ✅ | Laundry ✅

### 2. National Institute of Technology Karnataka (NITK)
- **Subdomain:** `nitk.mapservices.in`
- **Code:** `NITK`
- **Addons:** Security ✅ | Sports ✅ | Laundry ✅

### 3. Jawaharlal Nehru University (JNU)
- **Subdomain:** `jnu.mapservices.in`
- **Code:** `JNU`
- **Addons:** Security ✅ | Sports ✅ | Laundry ❌

### 4. University of Delhi (DU)
- **Subdomain:** `du.mapservices.in`
- **Code:** `DU`
- **Addons:** Security ✅ | Sports ❌ | Laundry ✅

---

## 👨‍💼 Staff Credentials

**Default Password:** `Staff@123`

### Super Admin
- **Phone:** `+910000000000`
- **Role:** Super Admin
- **Access:** All tenants, all features

### Campus Manager (per tenant)
- **Phone:** `+91{tenant_phone_base + 10}` (e.g., `+919800000010`)
- **Email:** `cm1@{tenant_subdomain}.ac.in`
- **Role:** Campus Manager
- **Access:** Full management of assigned tenant

### Rector (per tenant)
- **Phone:** `+91{tenant_phone_base + 1}` (e.g., `+919800000001`)
- **Email:** `rector@{tenant_subdomain}.ac.in`
- **Role:** Rector
- **Access:** OutPass approvals, view-only access

### Warden (per hostel)
- **Phone:** `+91{tenant_phone_base + 20 + hostel_index}`
- **Email:** `warden{index}@{tenant_subdomain}.ac.in`
- **Role:** Warden
- **Access:** Attendance management, hostel oversight

### Guard (per hostel, 2 per hostel)
- **Phone:** `+91{tenant_phone_base + 30 + guard_index}`
- **Email:** `guard{index}@{tenant_subdomain}.ac.in`
- **Role:** Guard
- **Access:** Gate management, visitor approval

### HK Supervisor (per hostel)
- **Phone:** `+91{tenant_phone_base + 50 + hk_index}`
- **Email:** `hk{index}@{tenant_subdomain}.ac.in`
- **Role:** HK Supervisor
- **Access:** Housekeeping tickets, checklists

### RM Supervisor (per hostel)
- **Phone:** `+91{tenant_phone_base + 60 + rm_index}`
- **Email:** `rm{index}@{tenant_subdomain}.ac.in`
- **Role:** RM Supervisor
- **Access:** Maintenance tickets, checklists

### Laundry Manager (if addon enabled)
- **Phone:** `+91{tenant_phone_base + 70}`
- **Email:** `laundry@{tenant_subdomain}.ac.in`
- **Role:** Laundry Manager
- **Access:** Laundry cycle management

### Sports Manager (if addon enabled)
- **Phone:** `+91{tenant_phone_base + 80}`
- **Email:** `sports@{tenant_subdomain}.ac.in`
- **Role:** Sports Manager
- **Access:** Sports facilities and events

### College Management (per tenant, 2 per tenant)
- **Phone:** `+91{tenant_phone_base + 90 + index}`
- **Email:** `college{index}@{tenant_subdomain}.ac.in`
- **Role:** College Management
- **Access:** View-only access to all data

---

## 👨‍🎓 Student Credentials

**Default Password:** `Student@123`

### Student Login
- **Phone:** Generated per student (format: `+91{base + student_index * 7}`)
- **Email:** `{name.slug}.{index}@{tenant_subdomain}.ac.in`
- **Role:** Student
- **Access:** OutPass requests, tickets, notices, sports booking, laundry requests

### Sample Students (per tenant)
- **Count:** 200-300 students per tenant
- **Distribution:** Split across hostels based on gender
- **All students have:**
  - Indian names
  - Indian addresses
  - Guardian information
  - Room allocations
  - Payment records

---

## 📊 Data Summary

### Per Tenant (Average)
- **Campuses:** 2-3
- **Hostels:** 4-6 (Boys/Girls/Coed)
- **Rooms:** ~200-300
- **Beds:** ~400-600
- **Students:** 200-300
- **Staff:** 15-25
- **OutPasses:** 50-100
- **Tickets:** 50-100
- **Notices:** 20-30
- **Attendance Sessions:** 60 (30 days × 2 sessions/day)
- **Gate Events:** 500-1000
- **Visitors:** 30-50
- **Incidents:** 20-30
- **Laundry Cycles:** 2-3 per hostel (if enabled)
- **Laundry Requests:** 5-15 per cycle
- **Sports Facilities:** 5
- **Sports Events:** 10-20
- **Facility Bookings:** 10-20 per facility
- **Checklist Templates:** 2
- **Checklist Instances:** 14 (7 days × 2 templates)

---

## 🔐 Authentication

### Phone/OTP Login
All users authenticate via phone number and OTP.

### Demo Passwords
- **Staff:** `Staff@123`
- **Students:** `Student@123`

**Note:** In production, these should be changed or OTP-only authentication should be used.

---

## 🎯 Testing Scenarios

### Web App (Admin/Campus Manager/Rector/College Management)
1. **Super Admin:** Access all tenants, manage staff, view analytics
2. **Campus Manager:** Manage hostels, students, rooms, view reports
3. **Rector:** Approve/decline outpasses, view attendance
4. **College Management:** View-only access to all data

### Mobile App (Student)
1. **OutPass:** Request, view status, cancel
2. **Attendance:** View attendance history
3. **Tickets:** Create, view, comment
4. **Notices:** View campus and hostel notices
5. **Payment:** View payment status
6. **Sports:** Book facilities, enroll in events
7. **Laundry:** Request laundry service, track status

### Mobile App (Staff)
1. **Guard:** Scan QR codes, manage visitors, gate events
2. **Warden:** Mark attendance, view sessions
3. **Supervisor:** Manage tickets, submit checklists
4. **Laundry Manager:** Manage cycles, process requests
5. **Sports Manager:** Manage facilities and events

---

## 📝 Notes

1. **Indian Data:** All names, addresses, and content are Indian-specific
2. **Realistic Distribution:** Data follows realistic patterns (80% present, 15% absent, 5% leave for attendance)
3. **Status Mix:** All statuses are represented (pending, approved, declined, etc.)
4. **Time Range:** Data spans past 30 days for realistic testing
5. **Feature Flags:** Addon features (Laundry, Sports) only enabled for specific tenants

---

## 🚀 Running the Seeder

```bash
php artisan db:seed --class=ProductionIndiaSeeder
```

This will create comprehensive production-ready data for all features.

---

**Last Updated:** {{ date('Y-m-d H:i:s') }}

