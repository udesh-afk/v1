# DataDictionary_v1.1.md

**Release:** MAP‑HMS v1.0  
**Date:** 26‑Sep‑2025 (IST)  
**Conventions:** PostgreSQL 15+, UTF8 encoding, JSONB columns for structured data; all app tables (except system/webhook) include `tenant_id`, `created_at`, `updated_at`. Timezone IST. IDs are `BIGINT` snowflakes or auto‑inc, Tenant IDs are UUID (VARCHAR). Attachments in S3 private with presigned access. Audit via `AUDIT_LOG` + per‑module notes below.

---

## 0) Keys, Indexing & Partition Guidelines
- **Tenant scoping:** Add composite indexes beginning with `(tenant_id, ...)` for all read paths.  
- **Uniqueness:**
  - `USER.phone` globally unique.  
  - `STUDENT.map_student_id` globally unique (prefix `STD-`).  
  - `STUDENT.student_uid` unique per tenant.  
  - One active `ROOM_ALLOCATION` per student → partial unique `(student_id) WHERE effective_to IS NULL` (emulated with trigger).  
  - `BOOKING` unique `(facility_id, start_at, end_at)` while `status IN (Active,Completed)`.  
  - `WEBHOOK_LOG.event_id` unique (idempotency).  
- **High‑volume tables** (`GATE_EVENT`, `PRODUCT_EVENT`, `AUDIT_LOG`): monthly partition by `occurred_at`/`happened_at`/`created_at` or use time‑based table sharding.  
- **Foreign keys:** Enforced where stable; for ultra‑hot paths (gate scans) consider FK off + app‑level integrity + nightly checks.  
- **Soft delete vs archive:** Students/Staff **not deleted** (use `archived` + `archived_at`). For content entities, optional `deleted_at` (soft delete) where UX requires undo.

---

## 1) Tenancy & Org
### TENANT
- **Fields:** `id, code, name, status(enum), suspended_at, suspended_reason, archived_at, subscription_plan, subscription_amount, subscription_starts_at, subscription_ends_at, payment_mode, payment_notes, addon_security, addon_sports, addon_laundry, settings(json), data(json), created_at, updated_at, deleted_at`  
- **Status:** `provisioning` → `active` → `suspended` → `archived` → `deleted` (soft delete).  
- **Notes:** Offline subscription tracking stored on tenant record (`subscription_*`, `payment_*`). `settings` holds feature flags (payments_s3, sms_events) and theming if ever needed. `deleted_at` used for soft delete with 30-day retention.

### CAMPUS
- **Fields:** `id, code, name, address(json), created_at, updated_at`  
- **Indexes:** `code` unique per tenant database (database-per-tenant).

### HOSTEL
- **Fields:** `id, campus_id, code, name, gender_mode, curfew_time, overnight_enabled, visiting_start, visiting_end, settings(json), created_at, updated_at`  
- **Indexes:** `(campus_id, code)` unique per tenant database.

### ROOM
- **Fields:** `id, hostel_id, block_code, floor_code, room_no, created_at, updated_at`  
- **Indexes:** Unique `(hostel_id, block_code, floor_code, room_no)`.

### BED
- **Fields:** `id, room_id, state, bed_code, created_at, updated_at`  
- **Indexes:** Unique `(room_id, bed_code)`; `(state)`.

---

## 2) Identity & Access
### USER
- **Fields:** `id, tenant_id, phone, name, email, kind, archived, archived_at, created_at, updated_at`  
- **Indexes:** `phone` unique; `(tenant_id, kind)`.

### ROLE
- **Fields:** `id, name`  
- **Seed:** SuperAdmin, CampusManager, Rector, Warden, HKSupervisor, RMSupervisor, Guard, LaundryManager, SportsManager, CollegeMgmt, Student.

### USER_ROLE
- **Fields:** `user_id, role_id`  
- **Constraint:** One phone = one role enforced in provisioning (service‑level).  

### USER_SCOPE
- **Fields:** `id, user_id, campus_id?, hostel_id?, facility_id?`  
- **Notes:** Scopes restrict data access in policies; for student, scope is implicit via `student_id`.

---

## 3) Students & Allocation
### STUDENT
- **Fields:** `id, user_id, map_student_id, student_uid, roll_no, program, year_of_study, admission_year, guardian(json), medical_notes(json), correspondence_address(json), created_at, updated_at`  
- **Privacy:** Medical notes encrypted at rest (DB) + access audited; never included in exports.  
- **Indexes:** `(tenant_id, student_uid)` unique; `(tenant_id, roll_no)` optional unique by college policy.

