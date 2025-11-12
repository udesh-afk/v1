# MAP-HMS — UAT Checklist (v1.3)

**Purpose:** Give new testers a step-by-step list to validate the product end-to-end. Mark each step ✅/❌ and log defects with the template at the end.

**📊 Tracking:** Use `docs/UAT_Tracking_v1.3.csv` to record test results and defects.

---

## 0) Prep

### Reset demo data
```bash
make demo
make print-creds
php artisan serve
```

### Open panels
- **Admin:** http://localhost:8001/admin
- **Campus Manager:** http://localhost:8001/campus-manager

### Credentials (pwd: demo123)
- **Super Admin:** super@demo.map.ac.in
- **Campus Manager:** campus@demo.map.ac.in
- **Rector:** rector@demo.map.ac.in
- **Warden (H1):** warden.h1@demo.map.ac.in
- **Guard (for API/mobile tests):** guard@demo.map.ac.in

### Health checks
- `/healthz` returns 200 (DB/Cache/Queue: OK)
- Horizon (if running queues) loads for Super Admin

### Feature flags (optional)
- **File:** `config/features.php`
- **Flags to know:** `gate_device_enforcement`, `checklists_module`
- **After changes:** `php artisan config:clear`

---

## 1) Authentication & Navigation

- [ ] Super Admin can log in to `/admin` with email+password, then log out
- [ ] Campus Manager can log in to `/campus-manager` with phone OTP, then log out
- [ ] Rector reaches `/admin` (read-only) with phone OTP
- [ ] College Management can log in (web) with phone OTP
- [ ] OTP flow enforces: 6‑digit, 10‑min TTL, 3 attempts, 60s resend cooldown, max 5/day
- [ ] Admin left menu shows `Tenants` with filters: All / Active / Archive
- [ ] Archived tenant view is read-only; no Reactivate action
- [ ] Unauthorized pages redirect to login
- [ ] Wrong password/OTP shows clear error

**Notes / defects:**

---

## 1A) Tenant Onboarding Wizard (Super Admin)

### Create (Draft)
- [ ] Start new tenant onboarding (wizard step 1: Tenant Information)
- [ ] Tenant code must start with "MAP" (e.g., MAP-STXAV); validation works
- [ ] Save Draft; tenant appears with status `provisioning`; Resume works and preserves data

### Step 2: Hostel Details & Configuration
- [ ] Add ≥1 hostel; set gender, address, floors, curfew
- [ ] Configure room types and quantities; auto‑generated room numbers appear
- [ ] Manually override a few room numbers; totals update (rooms/beds)
- [ ] Validation blocks activation if no hostel with curfew

### Step 3: Assign Staff (8 roles required)
- [ ] Select existing users for: Campus Manager (tenant-wide), Rector, Warden, Guard, HK Supervisor, RM Supervisor, Laundry Manager, Sports Manager
- [ ] Mark Laundry/Sports as "Not Applicable" with reason; validation allows this
- [ ] Attempt Next with missing mandatory role → blocked with clear validation
- [ ] Campus Manager assignment shows scope = tenant (spans all hostels)
- [ ] Exactly one user per role per hostel enforced

### Step 4: Assign College Representatives
- [ ] Rector contact auto-filled from Rector user; phone required
- [ ] Enter College Management user (web-only); phone required
- [ ] Invalid/duplicate phones → validation error

### Step 5: Activation (Pre‑flight + Idempotency)
- [ ] Pre-flight checklist shows all checks (roles, contacts, curfew, rooms, CM scope)
- [ ] Attempt Activate with missing curfew/rooms → blocked with specific error
- [ ] Activate with all pre‑flight satisfied → status becomes `active`
- [ ] Repeat Activate with same `Idempotency-Key` → no duplicate; same response (idempotent)
- [ ] Notifications sent to all assigned staff; Rector and College Mgmt receive OTP login instructions

### Negative cases
- [ ] Try to activate with 7/8 roles (missing mandatory) → blocked
- [ ] Remove a hostel's curfew and try to activate → blocked
- [ ] Archived tenant cannot be reactivated (confirm absence of action)

### Multi‑hostel scope
- [ ] Create 2 hostels; confirm Campus Manager can access data for both
- [ ] Rector (hostel‑scoped) sees only assigned hostel's data

