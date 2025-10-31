# 🎯 Staff App - UAT Readiness Implementation Plan

**Project:** MAP HMS Staff Mobile App  
**Date:** October 29, 2025  
**Current UAT Pass Rate:** 2/8 roles (25%)  
**Target UAT Pass Rate:** 8/8 roles (100%)  
**Estimated Total Effort:** 18-22 days  

---

## 📊 CURRENT STATE SUMMARY

| Role | Screens | Backend | UAT Status | Priority |
|------|---------|---------|------------|----------|
| Campus Manager | ✅ 2 | ✅ Complete | ✅ **PASS** | Low (already ready) |
| Rector | ✅ 2 | ✅ Complete | ✅ **PASS** | Low (already ready) |
| Warden | ✅ 6 | ✅ Complete | ⚠️ **CONDITIONAL** | **HIGH** |
| Guard | ⚠️ 3 | ⚠️ Partial | ❌ **FAIL** | **CRITICAL** |
| HK Supervisor | ⚠️ 1 | ✅ Complete | ❌ **FAIL** | **HIGH** |
| RM Supervisor | ⚠️ 1 | ✅ Complete | ❌ **FAIL** | **HIGH** |
| Laundry Manager | ⚠️ 1 | ⚠️ OFF | ℹ️ **N/A** | Low (addon) |
| Sports Manager | ✅ 2 | ⚠️ Partial | ⚠️ **CONDITIONAL** | Medium |

**Critical Gaps:**
- ❌ Offline-first functionality (Guard + Warden) - **BLOCKING**
- ❌ Guard role missing 5 PRD features - **BLOCKING**
- ❌ Supervisors missing workflow screens - **BLOCKING**

---

## 🎯 IMPLEMENTATION PHASES

### **PHASE 1: CRITICAL BLOCKERS** 🔴 (7-9 days)
*Goal: Unblock Guard and Warden for UAT*

#### **1.1 Offline Queue Foundation** ⚡ **P0 - CRITICAL**
**Effort:** 3 days  
**Roles:** Guard, Warden  
**PRD:** US-WAR-01 (offline-first sync), US-GRD-01 (offline exit ≤24h cache)

**Tasks:**
- [ ] **Backend: Offline Queue Service**
  - Create `api/app/Services/OfflineQueueService.php`
  - Store offline actions with timestamps
  - Sync endpoint: `POST /v1/offline/sync` (batch upload)
  - Conflict resolution: last-write-wins with audit
  
- [ ] **Mobile: Offline Storage**
  - Create `mobile/src/services/offline-queue.service.ts`
  - Use AsyncStorage for queue persistence
  - Background sync with expo-background-fetch
  - Connection status detector
  
- [ ] **Mobile: Offline UI Components**
  - Create `mobile/src/components/OfflineIndicator.tsx` (banner)
  - Queue status badge (e.g., "3 pending actions")
  - Manual sync button

**Acceptance Criteria:**
- ✅ Guard can record gate OUT/IN offline
- ✅ Warden can mark attendance offline
- ✅ Actions queued in AsyncStorage
- ✅ Auto-sync when network restored
- ✅ UI shows offline status + pending count
- ✅ Sync conflicts logged with audit trail

**Files to Create:**
```
api/app/Services/OfflineQueueService.php
api/app/Http/Controllers/Api/V1/OfflineController.php
api/routes/api/offline.php
mobile/src/services/offline-queue.service.ts
mobile/src/components/OfflineIndicator.tsx
mobile/src/hooks/useOfflineQueue.ts
```

---

#### **1.2 Guard - Emergency Exit Flow** ⚡ **P0 - CRITICAL**
**Effort:** 1.5 days  
**PRD:** US-GRD-01 (Emergency Exit with note)

**Tasks:**
- [ ] **Mobile: Emergency Exit UI**
  - Add "Emergency Exit" button to `GuardDashboard.tsx`
  - Create modal with:
    - Student search/QR scan
    - Required note field (min 10 chars)
    - Confirmation dialog
  - Show confirmation with "Rector may convert to Approved Leave within 24h"

- [ ] **Backend: Emergency Exit Endpoint**
  - `POST /v1/gate/emergency-exit`
  - Create OutPass with status `emergency_exit`
  - Require `note` field (validation)
  - Send notification to Rector
  - Audit log with guard details

