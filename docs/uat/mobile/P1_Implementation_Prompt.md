# P1 Mobile Implementation Prompt

**Copy-paste this into Cursor to start P1 implementation:**

---

Act as a senior RN + Laravel engineer in this repo.

Create branch: feat/mobile-p1-core-roles

GOAL
Deliver minimal-but-usable mobile UX for Student, Warden, HK/RM Supervisors using existing APIs. Keep patches tiny and safe.

SCOPE
- No breaking API changes. RN screens only, plus tiny backend fixes if absolutely required (behind feature flags).
- Asia/Kolkata time; tenant-safe.
- Reuse existing Gate/Attendance/Tickets endpoints.

TASKS

A) Student mobile
1) Screens:
   - OutPassList.tsx (lists mine, today + history)
   - OutPassCreate.tsx (uses working POST /api/v1/outpasses)
   - NoticesList.tsx (GET /api/v1/notices?active_only=true)
2) Store/actions in src/store/student.ts
3) Add nav entries + smoke tests (jest)
4) Docs: docs/uat/mobile/student.md (flows + curl)

B) Warden mobile (Attendance)
1) Screens:
   - AttendanceSessionToday.tsx (GET /api/v1/attendance/session/today)
   - RoomRoster.tsx (GET /api/v1/attendance/sessions/{id}/rooms/{room})
   - Mark actions (POST mark; Submit room)
2) Store: src/store/warden.ts
3) Jest smoke tests; docs/uat/mobile/warden.md

C) Supervisors (HK & RM) mobile (Tickets)
1) Screens:
   - TicketQueue.tsx (GET /api/v1/tickets?assignee=me&status=open|in_progress)
   - TicketDetail.tsx: show details, add comment, change status, assign to self
2) Store: src/store/supervisor.ts
3) Jest smoke tests; docs/uat/mobile/supervisors.md

D) Tiny backend guardrails (only if needed)
- Feature flags in config/features.php for new mobile menu exposure
- Ensure CORS/Sanctum config OK for mobile

E) Demo data alignment
- Ensure make demo seeds:
  - 4 student out-passes (today) owned by passworded students
  - 1 attendance session open with 2 rooms partially marked
  - 6 tickets assigned/unassigned to HK/RM supervisors

ACCEPTANCE
- yarn test (mobile) passes new smoke tests
- make demo works; new screens usable end-to-end with seeded creds
- Add docs/uat/mobile/P1_CoreRoles_Report.md with curl samples

COMMIT
feat(mobile-p1): student/warden/supervisor minimal UX + seeds + tests

---

**Current Status:** P0 complete ✅ | P1 ready to start 🚀