### Post-activation locks
- [ ] Structural fields (room types, floors) are read-only after activation
- [ ] Adding new hostels is disabled after activation
- [ ] Campus fields remain editable

**Notes / defects:**

---

## 2) Dashboard (Campus Manager)

- [ ] All 7 widgets render with recent data (no errors)
- [ ] Occupancy stats non-zero
- [ ] Out-Pass trend (14d) lines visible
- [ ] Late Returns donut shows on-time vs late
- [ ] Attendance compliance bars (7d)
- [ ] Checklist completion by role (yesterday)
- [ ] Tickets SLA pie
- [ ] Devices health stats
- [ ] Reload after 5 min → values refresh (cache TTL behavior)

**Notes / defects:**

---

## 3) Students, Rooms & Beds (Campus Manager)

- [ ] Rooms list loads; a room shows 3 beds with statuses
- [ ] Student list loads; search by name/UID returns results
- [ ] Room allocation page opens for a student (readable; demo data present)

**Notes / defects:**

---

## 4) Out-Pass (Rector)

- [ ] Approvals inbox shows at least 2 pending
- [ ] Approve one request (status updates; audit recorded)
- [ ] Reject one request (status updates; audit recorded)
- [ ] Approved item shows return_by time; appears in Guard "OutPasses Today" API (see §9)

**Notes / defects:**

---

## 5) Attendance (Warden via Filament UI)

- [ ] Today's session exists for hostel; status = open or scheduled
- [ ] Open a room roster: leave students are locked (unmarkable)
- [ ] Mark one student present, one absent
- [ ] Submit room when all non-leave are marked → success toast
- [ ] After close (if job ran or you close manually), marking is blocked (policy enforced)

**Notes / defects:**

---

## 5.1) Warden Mobile App - Enhanced Features (NEW)

### 5.1.1 Dashboard Enhancements
- [ ] MAP logo displays before "Warden App" title
- [ ] Kebab menu (⋮) visible in header (no logout button)
- [ ] Kebab menu opens with options: Profile, Announcements, Notifications, Logout
- [ ] Time-based greeting displays correctly (Good Morning/Afternoon/Evening)
- [ ] "Hi Warden {name}" displays with greeting
- [ ] "Requests Raised Today" section shows with count on right
- [ ] Requests displayed in two-column layout grouped by department
- [ ] All 9 request types visible: Gate pass, Housekeeping, Repair, Laundry, Sports, Sick leave, Leaves, Guest entry, Room change
- [ ] Quick Stats section removed

**Notes / defects:**

---

### 5.1.2 Attendance Screen Enhancements
- [ ] "Attendance" header displays with current day and date
- [ ] Date format: "Monday, January 15, 2025"
- [ ] Selecting Absent (A) shows text input field
- [ ] Selecting Leave (L) shows text input field
- [ ] Text field placeholder appropriate for selection
- [ ] Submit button disabled until all students marked
- [ ] Submit button disabled if Absent/Leave students missing notes
- [ ] Submit button enabled when all students marked with required notes
- [ ] Submit functionality works correctly

**Notes / defects:**

---

### 5.1.3 Checklist Screen Enhancements
- [ ] Tasks with `require_photo=true` show "Add Photo" button
- [ ] Photo upload opens image picker (Camera/Gallery)
- [ ] Uploaded photos display in task card
- [ ] Tasks with `require_comment=true` show notes field marked as required
- [ ] Notes field accepts text input
- [ ] "Submit Checklist" button visible at bottom
- [ ] Submit button disabled if any task incomplete
- [ ] Submit button disabled if required photos missing
- [ ] Submit button disabled if required notes missing
- [ ] Submit button enabled when all requirements met
- [ ] Submission validation shows clear error messages
- [ ] Successful submission shows confirmation

**Notes / defects:**

---

### 5.1.4 Requests Screen Enhancements
- [ ] Filters display: All, Housekeeping, Repair & Maintenance, Leave, Out Pass, Guest Entry
- [ ] Filter selection works correctly
- [ ] Request count per filter displays correctly
- [ ] Tapping request opens detail screen
- [ ] **Housekeeping/Repair detail shows:**
  - [ ] Request type
  - [ ] Student name and room number
  - [ ] Submitted date and time
  - [ ] Time elapsed calculation
  - [ ] Request description
  - [ ] Attachment displays (if available)
  - [ ] Back button navigates to list