**Acceptance Criteria:**
- ✅ Guard can initiate emergency exit
- ✅ Note is required (min 10 chars)
- ✅ OutPass created with `emergency_exit` status
- ✅ Rector receives notification
- ✅ Rector can convert within 24h (web or mobile)

**Files to Modify/Create:**
```
mobile/src/screens/staff/GuardDashboard.tsx
mobile/src/components/guard/EmergencyExitModal.tsx
api/app/Http/Controllers/Api/V1/Staff/GuardController.php
api/routes/api/guard.php
```

---

#### **1.3 Guard - Visitor Window Management** ⚡ **P0 - CRITICAL**
**Effort:** 1.5 days  
**PRD:** US-GRD-02 (Allow/deny by visiting hours)

**Tasks:**
- [ ] **Mobile: Visitor Screen**
  - Create `mobile/src/screens/staff/GuardVisitorManagementScreen.tsx`
  - Show visiting hours window (e.g., 16:00-19:00)
  - Current status: "Window Open" / "Window Closed"
  - List today's visitors with allow/deny actions
  - Filter: All / Allowed / Denied

- [ ] **Backend: Visitor Endpoints**
  - `GET /v1/gate/visitors/today` - List visitors
  - `POST /v1/gate/visitors/{id}/allow` - Allow entry
  - `POST /v1/gate/visitors/{id}/deny` - Deny entry
  - Auto-deny outside window with error message
  - Store decision log

**Acceptance Criteria:**
- ✅ Guard sees visiting hours window
- ✅ Can allow/deny visitors
- ✅ Auto-deny outside window
- ✅ Visitor list shows all today's attempts
- ✅ Decision logged with timestamp

**Files to Create:**
```
mobile/src/screens/staff/GuardVisitorManagementScreen.tsx
mobile/src/types/visitor.types.ts
api/app/Http/Controllers/Api/V1/Staff/VisitorController.php
api/routes/api/visitor.php
```

---

#### **1.4 Guard - Security Incident Creation** ⚡ **P0 - CRITICAL**
**Effort:** 1 day  
**PRD:** US-GRD-03 (Create incident with photos)

**Tasks:**
- [ ] **Mobile: Incident Screen**
  - Create `mobile/src/screens/staff/SecurityIncidentScreen.tsx`
  - Form fields:
    - Title (required)
    - Description (required, textarea)
    - Severity (low/medium/high/critical)
    - Location (hostel/gate/common area)
    - Photos (up to 3, optional)
  - Photo upload via react-native-image-picker
  - Submit → Success confirmation

- [ ] **Backend: Incident Endpoints**
  - `GET /v1/security/incidents` - List incidents
  - `POST /v1/security/incidents` - Create new
  - Handle photo uploads via S3 presigned URLs
  - Notify Campus Manager + Rector

**Acceptance Criteria:**
- ✅ Guard can create security incident
- ✅ Can attach up to 3 photos
- ✅ Photos upload to S3
- ✅ Text-only submission allowed if photo upload fails
- ✅ Campus Manager + Rector notified

**Files to Create:**
```
mobile/src/screens/staff/SecurityIncidentScreen.tsx
mobile/src/components/guard/PhotoUploader.tsx
api/app/Models/SecurityIncident.php
api/app/Http/Controllers/Api/V1/SecurityIncidentController.php
api/database/migrations/2025_10_29_create_security_incidents_table.php
```

---

#### **1.5 Warden - Unmarked Student Tracking** ⚡ **P0 - HIGH**
**Effort:** 1 day  
**PRD:** US-WAR-01 (Unmarked tracked)

**Tasks:**
- [ ] **Mobile: Attendance Detail Screen Enhancement**
  - Update `WardenAttendanceDetailScreen.tsx`
  - Add "Unmarked" chip/badge (yellow) for students not marked
  - Show unmarked count at top: "5 unmarked out of 30"
  - Filter buttons: All / Present / Absent / Leave / Unmarked
  - Warning before submit: "5 students unmarked. Continue?"

- [ ] **Backend: Unmarked Tracking**
  - `GET /v1/attendance/unmarked` - List unmarked students
  - Session close with unmarked → auto-create "Missed Attendance" incident
  - Warden can close incident with note

