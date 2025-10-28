# Comprehensive Data Seeding & Testing Plan

## Executive Summary
This plan creates a **fully populated demo environment** for the MAP HMS (Hostel Management System) with realistic sample data across all roles, features, and functionality.

## Status
- ⏳ Testing Phase: 8/10 pages working, 2 with 500 errors
- 🎯 Next: Create comprehensive seed data then retest

---

## Part 1: Fix Remaining 500 Errors

### Issues Found
1. ❌ **Students Page** (`/admin/students`) - 500 Error
2. ❌ **Onboarding Wizard** (`/admin/onboarding-wizard`) - 500 Error

### Root Cause Analysis (In Progress)
- StudentView, CampusView, HostelView, StaffView models had hardcoded `sqlite` connection → **FIXED**
- Deployed fix but errors persist → **INVESTIGATING**
- Debug mode enabled on AWS to capture detailed errors
- Likely causes:
  - Missing database records (empty tables causing relation errors)
  - Missing migrations/schema differences between local SQLite and AWS PostgreSQL
  - Policy/authorization issues specific to view-only resources

### Resolution Strategy
1. ✅ Enable debug mode on AWS (completed)
2. ⏳ Capture exact error messages (in progress)
3. Create seed data (may resolve empty table issues)
4. Fix identified issues
5. Disable debug mode and verify

---

## Part 2: Comprehensive Data Seeding Plan

### Seeding Architecture

#### Database Structure
- **Central Database** (PostgreSQL on AWS, SQLite locally)
  - `tenants` - Institution/college records
  - `users` - All users (students, staff, admins) with `tenant_id`
  - `campuses` - Campus records per tenant
  - `hostels` - Hostel records per campus
  - `rooms` - Room records per hostel
  - And all other central tables

- **Tenant Databases** (one per tenant, PostgreSQL on AWS)
  - Isolated data for each institution
  - Multi-tenancy via Stancl/Tenancy package
  - Created during onboarding/provision

#### Key Roles & Permissions
Based on project documentation:
1. **Super Admin** - Full system access, cross-tenant views
2. **Rector** - Institution head, approve major decisions
3. **Campus Manager** - Manage campus operations, hostels, students
4. **Warden** - Hostel-specific management
5. **Security Guard** - Gate entry, visitor management
6. **Maintenance Staff** - Handle tickets, maintenance
7. **Student** - Mobile app users

---

### Seeder Breakdown

#### 1. Core Foundation Seeders

##### `DemoTenantsSeeder.php`
**Purpose**: Create 3-5 sample institutions

```php
Tenants to create:
1. St. Xavier's College of Engineering
   - Subdomain: stxaviers
   - Rector: Dr. John Smith (+91-9876543210)
   - Location: Mumbai, Maharashtra
   - Add-ons: Security, Sports, Laundry

2. National Institute of Technology
   - Subdomain: nitkota
   - Rector: Prof. Rajesh Kumar (+91-9876543211)
   - Location: Kota, Rajasthan
   - Add-ons: Security, Sports

3. Christ University
   - Subdomain: christuniv
   - Rector: Dr. Mary Joseph (+91-9876543212)
   - Location: Bangalore, Karnataka
   - Add-ons: All modules enabled

4. Anna University Regional Campus
   - Subdomain: annauniv
   - Rector: Dr. Suresh Babu (+91-9876543213)
   - Location: Chennai, Tamil Nadu
   - Add-ons: Security only

5. Delhi College of Arts
   - Subdomain: delhiarts
   - Rector: Dr. Amit Verma (+91-9876543214)
   - Location: Delhi
   - Add-ons: Sports, Laundry
```

**Actions**:
- Create tenant records in `tenants` table
- Provision tenant databases (via `php artisan tenants:migrate`)
- Set up subdomains/domains
- Configure branding (logos, colors)

---

##### `DemoCampusesSeeder.php`
**Purpose**: Create 1-2 campuses per tenant

```php
Per tenant:
- Main Campus (primary)
- Optional: Annexe/Satellite campus

Fields:
- name, code
- address (street, city, state, pincode, country)
- contact details
```

---

##### `DemoHostelsSeeder.php`
**Purpose**: Create 2-4 hostels per campus

```php
Per campus:
1. Boys Hostel A (male, 100 capacity)
2. Girls Hostel B (female, 80 capacity)
3. Optional: PG Block (coed, 50 capacity)
4. Optional: International House (coed, 40 capacity)

Fields:
- name, code, gender_mode (male/female/coed)
- capacity, overnight_enabled
- curfew_time
- address
- warden assignment
```