- [ ] **Leave/Out Pass detail shows:**
  - [ ] Request type
  - [ ] Student name and room number
  - [ ] Approved by (Rector name)
  - [ ] From date - To date (Leave) or From time - To time (Out Pass)
  - [ ] Status
  - [ ] Reason for request
  - [ ] Back button navigates to list

**Notes / defects:**

---

### 5.1.5 Students Screen Enhancements
- [ ] "View" button on student card navigates to detail screen (not Alert)
- [ ] Detail screen displays with 6 dropdown sections
- [ ] **Section 1 - Personal Information:**
  - [ ] Full Name (as per ID)
  - [ ] Gender, DOB, Blood Group
  - [ ] Nationality, Mobile, Email
  - [ ] Permanent Address, Correspondence Address
- [ ] **Section 2 - Academic Details:**
  - [ ] Roll Number, Course, Department
  - [ ] Year of Study, Admission Year
  - [ ] College ID, Mode of Admission
- [ ] **Section 3 - Parent/Guardian Information:**
  - [ ] Father's Name, Mother's Name
  - [ ] Guardian Name, Relationship
  - [ ] Contact Numbers, Email
  - [ ] Occupation and Address
- [ ] **Section 4 - Local Guardian Details:**
  - [ ] Name, Relationship
  - [ ] Address, Contact Numbers
- [ ] **Section 5 - Medical and Health Information:**
  - [ ] Medical Conditions, Disabilities
  - [ ] Allergies, Medications
  - [ ] Insurance Details
- [ ] **Section 6 - Emergency Contact Details:**
  - [ ] Name, Relationship
  - [ ] Address, Contact Numbers
- [ ] Dropdown sections expand/collapse on tap
- [ ] All fields display correct data or "N/A" if empty

**Notes / defects:**

---

## 5.2) HK Supervisor Mobile App (NEW)

### 5.2.1 Dashboard
- [ ] MAP logo displays before "Housekeeping App" title
- [ ] Kebab menu (⋮) visible in header (no logout button)
- [ ] Kebab menu opens with options: Profile, Announcements, Notifications
- [ ] Time-based greeting displays correctly (Good Morning/Afternoon/Evening)
- [ ] "Hi Repair and Management {name}" displays with greeting
- [ ] Bottom navigation bar visible with tabs: Dashboard, Requests, Checklists
- [ ] "Today's Raised Tickets" section shows with 3 count cards: Open Request, In Progress, Completed
- [ ] Ticket counts display correctly
- [ ] "Recent Requests" section shows up to 5 recent requests
- [ ] Each request card shows: issue, student name & room number, status badge, time elapsed (relative format)
- [ ] View button on request card navigates to Requests screen

**Notes / defects:**

---

### 5.2.2 Requests Screen
- [ ] All request preview cards displayed
- [ ] Each card shows: issue, student name & room number, time, request status badge
- [ ] "View Details" button opens detail modal
- [ ] Detail modal shows: issue, status, description, images (if available), student details
- [ ] "Update Status" button opens status update popup
- [ ] Status progression works: Open → In Progress → Complete
- [ ] "Confirm Status Update" button updates status successfully
- [ ] "Cancel" button closes popup
- [ ] "Close" button returns to Requests list
- [ ] Status updates reflect in list immediately

**Notes / defects:**

---

### 5.2.3 Checklist Screen
- [ ] Housekeeping checklist tasks displayed
- [ ] Each task shows completion status
- [ ] Tasks with `require_comment=true` show comment icon indicator
- [ ] Tasks with `require_photo=true` show photo icon indicator
- [ ] Tapping task opens detail modal
- [ ] Required comment field validates before completion
- [ ] Required photo field validates before completion
- [ ] Task completion updates status correctly
- [ ] Progress bar reflects completion percentage
- [ ] All tasks can be completed successfully

**Notes / defects:**

---

## 5.3) Security Guard Mobile App (NEW)