**Acceptance Criteria:**
- ✅ Warden sees unmarked student count
- ✅ Unmarked students visually highlighted
- ✅ Filter to show only unmarked
- ✅ Warning before submit if unmarked exist
- ✅ Incident auto-created on session close with unmarked

**Files to Modify:**
```
mobile/src/screens/staff/WardenAttendanceDetailScreen.tsx
mobile/src/screens/staff/WardenAttendanceRoomsScreen.tsx
api/app/Http/Controllers/Api/V1/AttendanceController.php
```

---

### **PHASE 2: WORKFLOW SCREENS** 🟡 (5-6 days)
*Goal: Complete Supervisor workflows*

#### **2.1 Supervisor - Ticket Management Screens** ⚡ **P0 - HIGH**
**Effort:** 3 days  
**PRD:** US-SUP-02 (Ticket lifecycle management)

**Tasks:**
- [ ] **Mobile: Ticket List Screen**
  - Create `mobile/src/screens/staff/SupervisorTicketsScreen.tsx`
  - List tickets with filters:
    - Status: All / Open / In-Progress / Resolved / Closed
    - Category: Housekeeping / Maintenance / Security / General
  - Each ticket shows: Title, Description, Status, Priority, Created Date
  - Pull-to-refresh, infinite scroll

- [ ] **Mobile: Ticket Detail Screen**
  - Create `mobile/src/screens/staff/SupervisorTicketDetailScreen.tsx`
  - Full ticket details
  - Status update buttons (Open → In-Progress → Resolved → Closed)
  - Assign to self button
  - Add comment section
  - Photo gallery (existing photos)
  - Add new photo button

- [ ] **Mobile: Create Ticket Screen**
  - Create `mobile/src/screens/staff/SupervisorCreateTicketScreen.tsx`
  - Form: Title, Description, Category, Priority
  - Photo upload (up to 3 photos)
  - Submit → Back to list

- [ ] **Backend: Ticket Endpoints Enhancement**
  - `PATCH /v1/tickets/{id}/status` - Update status
  - `POST /v1/tickets/{id}/assign` - Self-assign
  - `POST /v1/tickets/{id}/comments` - Add comment
  - Validation: Cannot close without resolving first
  - RM Supervisor: Add "Parts Cost" field

**Acceptance Criteria:**
- ✅ Supervisors can view all tickets
- ✅ Can filter by status and category
- ✅ Can self-assign tickets
- ✅ Can update ticket status (Open → In-Progress → Resolved → Closed)
- ✅ Can add comments
- ✅ Can add photos
- ✅ RM Supervisor sees "Parts Cost" field
- ✅ Validation: Close blocked without Resolve

**Files to Create:**
```
mobile/src/screens/staff/SupervisorTicketsScreen.tsx
mobile/src/screens/staff/SupervisorTicketDetailScreen.tsx
mobile/src/screens/staff/SupervisorCreateTicketScreen.tsx
mobile/src/components/supervisor/TicketCard.tsx
mobile/src/components/supervisor/TicketStatusUpdater.tsx
api/app/Http/Controllers/Api/V1/TicketController.php (enhance)
```

---

#### **2.2 Supervisor - Checklist Workflow** ⚡ **P1 - HIGH**
**Effort:** 2 days  
**PRD:** US-SUP-01 (Daily checklists with reminders)

**Tasks:**
- [ ] **Mobile: Checklist Screen Enhancement**
  - Update `HKSupervisorDashboard.tsx` / `RMSupervisorDashboard.tsx`
  - Add "Today's Checklist" section
  - Show checklist status: Pending / In-Progress / Submitted / Approved
  - "Start Checklist" button if pending
  - Navigate to checklist detail screen

- [ ] **Mobile: Checklist Detail Screen**
  - Create `mobile/src/screens/staff/SupervisorChecklistDetailScreen.tsx`
  - List checklist items with checkboxes
  - Notes field for each item
  - Mark item done/pending
  - "Submit Checklist" button (all items must be marked)
  - Confirmation: "Submit for manager approval?"

