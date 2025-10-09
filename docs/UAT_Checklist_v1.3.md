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

- [ ] Super Admin can log in to `/admin`, then log out
- [ ] Campus Manager can log in to `/campus-manager`, then log out
- [ ] Rector reaches `/admin` (read-only)
- [ ] Unauthorized pages redirect to login
- [ ] Wrong password shows clear error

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