### 5.3.1 Dashboard
- [ ] MAP logo displays before "Guard App" title
- [ ] Kebab menu (⋮) visible in header (no logout button)
- [ ] Kebab menu opens with options: Profile, History, Notification, Announcement
- [ ] Time-based greeting displays correctly (Good Morning/Afternoon/Evening)
- [ ] "Hi Security Guard {name}" displays with greeting
- [ ] Bottom navigation bar visible with tabs: Dashboard, Scan QR, Gate Pass
- [ ] Verification breakdown shows 3 cards: Outpass count, Leave count, Guest Entry count
- [ ] Counts display correctly for current day
- [ ] Recent activity feed shows last 3 activities
- [ ] Each activity shows: student name, action type (Exit/Entry), timestamp (relative format)

**Notes / defects:**

---

### 5.3.2 Scan QR Screen
- [ ] Button to scan QR code visible
- [ ] Manual entry option available
- [ ] Manual entry accepts QR code or gate pass ID
- [ ] Scanned code displays student gate pass details
- [ ] Error handling for invalid codes

**Notes / defects:**

---

### 5.3.3 Gate Pass Screen
- [ ] 3 tabs visible: Outpass, Leave, Guest Entry
- [ ] Badge counts on each tab show current active or upcoming count
- [ ] **Outpass tab:** List shows student name, room number, reason, status, exit and entry time, View button
- [ ] **Leave tab:** List shows student name, room number, leave type, status, exit date range, time, View button
- [ ] **Guest Entry tab:** List shows student name, room number, visitor name, status, time, View button
- [ ] View button opens appropriate detail screen

**Notes / defects:**

---

### 5.3.4 Detail Screens
- [ ] **Outpass detail:** Shows student name, room number, reason, status, exit and entry timing, close button
- [ ] **Leave detail:** Shows student name, room number, reason, status, from date to date, emergency contact, close button
- [ ] **Guest detail:** Shows student name, room number, reason, status, guest name, guest relationship, guest phone number, close button
- [ ] Close button returns to Gate Pass screen

**Notes / defects:**

---

### 5.3.5 Profile Screen (Kebab Menu)
- [ ] Profile displays: Name, ID, role, phone, shift details
- [ ] Logout button visible
- [ ] Logout shows confirmation dialog

**Notes / defects:**

---

### 5.3.6 History Screen (Kebab Menu)
- [ ] All gate logs displayed
- [ ] Date filters work: Today, Yesterday, This Week, This Month, Custom
- [ ] Search by student name or roll number works
- [ ] Each log shows: Student info, direction (Exit/Entry), timestamp, guard name, pass ID, status
- [ ] Logs grouped by date

**Notes / defects:**

---

### 5.3.7 Notifications Screen (Kebab Menu)
- [ ] All notifications displayed
- [ ] Types visible: Gate alerts, expired pass warnings, visitor requests
- [ ] Notifications show timestamp and type

**Notes / defects:**

---

### 5.3.8 Announcements Screen (Kebab Menu)
- [ ] All announcements displayed
- [ ] Each announcement shows: Date, title, description
- [ ] Announcements sorted by date (newest first)

**Notes / defects:**

---

## 5.4) Laundry Manager Mobile App (NEW)

### 5.4.1 Dashboard
- [ ] MAP logo displays before "Laundry App" title
- [ ] Kebab menu (⋮) visible in header
- [ ] Time-based greeting displays correctly with "Hi Laundry Manager {name}"
- [ ] Bottom navigation bar with tabs: Dashboard, Scan QR, Gate Pass
- [ ] Verification breakdown shows Outpass, Leave, Guest Entry counts
- [ ] Recent activity feed shows last 3 activities

**Notes / defects:**

---

### 5.4.2 Scan QR, Gate Pass, Profile, History, Notifications, Announcements
- [ ] Same functionality as Security Guard (see sections 5.3.2 - 5.3.8)
- [ ] All screens work correctly for Laundry Manager role

**Notes / defects:**

---

## 6) Checklists — Manager Review

- [ ] List shows at least one Submitted instance
- [ ] Approve one; Send Back another with note
- [ ] Review info (reviewed by/at, note) displays on detail page

**Notes / defects:**

---

## 7) Tickets (Campus Manager / Supervisor)

*Attachments expected to work on comments (per scope).*

- [ ] Create new ticket (category, priority, description)
- [ ] Assign to a supervisor (assignee visible)
- [ ] Add a comment with attachment (see file link/presign)
- [ ] Status transitions: open → in_progress → resolved → closed
- [ ] SLA widget reflects at least one breached item (from demo data)