- [ ] **Backend: Checklist Endpoints**
  - `GET /v1/checklists/today` - Today's checklist instance
  - `PATCH /v1/checklists/{id}/items/{itemId}` - Update item state
  - `POST /v1/checklists/{id}/submit` - Submit for approval
  - Auto-create daily instances (via cron)
  - Reminders: T-60 min, T-15 min (push notifications)
  - Escalation: T+60 min (notify manager)

- [ ] **Push Notifications for Reminders**
  - Create `api/app/Jobs/SendChecklistReminder.php`
  - Schedule via Laravel scheduler
  - Send to assigned supervisor's device
  - Content: "Checklist due in 60 minutes"

**Acceptance Criteria:**
- ✅ Supervisors see today's checklist
- ✅ Can mark items done with notes
- ✅ Cannot submit unless all items marked
- ✅ Submit sends for manager approval
- ✅ Reminders sent at T-60 and T-15
- ✅ Escalation at T+60 if not submitted
- ✅ Manager can approve/send-back (web)

**Files to Create:**
```
mobile/src/screens/staff/SupervisorChecklistDetailScreen.tsx
mobile/src/components/supervisor/ChecklistItemRow.tsx
api/app/Jobs/SendChecklistReminder.php
api/app/Http/Controllers/Api/V1/ChecklistController.php (enhance)
```

---

### **PHASE 3: UX ENHANCEMENTS** 🟢 (3-4 days)
*Goal: Polish existing screens to PRD standards*

#### **3.1 Warden - Leave Auto-Derivation Visual** ⚡ **P1 - MEDIUM**
**Effort:** 0.5 days  
**PRD:** US-WAR-01 (Leave read-only from outpasses)

**Tasks:**
- [ ] **Mobile: Attendance Detail Visual Enhancement**
  - Update `WardenAttendanceDetailScreen.tsx`
  - Students with approved outpass show:
    - "On Leave" badge (blue, read-only)
    - Lock icon (cannot change)
    - Tooltip: "Auto-derived from approved gate pass"
  - Fetch outpass data on screen load
  - Match student with approved outpass for today

**Acceptance Criteria:**
- ✅ Students with approved outpass auto-marked "On Leave"
- ✅ Leave badge is read-only (grayed out, locked)
- ✅ Visual indicator (lock icon + blue badge)
- ✅ Tooltip explains auto-derivation

**Files to Modify:**
```
mobile/src/screens/staff/WardenAttendanceDetailScreen.tsx
mobile/src/components/warden/AttendanceStudentRow.tsx
```

---

#### **3.2 Warden - Submit Room Validation** ⚡ **P1 - MEDIUM**
**Effort:** 0.5 days  
**PRD:** US-WAR-01 (Submit Room when all marked)

**Tasks:**
- [ ] **Mobile: Submit Validation Logic**
  - Update `WardenAttendanceDetailScreen.tsx`
  - Check: All students marked (Present/Absent/Leave)?
  - If not: Show error: "Cannot submit. 3 students unmarked."
  - If yes: Show success: "Room A-101 submitted successfully"
  - Backend validation on submit endpoint

**Acceptance Criteria:**
- ✅ Submit blocked if any student unmarked
- ✅ Error message shows count of unmarked
- ✅ Success message after valid submit
- ✅ Backend validates all marked

**Files to Modify:**
```
mobile/src/screens/staff/WardenAttendanceDetailScreen.tsx
api/app/Http/Controllers/Api/V1/AttendanceController.php
```

---

#### **3.3 PII Reveal Audit Trail** ⚡ **P2 - MEDIUM**
**Effort:** 1 day  
**PRD:** US-WAR-02, US-REC-02 (Tap-to-reveal PII with audit)

**Tasks:**
- [ ] **Mobile: PII Reveal Component**
  - Create `mobile/src/components/shared/RevealablePII.tsx`
  - Props: `value` (phone/guardian), `fieldName`, `studentId`
  - Masked by default: "••• ••• ••98"
  - Tap to reveal → Show OTP modal
  - After OTP: Show full value, log audit

- [ ] **Backend: PII Reveal Audit**
  - Create `api/app/Models/PiiRevealLog.php`
  - Migration: `pii_reveal_logs` table
    - `user_id`, `student_id`, `field_name`, `revealed_at`, `ip_address`
  - Endpoint: `POST /v1/audit/pii-reveal`
  - Store in audit log