---

##### `DemoRoomsSeeder.php`
**Purpose**: Create rooms per hostel based on floor configuration

```php
Per hostel:
- Floors: 3-5 floors
- Rooms per floor: 10-20 rooms
- Room types: Single (1), Double (2), Triple (3), Quad (4) bed
- Total: ~150-200 rooms per tenant

Fields:
- hostel_id, floor, room_number
- capacity (beds)
- status (available/occupied/maintenance)
```

---

#### 2. User & Role Seeders

##### `DemoStaffUsersSeeder.php`
**Purpose**: Create staff with proper roles

```php
Per tenant (~ 15-20 staff):
1. Rector (1) - role: Rector
2. Campus Managers (2-3) - role: Campus Manager
3. Wardens (3-4, one per hostel) - role: Warden
4. Security Guards (5-6) - role: Security
5. Maintenance Staff (3-4) - role: Maintenance
6. Admin Staff (2-3) - role: College Management

Fields:
- name, email, phone
- kind = 'staff'
- tenant_id
- roles (via Spatie)
- hostel assignments (for wardens)
```

**Sample Data**:
```
Rector: rector@stxaviers.edu (+91-98765-43210)
Campus Mgr 1: cm1@stxaviers.edu (+91-98765-43220)
Campus Mgr 2: cm2@stxaviers.edu (+91-98765-43221)
Warden A: warden.boys@stxaviers.edu (+91-98765-43230)
Warden B: warden.girls@stxaviers.edu (+91-98765-43231)
Security 1-6: sec1@...sec6@stxaviers.edu
Maintenance 1-4: maint1@...maint4@stxaviers.edu
```

---

##### `DemoStudentsSeeder.php`
**Purpose**: Create 50 students per tenant with realistic profiles

```php
Per tenant (50 students):
- Distribution: 30 male, 20 female
- Hostel assignment: Distributed across hostels
- Room assignment: 2-3 students per room (realistic occupancy)

Fields:
- User record: name, email, phone, kind='student'
- Student record: registration_number, hostel_id, room_number
- Profile: father_name, mother_name, blood_group, emergency_contact, etc.

Sample Registration Numbers:
- STX2024001 to STX2024050 (St. Xavier's)
- NIT2024001 to NIT2024050 (NIT Kota)
- etc.
```

---

#### 3. Operational Data Seeders

##### `DemoChecklistTemplatesSeeder.php`
**Purpose**: Create checklist templates for routine inspections

```php
Templates:
1. Daily Room Inspection
   - Cleanliness check
   - Bed made properly
   - No prohibited items
   - Lights/fans off when not in use

2. Weekly Hostel Maintenance
   - Plumbing check
   - Electrical safety
   - Fire extinguisher status
   - Common area cleaning

3. Monthly Safety Audit
   - Emergency exits clear
   - First aid kit stocked
   - CCTV functional
   - Security protocols

Fields:
- title, description
- frequency (daily/weekly/monthly)
- items (JSON array)
- applicable_to (hostel/campus)
```

---

##### `DemoChecklistInstancesSeeder.php`
**Purpose**: Create actual checklist executions (10-15 per tenant)

```php
Per tenant:
- 5-7 completed checklists (with filled data)
- 3-5 pending checklists (for current week/month)

Fields:
- template_id, hostel_id
- assigned_to (staff user)
- due_date, completed_at
- responses (JSON with item statuses)
```

---

##### `DemoNoticesSeeder.php`
**Purpose**: Create hostel notices/announcements (10-15 per tenant)

```php
Sample Notices:
1. "Hostel Maintenance - Sunday 10 AM" (upcoming)
2. "New Curfew Timing Effective from Next Week"
3. "Sports Day Registration Open"
4. "Electricity Bill Payment Reminder"
5. "Hostel Mess Menu Update"
6. "COVID-19 Safety Guidelines" (pinned)
7. "Room Inspection Schedule"
8. "Lost and Found - Mobile Phone"
9. "Guest Visit Policy Update"
10. "Laundry Service Timings"

Fields:
- title, content, type (general/important/urgent)
- is_pinned, published_at, expires_at
- hostel_id (or null for campus-wide)
- created_by (staff user)
```

---

##### `DemoTicketsSeeder.php`
**Purpose**: Create maintenance/complaint tickets (15-20 per tenant)