**Notes / defects:**

---

## 8) Notices

- [ ] Create a notice with audience + scheduled window
- [ ] Add an attachment; save
- [ ] Before "publish_at": not visible in list of "active only"
- [ ] Within window: appears; after "end_at": hidden

**Notes / defects:**

---

## 9) Gate & Visitors (Guard)

*If mobile isn't set up, use Postman collection (`docs/postman/MAP-HMS_Demo.postman_collection.json`).*
*Add header `X-Device-UUID: DEMO-TABLET-01` if `gate_device_enforcement` is ON.*

- [ ] OutPasses Today returns approved items for today
- [ ] POST `/gate/out` with an approved out-pass → verified=true, audit gate.out
- [ ] POST `/gate/in` after return_by → late_minutes > 0, audit gate.in + gate.late_return
- [ ] Visitors Today shows pre-registered visitors
- [ ] Allow inside visiting hours (16:00–19:00 IST) → status = allowed
- [ ] Deny updates to denied

**Notes / defects:**

---

## 10) Exports / Reports (if enabled)

- [ ] Trigger an export job (e.g., Out-Pass export); check queued & completed state
- [ ] Download link works; expires after expected time (if implemented)

**Notes / defects:**

---

## 11) Security & Access Control

- [ ] Student cannot access admin/campus-manager routes (403/redirect)
- [ ] Rector sees tickets read-only (no assign/status actions)
- [ ] Supervisor sees only assigned/hostel-scoped tickets/checklists
- [ ] Cross-tenant data is not visible (quick spot check with IDs)
- [ ] TenantScope + RLS enforce isolation (spot-check cross-tenant IDs rejected)
- [ ] Step-up OTP required for PII reveal/approvals; not required for activation
- [ ] Campus Manager (tenant-scope) can access all hostels under tenant
- [ ] Other roles (hostel-scope) see only assigned hostel data

**Notes / defects:**

---

## 12) Observability & Ops

- [ ] `/healthz` shows OK for DB, Cache, Queue; version + git SHA present
- [ ] Horizon (if running) shows workers; a job appears with tags
- [ ] Generate a test error → visible in Sentry; verify PII is redacted
- [ ] Logs are JSON-structured and include request_id

**Notes / defects:**

---

## 13) Performance (quick sniff)

- [ ] Main dashboard loads < 1.5s locally
- [ ] Ticket list (with filters) responds < 1s locally
- [ ] No "N+1" obvious spikes in logs

**Notes / defects:**

---

## 14) Regression Sanity

- [ ] `vendor/bin/pest` passes for UAT/Seeder health suites
- [ ] `make review` runs and generates updated reports in `docs/review/`

**Notes / defects:**

---

## How to Record Defects

1. **Create GitHub Issue:** Use the "UAT Bug Report" template in GitHub Issues
2. **Update CSV:** Add the GitHub Issue ID to `docs/UAT_Tracking_v1.3.csv`
3. **Severity Levels:**
   - **S1 (Blocker):** Prevents core functionality
   - **S2 (Major):** Significant impact on workflow  
   - **S3 (Minor):** Small impact, workaround available
   - **S4 (Nit):** Cosmetic or very minor issue

## Defect Logging Template

Copy for each issue:

**Title:** <short description>  
**Severity:** P0 / P1 / P2  
**Role/Panel:** <e.g., Campus Manager / /campus-manager>  
**URL/Endpoint:** <route or API path>  
**Steps to Reproduce:**
1) ...
2) ...

**Expected:**  
**Actual:**  
**Logs/Screenshots:**  
**Environment:** local demo (commit SHA: <from /healthz>)

**Workaround:** <if any>

---

## UAT Sign-off

- **Tester Name:** ____________________  **Date:** ____________
- **Total tests passed:** _____ / _____
- **Blocking defects:** [ ] None  [ ] Listed above (IDs: ________)
- **Recommendation:** [ ] GO  [ ] NO-GO  [ ] GO with conditions (list)

---

## Quick Recovery

If a test fails due to data drift:

```bash
make demo
php artisan config:clear
php artisan serve
```

If feature flags changed, re-clear config and retry.

---

**End of Checklist ✅**