**Acceptance Criteria:**
- ✅ Phone/guardian masked by default
- ✅ Tap-to-reveal requires OTP
- ✅ Reveal logged with user, student, field, timestamp
- ✅ Audit trail viewable (web admin)

**Files to Create:**
```
mobile/src/components/shared/RevealablePII.tsx
api/app/Models/PiiRevealLog.php
api/app/Http/Controllers/Api/V1/AuditController.php
api/database/migrations/2025_10_29_create_pii_reveal_logs_table.php
```

---

#### **3.4 Rector - Bulk Approval** ⚡ **P2 - MEDIUM**
**Effort:** 1.5 days  
**PRD:** US-REC-01 (Bulk actions with step-up OTP)

**Tasks:**
- [ ] **Mobile: Bulk Approval UI**
  - Update `RectorDashboard.tsx` and `GatePassApprovalScreen.tsx`
  - Add checkbox to each gate pass
  - "Select All" button
  - "Approve Selected (5)" button
  - Step-up OTP required once for batch
  - Confirmation: "Approve 5 gate passes?"

- [ ] **Backend: Bulk Approval Endpoint**
  - `POST /v1/rector/approvals/bulk`
  - Accept array of `outpass_ids`
  - Validate step-up OTP token
  - Process all in transaction
  - Partial success handling (log failures)
  - Return: `{ approved: 5, failed: 0, errors: [] }`

**Acceptance Criteria:**
- ✅ Rector can select multiple gate passes
- ✅ Bulk approve with single step-up OTP
- ✅ All approved in single transaction
- ✅ Partial failures logged
- ✅ Success message: "5 gate passes approved"

**Files to Modify/Create:**
```
mobile/src/screens/staff/RectorDashboard.tsx
mobile/src/screens/staff/GatePassApprovalScreen.tsx
api/app/Http/Controllers/Api/V1/Rector/ApprovalController.php
```

---

### **PHASE 4: ADDON FEATURES** 🔵 (3-4 days)
*Goal: Complete feature-flagged modules*

#### **4.1 Sports Manager - Blockout Management** ⚡ **P2 - MEDIUM**
**Effort:** 1.5 days  
**PRD:** US-SPM-01 (Create blockouts)

**Tasks:**
- [ ] **Mobile: Blockout Screen**
  - Create `mobile/src/screens/staff/SportsBlockoutScreen.tsx`
  - Form: Facility, Start Date/Time, End Date/Time, Reason
  - List existing blockouts
  - Delete blockout button

- [ ] **Backend: Blockout Endpoints**
  - `GET /v1/sports/blockouts` - List blockouts
  - `POST /v1/sports/blockouts` - Create
  - `DELETE /v1/sports/blockouts/{id}` - Remove
  - Validation: Overlapping blockouts merged
  - Prevent bookings during blockout window

**Acceptance Criteria:**
- ✅ Sports Manager can create blockouts
- ✅ Bookings prevented during blockout
- ✅ Overlapping blockouts auto-merged
- ✅ Can delete blockout

**Files to Create:**
```
mobile/src/screens/staff/SportsBlockoutScreen.tsx
api/app/Models/SportsBlockout.php
api/app/Http/Controllers/Api/V1/SportsBlockoutController.php
```

---

#### **4.2 Sports Manager - No-Show Alerts** ⚡ **P3 - LOW**
**Effort:** 1 day  
**PRD:** US-SPM-02 (Alerts for no-shows > 15m)

**Tasks:**
- [ ] **Backend: No-Show Detection Job**
  - Create `api/app/Jobs/DetectNoShows.php`
  - Run every 15 minutes (cron)
  - Find bookings where slot_start + 15m < now AND student not checked-in
  - Mark as `no_show`
  - Send push notification to Sports Manager

- [ ] **Mobile: No-Show Alerts**
  - Update `SportsManagerDashboard.tsx`
  - "No-Shows Today" stat card
  - Push notification opens no-show list

**Acceptance Criteria:**
- ✅ Auto-detect no-shows after 15 minutes
- ✅ Sports Manager receives push notification
- ✅ Dashboard shows no-show count
- ✅ Can view no-show list

**Files to Create:**
```
api/app/Jobs/DetectNoShows.php
api/database/migrations/2025_10_29_add_no_show_to_bookings.php
```

---

