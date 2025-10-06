# GapPatchPlan_v1.2.md

**Generated:** 2025-10-06T10:33:01+05:30

## Priority Gaps

### [P0] Tickets: Module not implemented (no migration, model, routes)

- **Owner:** api
- **Fix:** Create migration, model, policy, controller, tests
- **ETA:** M (~1d)

### [P0] Payments: S3 mode not implemented

- **Owner:** api
- **Fix:** Create payment_requests table, Razorpay integration, mark-as-paid flow
- **ETA:** L (~2d)

### [P1] Laundry: Limited test coverage

- **Owner:** api
- **Fix:** Add tests for status transitions, validation
- **ETA:** S (~0.5d)

### [P1] Sports: Limited test coverage

- **Owner:** api
- **Fix:** Add tests for booking rules, conflicts
- **ETA:** S (~0.5d)

### [P2] Security: Step-up OTP for sensitive actions not implemented

- **Owner:** api
- **Fix:** Add OTP verification middleware for approvals, mark-as-paid, exports
- **ETA:** M (~1d)

### [P2] Mobile: Offline queue visibility banner not implemented

- **Owner:** mobile
- **Fix:** Add pending sync counter badge in Guard app
- **ETA:** S (~0.5d)

## Go/No-Go Checklist

Based on PRD_v1.1 acceptance criteria:

- [ ] Onboarding wizard functional (Super Admin)
- [x] Imports (Students, Room Allotments) with dry-run
- [x] Room inventory & allocations
- [x] Out-Pass flow (Student → Rector approval)
- [x] Gate scanning (QR + search + offline queue)
- [x] Visitor pre-registration & approval
- [x] Attendance (auto-open/close, Warden marking)
- [x] Checklists (templates, auto-create, reminders, escalation)
- [ ] Tickets (CRUD, assignment, status transitions)
- [x] Laundry (basic flow, feature-flagged)
- [x] Sports (events, equipment loans, feature-flagged)
- [x] Notices (publish, schedule, target audience)
- [ ] Payments (S3 mode with Razorpay)
- [x] Dashboards (7 widgets)
- [x] Exports (async jobs, presigned URLs)
- [x] Policies (21 policies)
- [x] Test coverage (54 test files)