### ROOM_ALLOCATION
- **Fields:** `id, student_id, bed_id, effective_from(date), effective_to(date?), created_at, updated_at`  
- **Rules:** One active at a time; use DB trigger to prevent overlaps; transactionally move on reallocation.

### ROOM_ALLOCATION_AUDIT
- **Fields:** `id, allocation_id, action, actor_user_id, meta(json), created_at`  
- **Use:** Evidence for room changes and checkouts.

---

## 4) Passes, Gate & Attendance
### OUTPASS
- **Fields:** `id, tenant_id, student_id, hostel_id, reason, overnight, status, requested_at, decided_at?, valid_until, note, created_at, updated_at`  
- **Indexes:** `(tenant_id, hostel_id, status, requested_at)`; `(tenant_id, student_id, requested_at)`.

### GATE_EVENT
- **Fields:** `id, tenant_id, student_id, hostel_id, direction, method, occurred_at, offline_queued, meta(json), created_at, updated_at`  
- **Indexes:** `(tenant_id, hostel_id, occurred_at)`; `(tenant_id, student_id, occurred_at)`; `(occurred_at)` partition key.  
- **Notes:** `meta` stores device_id, app_version; server computes `late_return` insights elsewhere.

### ATTENDANCE_SESSION
- **Fields:** `id, tenant_id, hostel_id, session_date, open_time, close_time, status, created_at, updated_at`  
- **Indexes:** `(tenant_id, hostel_id, session_date)` unique.

### STUDENT_ATTENDANCE
- **Fields:** `id, tenant_id, session_id, student_id, mark, comment, marked_at, marked_by, created_at, updated_at`  
- **Indexes:** `(tenant_id, session_id, student_id)` unique.

### INCIDENT
- **Fields:** `id, tenant_id, hostel_id, type, student_id?, note, status, opened_by, opened_at, closed_by?, closed_at?, created_at, updated_at`  
- **Indexes:** `(tenant_id, hostel_id, type, opened_at)`; `(status)`.

---

## 5) Tickets & Checklists
### TICKET
- **Fields:** `id, tenant_id, hostel_id, category, status, created_by, assigned_to?, title, description, created_at, updated_at`  
- **Indexes:** `(tenant_id, hostel_id, category, status, updated_at)`.

### TICKET_COMMENT
- **Fields:** `id, ticket_id, user_id, comment, photo_url?, created_at, updated_at`  
- **Notes:** Photos in S3; AV scanned; EXIF stripped.

### CHECKLIST_TEMPLATE
- **Fields:** `id, tenant_id, role, shift, title, tasks(json), created_at, updated_at`  
- **Notes:** `tasks` is array of `{id,label,evidence:{comment,photo}}`.

### CHECKLIST_INSTANCE
- **Fields:** `id, tenant_id, template_id, staff_id, date, shift, status, created_at, updated_at`  
- **Indexes:** `(tenant_id, staff_id, date, shift)` unique for auto‑instances.

### CHECKLIST_ITEM
- **Fields:** `id, tenant_id, instance_id, task_id, done(bool), comment?, photo_url?, created_at, updated_at`  
- **Notes:** Photos S3; AV scan.

---

## 6) Laundry & Sports
### LAUNDRY_JOB
- **Fields:** `id, tenant_id, student_id, hostel_id, status, shirts, pants, jeans, others, total_weight_kg, bag_id, notes, verified_by?, ready_at?, completed_at?, created_at, updated_at`  
- **Indexes:** `(tenant_id, hostel_id, status, updated_at)`.

### FACILITY
- **Fields:** `id, tenant_id, hostel_id, name, open_time, close_time, created_at, updated_at`  
- **Indexes:** `(tenant_id, hostel_id, name)` unique.

### BOOKING
- **Fields:** `id, tenant_id, facility_id, student_id, start_at, end_at, status, created_at, updated_at`  
- **Indexes:** `(facility_id, start_at, end_at)` unique (active/completed); `(student_id, status)` to enforce one active upcoming.

---

## 7) Notices & Visitors
### NOTICE
- **Fields:** `id, tenant_id, hostel_id, audience, title, content, attachment_url?, start_at, end_at, created_at, updated_at`  
- **Indexes:** `(tenant_id, hostel_id, start_at, end_at)`.

### VISITOR_PRE_REG
- **Fields:** `id, tenant_id, hostel_id, student_id, guest_name, guest_phone, person_to_meet, visiting_date?, created_at, updated_at`

### VISITOR_LOG
- **Fields:** `id, tenant_id, hostel_id, prereg_id?, guest_name, guest_phone, decision, reason?, occurred_at, created_at, updated_at`

---