#### **4.3 Laundry Manager - Full Workflow** ⚡ **P3 - LOW (ADDON)**
**Effort:** 2 days  
**PRD:** US-LAU-01 (Full laundry lifecycle)

**Tasks:**
- [ ] Enable laundry feature flag
- [ ] **Mobile: Laundry Screens**
  - Create `LaundryRequestListScreen.tsx`
  - Create `LaundryCreateJobScreen.tsx`
  - Create `LaundryHandoverScreen.tsx`
  - Student search, counts/weight inputs
  - Status updates: Requested → Processing → Ready → Completed

- [ ] **Backend: Laundry Endpoints**
  - `GET /v1/laundry/jobs` - List jobs
  - `POST /v1/laundry/jobs` - Create
  - `PATCH /v1/laundry/jobs/{id}/status` - Update status
  - `POST /v1/laundry/jobs/{id}/handover` - Manual verify
  - Ready → Push notification to student

**Acceptance Criteria:**
- ✅ Fast student search
- ✅ Create job with counts & weight
- ✅ Mark ready → Student push notification
- ✅ Manual verify on handover
- ✅ Completed removes from active list

**Files to Create:**
```
mobile/src/screens/staff/LaundryRequestListScreen.tsx
mobile/src/screens/staff/LaundryCreateJobScreen.tsx
mobile/src/screens/staff/LaundryHandoverScreen.tsx
api/app/Http/Controllers/Api/V1/LaundryController.php (enhance)
```

---

## 📅 TIMELINE & MILESTONES

### **Sprint 1: Week 1 (Nov 4-8)**
- ✅ Phase 1.1: Offline Queue (3 days) - **END-TO-END**
- ✅ Phase 1.2: Guard Emergency Exit (1.5 days)
- ✅ Phase 1.3: Guard Visitor Window (1.5 days)

**Milestone 1:** Guard offline-capable, Emergency + Visitor flows working

---

### **Sprint 2: Week 2 (Nov 11-15)**
- ✅ Phase 1.4: Guard Security Incident (1 day)
- ✅ Phase 1.5: Warden Unmarked Tracking (1 day)
- ✅ Phase 2.1: Supervisor Ticket Screens (3 days)

**Milestone 2:** Guard UAT-ready, Warden enhanced, Supervisors have ticket management

---

### **Sprint 3: Week 3 (Nov 18-22)**
- ✅ Phase 2.2: Supervisor Checklist Workflow (2 days)
- ✅ Phase 3.1: Warden Leave Visual (0.5 days)
- ✅ Phase 3.2: Warden Submit Validation (0.5 days)
- ✅ Phase 3.3: PII Audit Trail (1 day)
- ✅ Phase 3.4: Rector Bulk Approval (1.5 days)

**Milestone 3:** All 6 core roles UAT-ready (Campus Manager, Rector, Warden, Guard, HK Supervisor, RM Supervisor)

---

### **Sprint 4: Week 4 (Nov 25-29) - OPTIONAL**
- ✅ Phase 4.1: Sports Blockouts (1.5 days)
- ✅ Phase 4.2: Sports No-Show Alerts (1 day)
- ✅ Phase 4.3: Laundry Workflow (2 days) - **IF NEEDED**

**Milestone 4:** All 8 roles UAT-ready (including addon features)

---

## 🎯 SUCCESS METRICS

### **Phase 1 Complete (Critical Blockers):**
- ✅ Guard UAT Pass Rate: 60% → 95%
- ✅ Warden UAT Pass Rate: 85% → 100%
- ✅ Offline queue functional for 2 roles

### **Phase 2 Complete (Workflows):**
- ✅ HK Supervisor UAT Pass Rate: 60% → 95%
- ✅ RM Supervisor UAT Pass Rate: 60% → 95%
- ✅ Ticket lifecycle complete

### **Phase 3 Complete (UX Polish):**
- ✅ All 6 core roles: 100% UAT ready
- ✅ PII audit trail implemented
- ✅ Bulk approval working

### **Phase 4 Complete (Addons):**
- ✅ Sports Manager: 70% → 100%
- ✅ Laundry Manager: 10% → 90% (if enabled)

---

## 📊 EFFORT BREAKDOWN