```php
Sample Tickets:
1. "AC not working - Room 201" (open, high priority)
2. "Leaking tap in bathroom - Room 305" (in_progress)
3. "Broken window pane - Room 102" (completed)
4. "WiFi not connecting - Room 408" (open)
5. "Light bulb replacement needed - Room 210" (completed)
6. "Bed frame broken - Room 315" (in_progress)
7. "Door lock jammed - Room 205" (open, urgent)
8. "Noisy exhaust fan - Room 401" (assigned)
9. "Water heater malfunction - Room 308" (completed)
10. "Ceiling fan making noise - Room 212" (open)

Status distribution:
- 40% completed
- 30% in_progress/assigned
- 30% open

Fields:
- title, description, category (maintenance/electrical/plumbing/etc)
- priority (low/medium/high/urgent)
- status (open/assigned/in_progress/resolved/completed)
- student_id, hostel_id, room_number
- assigned_to (maintenance staff)
- created_at (spread over last 30 days)
```

---

##### `DemoIncidentsSeeder.php`
**Purpose**: Create security incidents (5-10 per tenant)

```php
Sample Incidents:
1. "Unauthorized visitor found in hostel premises"
2. "Student returned after curfew time"
3. "Suspicious activity reported near gate"
4. "Fire alarm false trigger - Kitchen"
5. "Lost student ID card reported"
6. "Minor altercation between students"
7. "Broken glass in common area"
8. "Power outage - Emergency response"

Severity: low/medium/high
Status: reported/under_investigation/resolved

Fields:
- title, description, severity, status
- incident_type (security/safety/disciplinary/other)
- location, reported_by, reported_at
- actions_taken, resolved_at
```

---

##### `DemoGateEntriesSeeder.php`
**Purpose**: Create gate entry/exit records (30-50 per tenant)

```php
Per tenant:
- 30-50 recent gate entries/exits
- Mix of students going in/out
- Some with out-passes, some regular movement
- Timestamps spread over last 7 days

Fields:
- student_id, entry_time, exit_time
- purpose (home_visit/shopping/medical/personal)
- out_pass_id (if applicable)
- security_guard_id (who logged it)
```

---

##### `DemoOutPassesSeeder.php`
**Purpose**: Create out-pass requests (20-30 per tenant)

```php
Per tenant:
- 15-20 approved out-passes
- 3-5 pending requests
- 2-3 rejected requests

Fields:
- student_id, from_date, to_date
- purpose, destination
- status (pending/approved/rejected)
- requested_at, approved_by, approved_at
```

---

##### `DemoGuestVisitsSeeder.php`
**Purpose**: Create guest visit records (10-15 per tenant)

```php
Sample Visits:
- Parent visits
- Relative visits
- Friend visits (with approval)

Fields:
- student_id, visitor_name, visitor_phone
- visitor_relation, purpose
- check_in_time, check_out_time
- approved_by (warden/security)
```

---

#### 4. Add-on Module Seeders

##### `DemoSportsFacilitiesSeeder.php`
**Purpose**: Create sports facilities (for tenants with sports add-on)

```php
Facilities:
1. Basketball Court (capacity: 20)
2. Football Ground (capacity: 30)
3. Tennis Courts (2 courts, capacity: 8)
4. Indoor Badminton (4 courts, capacity: 16)
5. Gym (capacity: 25)
6. Swimming Pool (capacity: 30)

Fields:
- name, type, capacity
- availability_hours
- booking_required (boolean)
- maintenance_schedule
```

---

##### `DemoSportsEventsSeeder.php`
**Purpose**: Create sports events/bookings (10-15 per tenant)

```php
Events:
1. Inter-Hostel Basketball Tournament
2. Weekly Football Practice
3. Yoga Session - Morning
4. Gym Induction Session
5. Swimming Competition
6. Badminton Tournament
7. Cricket Match - Friendly

Fields:
- title, facility_id, start_time, end_time
- organizer (staff/student)
- participants (student IDs)
- status (upcoming/ongoing/completed)
```

---

##### `DemoLaundryRequestsSeeder.php`
**Purpose**: Create laundry requests (20-30 per tenant with laundry add-on)

```php
Per tenant:
- 15-20 completed requests
- 5-10 in_progress requests

Fields:
- student_id, items_count
- pickup_date, delivery_date
- status (pending/picked_up/in_process/ready/delivered)
- charges (calculated)
- special_instructions
```