## 8) Payments & Webhooks
### PAYMENT_REQUEST
- **Fields:** `id, tenant_id, student_id, amount, note, due_at, status, razorpay_order_id?, marked_as_paid(bool), evidence_url?, paid_at?, created_at, updated_at`  
- **Indexes:** `(tenant_id, status, due_at)`; `(tenant_id, student_id, status)`.

### WEBHOOK_LOG
- **Fields:** `id, source, event_type, event_id, valid_signature, payload(json), received_at, created_at, updated_at`  
- **Indexes:** `event_id` unique.

---

## 9) Audit, Events & Exports
### AUDIT_LOG
- **Fields:** `id, tenant_id, user_id?, action, meta(json), created_at, updated_at`  
- **Examples:** `pii_reveal`, `approval`, `mark_as_paid`, `export_create`, `login`.

### PRODUCT_EVENT
- **Fields:** `id, tenant_id, campus_id?, hostel_id?, user_id?, role?, name, entity_type, entity_id, properties(json), happened_at, created_at, updated_at`  
- **Indexes:** `(tenant_id, hostel_id, name, happened_at)`, `(tenant_id, name, happened_at)`.

### EXPORT_JOB
- **Fields:** `id, tenant_id, type, filters(json), status, file_url?, created_at, updated_at`  
- **Indexes:** `(tenant_id, type, created_at)`.

---

## 10) Imports
### IMPORT_JOB
- **Fields:** `id, tenant_id, kind, filename, status, total_rows, error_rows, error_report_url?, created_at, updated_at`  
- **Indexes:** `(tenant_id, kind, created_at)`.

### IMPORT_ERROR
- **Fields:** `id, import_job_id, row_number, code, message, row_snapshot(json), created_at, updated_at`  
- **Indexes:** `(import_job_id, row_number)`.

### Tenant Impersonation Logs (Central)
- **Table:** `tenant_impersonation_logs`  
- **Purpose:** Audit Super Admin impersonation sessions (MASVS control).  
- **Fields:** `id, super_admin_id, tenant_id, impersonated_user_id, started_at, ended_at, ip_address, reason, created_at, updated_at`  
- **Indexes:** `(super_admin_id)`, `(tenant_id)`, `(started_at)`.  
- **Notes:** Only Super Admin can impersonate; reason required; UI banner shown; nested impersonation blocked; sessions expire when user stops.

---

## 11) Retention & Purge Policy
- **Audit logs:** 7 years.  
- **Out‑Pass, Tickets, Incidents, Gate events:** 3 years online; beyond 3y archive to S3 cold (parquet/CSV).  
- **Attachments (photos, receipts):** 1 year hot → lifecycle to cold.  
- **Exports:** 7 days auto‑purge.  
- **Imports:** CSVs & error files 7 days.  
- **Users:** Archived, not deleted; **Right‑to‑Erasure** available (hard delete with legal hold bypass only by Super Admin).

---

## 12) Data Quality Rules (sample)
- **Gender‑mode enforcement:** Join `ROOM → HOSTEL.gender_mode`; reject mismatches on allocation.  
- **Curfew window math:** Auto compute Attendance open/close; allow override by Campus Manager pre‑close.  
- **Leave derivation:** If `OUTPASS.status=Approved` and `overnight=true` or time overlaps session window → mark Leave.  
- **Payments:** `status=Paid` only via verified Razorpay webhook; `mark_as_paid` keeps `Unreconciled` flag; `paid_at` set at webhook time.  
- **Sports one‑active booking:** enforce at API via transactional check; DB unique with filtered index where available.

---

## 13) Sample Enumerations
- `gender_mode`: Male, Female, Coed  
- `bed.state`: Available, Occupied, Blocked  
- `outpass.reason`: Normal, Leave, Sick  
- `outpass.status`: Pending, Approved, Declined, Expired, Cancelled  
- `gate_event.direction`: OUT, IN  
- `gate_event.method`: QR, LIST, OTP, MANUAL, EMERGENCY  
- `attendance_session.status`: Open, Closed  
- `student_attendance.mark`: Present, Absent, Leave, Unmarked  
- `incident.type`: LateReturn, MissedAttendance, EmergencyExit, Security  
- `ticket.category`: Housekeeping, Maintenance, Laundry, Security, General, RoomChange  
- `ticket.status`: Open, InProgress, Resolved, Closed, Rejected  
- `laundry_job.status`: Requested, Processing, Ready, Completed, Cancelled  
- `booking.status`: Active, Cancelled, NoShow, Completed  
- `notice.audience`: Students, Staff, Both  
- `export_job.status`: Queued, Running, Ready, Failed  
- `import_job.kind`: students, room_allotments  
- `import_job.status`: DryRunOK, DryRunErrors, Committed, Failed

