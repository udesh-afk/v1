# MAP-HMS v1.0 — PRD Progress Snapshot (27-Sep-2025)

**Context:** Running status against `PRD_v1.1.md`. Scope reflects code merged in mono-repo (Laravel API + Filament admin + RN mobile). Feature flags default OFF unless noted.

| Module / Section | Status | Coverage Highlights | Gaps / Next Steps |
| --- | --- | --- | --- |
| **3. Tenancy & Roles** | ✅ Base | Tenant isolation enforced in models/policies; `spatie/laravel-permission` seeded for Rector/Campus Manager; Sanctum auth+scopes active. | Add Campus/Hostel scope enforcement helpers; audit logs pending. |
| **4.1 Onboarding** | ⚠️ Partial | Tenants/Campuses/Hostels API read endpoints in place; factories for seeding. | Wizard UX, staff provisioning, add-on toggles, ready checks not built. |
| **4.2 Imports** | ⚠️ Planned | Import job schema in Data Dictionary only. | Build CSV dry-run/commit flows, validation, error CSV, activation SMS. |
| **4.3 Rooms & Allocation** | ✅ API + Tests | Room/Beds CRUD, allocations, policies, RFC7807 validation, Pest coverage for lifecycle. | Filament views, audit log, mobile read-out and change request UI. |
| **4.4 Out-Pass / Leave** | ✅ Core | Endpoints for request/approve/cancel; exports job; policies/tests; mobile list/create. | Auto-expiry job, timeline UI polish, Rector web dashboards. |
| **4.5 Gate (Security)** | 💤 Not Started | — | Needs device auth, offline queue, gate API, security add-on gating. |
| **4.6 Attendance** | 💤 Not Started | — | Attendance sessions, mark flows, incidents pipeline outstanding. |
| **4.7 Tickets & Checklists** | 💤 Not Started | — | Awaiting schema, workflows, notifications. |
| **4.8 Laundry / 4.9 Sports** | 💤 Not Started | — | Feature-flagged add-ons to scope later. |
| **4.10 Notices** | 💤 Not Started | — | Web/mobile broadcast module pending. |
| **4.11 Payments (S3)** | 💤 Not Started | — | Razorpay order integration, mark-as-paid, reconciliations. |
| **5. Non-Functional** | ⚠️ In Progress | Auth, validation, logging guardrails honoured; tests via Pest & jest. | Performance budgets, monitoring, offline strategy (mobile) still to implement. |

## Recent Milestones

- **Rooms & Allocation**: Added migrations, models, controller, policies; tenant-aware validation; prevention of blocked/occupied bed double-booking; Pest suite (`RoomAllocationTest`).
- **Auth & Roles**: Login policy enforces Student-only mobile login; seeder grants `room.allocation.manage|view` permissions.
- **Mobile**: OutPass flows wired (list/create). RN state store exists; offline queue still TODO.
- **Imports**: Student CSV dry-run validation (headers, required fields, duplicates, phone/gender format). Commit path queues processing job. Room allotment dry-run covers students/beds/blocked periods; commit queues `ProcessRoomAllotmentImportJob` and updates allocation metrics.

## High-Risk Gaps

1. **Onboarding Wizard**: Without tenant setup automation, Go-Live blocked.
2. **Imports**: CSV pipeline critical for pilot; absence stalls data bootstrapping.
3. **Gate & Attendance**: Core guard/warden functionality missing; must start next sprint per PRD priorities.
4. **Observability**: Sentry/CloudWatch wiring pending; add before staging.

## Next Sprint Suggestions

1. Ship **campus manager Filament** pages for Rooms & Allocation (filters, actions per rules). 
2. Implement **Import (Students + RoomAllotments) dry-run/commit** backend + minimal web UI. 
3. Begin **Gate module MVP**: API endpoints + offline queue skeleton, feature flag toggles. 
4. Draft **progress delta note** for Stakeholder weekly (link this doc + tests evidence).

_Owner: MAP Co-Pilot • Generated: 27-Sep-2025_ 