---

#### 5. Attendance Seeder

##### `DemoAttendanceSessionsSeeder.php`
**Purpose**: Create attendance sessions (10-15 per tenant)

```php
Sessions:
- Daily hostel attendance (last 7 days)
- Evening roll call
- Weekend attendance

Fields:
- hostel_id, session_date, session_time
- taken_by (warden/staff)
- attendance_records (JSON with student statuses)
- marked_at
```

---

## Part 3: Execution Plan

### Phase 1: Core Setup (Priority: HIGHEST)
```bash
# 1. Create master seeder
php artisan make:seeder ComprehensiveDemoSeeder

# 2. Create tenant seeders
php artisan make:seeder DemoTenantsSeeder
php artisan make:seeder DemoCampusesSeeder
php artisan make:seeder DemoHostelsSeeder
php artisan make:seeder DemoRoomsSeeder

# 3. Run on AWS
php artisan db:seed --class=ComprehensiveDemoSeeder
```

### Phase 2: Users & Roles (Priority: HIGH)
```bash
php artisan make:seeder DemoStaffUsersSeeder
php artisan make:seeder DemoStudentsSeeder
php artisan db:seed --class=DemoStaffUsersSeeder
php artisan db:seed --class=DemoStudentsSeeder
```

### Phase 3: Operational Data (Priority: MEDIUM)
```bash
php artisan make:seeder DemoNoticesSeeder
php artisan make:seeder DemoTicketsSeeder
php artisan make:seeder DemoGateEntriesSeeder
php artisan make:seeder DemoOutPassesSeeder
# Run all operational seeders
```

### Phase 4: Add-ons & Advanced Features (Priority: LOW)
```bash
php artisan make:seeder DemoSportsSeeder
php artisan make:seeder DemoLaundrySeeder
php artisan make:seeder DemoChecklistsSeeder
# Run add-on seeders
```

### Phase 5: Verification & Testing
1. Test all admin panel pages (rerun Playwright tests)
2. Test Campus Manager panel
3. Test Rector panel
4. Test College Management panel
5. Test Mobile API endpoints with seeded data
6. Verify all roles and permissions

---

## Important Considerations

### PostgreSQL vs SQLite Compatibility
- ✅ Use `DB::connection()->getDriverName()` for database-specific queries
- ✅ Avoid SQLite-specific functions (use Laravel query builder)
- ✅ Test all seeders locally first (SQLite) before AWS deploy (PostgreSQL)
- ✅ Use transactions for atomic seeding
- ✅ Handle unique constraints properly

### Multi-Tenancy Considerations
- ✅ Central DB: `tenants`, `users`, `campuses`, `hostels` (with `tenant_id`)
- ✅ Tenant DB: Data isolated per institution
- ✅ Use `tenancy()->initialize($tenant)` when seeding tenant-specific data
- ✅ Remember to restore central context after tenant seeding

### Data Integrity
- ✅ Realistic email formats: `<role><number>@<subdomain>.edu`
- ✅ Valid Indian phone numbers: `+91-XXXXX-XXXXX`
- ✅ Proper date ranges (recent data, not years old)
- ✅ Referential integrity (all foreign keys valid)
- ✅ Realistic distributions (not all data in one hostel/campus)

---

## Estimated Timeline
- **Seeder Creation**: 4-6 hours
- **Testing & Debugging**: 2-3 hours
- **AWS Deployment**: 1 hour
- **Total**: ~8-10 hours

## Success Criteria
- ✅ All 10 admin panel pages load without 500 errors
- ✅ All 3-5 tenants fully provisioned with data
- ✅ 50+ students per tenant with complete profiles
- ✅ 15-20 staff per tenant with proper roles
- ✅ 100+ operational records (tickets, notices, gate entries, etc.)
- ✅ All add-on features have sample data
- ✅ Cross-tenant views (Students, Campuses, Hostels) show aggregated data
- ✅ All roles can login and see appropriate data
- ✅ Mobile API endpoints return valid data

---

## Next Steps
1. ✅ Complete 500 error investigation
2. ⏳ Create seeders (starting with Phase 1)
3. Test locally on SQLite
4. Deploy to AWS PostgreSQL
5. Rerun comprehensive Playwright tests
6. Document any issues found
7. Create deployment script for easy reseeding

---

**Last Updated**: 2025-10-28
**Status**: READY TO EXECUTE