| Phase | Tasks | Days | Developer Days |
|-------|-------|------|----------------|
| Phase 1 (Critical) | 5 tasks | 7-9 days | 7-9 days |
| Phase 2 (Workflows) | 2 tasks | 5-6 days | 5-6 days |
| Phase 3 (UX Polish) | 4 tasks | 3-4 days | 3-4 days |
| Phase 4 (Addons) | 3 tasks | 3-4 days | 3-4 days (optional) |
| **TOTAL** | **14 tasks** | **18-23 days** | **18-23 days** |

**With 2 developers:** ~9-12 calendar days  
**With 1 developer:** ~18-23 calendar days

---

## 🚀 QUICK START

### **Immediate Action Items (Today):**
1. ✅ Review and approve this plan
2. ✅ Set up GitHub project board with these tasks
3. ✅ Create feature branches: `feature/offline-queue`, `feature/guard-workflows`, etc.
4. ✅ Assign Phase 1.1 (Offline Queue) to developer(s)
5. ✅ Set up test data: Run `StaffTestDataSeeder`
6. ✅ Kick off Sprint 1

### **Daily Standup Questions:**
- What did you complete yesterday?
- What are you working on today?
- Any blockers?
- Are we on track for Milestone 1?

### **Definition of Done (Each Task):**
- ✅ Code implemented and tested locally
- ✅ Linter errors resolved
- ✅ Backend API documented
- ✅ Test data available in seeder
- ✅ Acceptance criteria met
- ✅ PR reviewed and merged
- ✅ Deployed to AWS
- ✅ Manual UAT testing passed

---

## 📝 TESTING STRATEGY

### **Unit Tests (Optional but Recommended):**
- Offline queue service
- Emergency exit validation
- PII reveal audit logging
- Bulk approval transaction

### **Integration Tests:**
- Offline sync with backend
- Ticket lifecycle (create → assign → resolve → close)
- Checklist reminder jobs

### **UAT Testing (Per Role):**
- Create UAT test plan per role
- Test with real devices (iOS + Android)
- Offline mode testing (airplane mode)
- Performance testing (sync with 50+ queued items)

### **Maestro Tests:**
- Create Maestro flows for each critical path
- Guard offline → online sync
- Warden attendance → submit room
- Supervisor ticket lifecycle

---

## 🎯 RISK MANAGEMENT

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Offline queue complexity | High | High | Start early, allocate 3 days, thorough testing |
| Photo upload failures | Medium | Medium | Graceful fallback, allow text-only submissions |
| Backend API changes breaking mobile | Medium | High | API versioning, backward compatibility |
| Push notification delivery | Medium | Medium | Fallback to in-app polling, retry logic |
| Conflict resolution logic | High | High | Document clearly, last-write-wins with audit |
| Scope creep (addons) | Medium | Low | Phase 4 is optional, can defer |

---

## ✅ DEPENDENCIES

### **External Dependencies:**
- ✅ Push notification service (FCM/APNs) - Already configured
- ✅ S3 for photo uploads - Already configured
- ✅ Background task scheduler (cron) - Laravel scheduler
- ✅ AsyncStorage - React Native built-in

### **Internal Dependencies:**
- ✅ Backend: All APIs documented
- ✅ Mobile: All screens scaffolded
- ✅ Test data: Seeders ready
- ✅ AWS: Deployment pipeline working

---

## 📞 CONTACTS & SUPPORT

**Questions during implementation?**
- PRD clarifications: Check `user_stories_v_1_1.md` + `prd_v_1_1.md`
- Backend API docs: `docs/api/` or Laravel routes
- Mobile components: `mobile/src/components/`
- Test data: Run `php artisan db:seed --class=StaffTestDataSeeder`

---

## 🎉 FINAL NOTE

**This plan is aggressive but achievable.** Phase 1 is critical and must be completed first. Phases 2-3 can run in parallel if you have 2 developers. Phase 4 is optional and can be deferred if you need to launch faster.

**Estimated UAT-ready date:**
- **Phase 1 only (Guard + Warden):** ~2 weeks
- **Phases 1-3 (All 6 core roles):** ~4 weeks
- **All phases (including addons):** ~5-6 weeks

**Let's build this! 🚀**

---

**Document Version:** 1.0  
**Last Updated:** October 29, 2025  
**Status:** Ready for Implementation

