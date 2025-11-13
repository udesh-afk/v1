# Campus Manager QA Plan (Nov 2025)

## 1. Scope Inventory

| Domain | PRD / UAT Reference | Filament Resource(s) | Notes |
| --- | --- | --- | --- |
| Dashboard widgets | PRD §4.2, UAT §2 | `N/A (internal Livewire widgets)` | Verify data freshness, tenant isolation |
| Students | PRD §4.3, UAT §3 | `StudentResource` | Filters (gender/status), read-only allocations |
| Rooms & Beds | PRD §4.3, UAT §3 | `RoomResource`, `HostelResource` | Post-activation locks, room capacity |
| Out-Passes | PRD §4.4, UAT §4 | `OutPassResource` | Approvals, filters, bulk actions |
| Attendance | PRD §4.5, UAT §5 | `AttendanceSessionResource` | Feature flag, roster lock, hostel scope |
| Tickets | PRD §4.6, UAT §6 | `TicketResource` | SLA, tenant isolation, comments |
| Notices | PRD §4.7, UAT §7 | `NoticeResource` | Publish workflow, attachments |
| Gate Entries | PRD §4.8, UAT §8 | `GateEntryResource` | Device linkage, audit |
| Guest Visits | PRD §4.9, UAT §9 | `GuestVisitResource` | Pre-registration, approvals |
| Laundry | PRD §4.10, UAT §10 | `LaundryRequestResource` | Status transitions |
| Sports | PRD §4.11, UAT §11 | `SportsFacilityResource`, `SportsEventResource` | Module flag, capacity |
| Facilities / Checklists | PRD §4.12, UAT §12 | `FacilityResource`, `ChecklistTemplateResource`, `ChecklistInstanceResource` | Module toggles |
| Imports | PRD §4.13, UAT §13 | `ImportJobResource` | Asynchronous job logs |
| Reports | PRD §4.14, UAT §14 | `CampusResource` (download actions) | Exports guarded by feature flag |

## 2. Existing Automated Coverage (as of Nov 10)

| Area | Tests | Coverage Notes |
| --- | --- | --- |
| Student/Room scope | `tests/Feature/CampusManager/CampusManagerResourcesTest` (Pest) | Basic listing, outpass filtering, feature flag asserts (currently failing) |
| CampusManager imports | `tests/Feature/Feature/Filament/Imports/**` | Covers import jobs (limited assertions) |
| Room resource | `tests/Feature/Feature/Filament/Room/CampusManagerRoomResourceTest` | Smoke coverage for filters/locks |
| Ticket flows | Mix of Campus/Super Admin tests (`tests/Feature/Tickets/**`) | Partial coverage, not Campus-specific |
| RLS policies | `tests/Feature/RLS/RLSVerificationTest` | Validates tenant isolation |
| Playwright smoke | `tests/e2e/helpers/campusManager.ts` helpers only | No full spec yet |

## 3. Gaps & Risks

1. **Dashboard widgets** — No automated assertions; relies on seeded metrics.
2. **Feature toggles** (`attendance`, `sports`, `laundry`, `gate_device_enforcement`) — Limited regression coverage.
3. **Workflow actions** — Approvals (outpass, guest visit), ticket SLA, laundry transitions missing.
4. **Checklists & facilities** — No tests; risk for regressions when modules disabled.
5. **Production parity** — No Campus Manager Playwright suite against prod; JS/DOM regressions possible.
6. **Seeds** — `TestingBaselineSeeder` lacks: multiple hostels, active outpasses, laundry requests, sports facilities, checklist templates.
7. **Factories** — OutPass factory missing `hostel_id`, Attendance session seeding fragile by timezone.

## 4. Action Plan

1. **Seed Hardening**
   - Enrich `TestingBaselineSeeder` with: second hostel, pending outpasses, attendance session, laundry requests, sports facility/event, guest visit, checklist template/instance.
   - Fix factories: `OutPassFactory` to default `hostel_id`, ensure `AttendanceSessionFactory` uses consistent tenant references.

2. **PHPUnit Enhancements**
   - Repair `CampusManagerResourcesTest` (tenancy context, feature flag assertions, component container usage).
   - Add dedicated Pest tests per module:
     - `tests/Feature/CampusManager/OutPassResourceTest`
     - `.../AttendanceResourceTest`
     - `.../TicketResourceTest`
     - `.../LaundryResourceTest`
     - `.../SportsResourceTest`
     - `.../NoticeResourceTest`
   - Focus on tenant isolation, feature flag gating, post-activation locks.

3. **Playwright E2E Suite**
   - Author `tests/e2e/campus-manager.full-flow.spec.ts` using existing helper.
   - Cover: login (OTP path), dashboard smoke, CRUD interactions across modules, export action, feature toggle checks.
   - Add DOM/console capture utilities (mirroring onboarding debug approach).

4. **Regression Pipeline**
   - Run full `php artisan test` once module-specific tests added.
   - Execute Playwright suite against staging & production; log results in `docs/UAT_Run_Report_2025_11_08.md`.
   - Track defects in `docs/UAT_Tracking_v1.3.csv`.

5. **Documentation & Hand-off**
   - Update `docs/qa/README.md` (create if missing) summarizing QA suites.
   - Add Campus Manager section to `docs/UAT_Checklist_v1.3.md` referencing automated coverage.
   - Publish runbook for running Playwright + seeds.

## 5. Immediate Next Steps

- [ ] Patch seed + factories (OutPass hostel_id, attendance session defaults).
- [ ] Fix current `CampusManagerResourcesTest` failures.
- [ ] Draft Playwright spec skeleton with login + dashboard validation.

