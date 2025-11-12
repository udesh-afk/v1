# P1 Mobile Implementation Guide v1.3

**Branch:** `feat/mobile-p1-core-roles`  
**Status:** 🚀 **READY TO IMPLEMENT**  
**Goal:** Minimal-but-usable mobile UX for Student, Warden, and Supervisors

## Copy-Paste Ready Cursor Prompt

```
Act as a senior React Native + Laravel engineer in this repo.

Create branch: feat/mobile-p1-core-roles

GOAL
Deliver minimal-but-usable mobile UX for Student, Warden, and Supervisors using existing APIs. Keep patches tiny, test-first, and tenant-safe.

SCOPE
A) Student
- Screens: OutPassList.tsx, OutPassCreate.tsx, NoticesList.tsx
- Store: src/store/student.ts (actions: loadOutPasses, createOutPass, loadNotices)
- Tests: 2–3 Jest smoke tests
- Docs: docs/uat/mobile/student.md with curl samples

B) Warden (Attendance)
- Screens: AttendanceSessionToday.tsx, RoomRoster.tsx (mark present/absent, submit room)
- Store: src/store/warden.ts
- Tests: 3 Jest smoke tests
- Docs: docs/uat/mobile/warden.md with curl

C) Supervisors (HK/RM)
- Screens: TicketQueue.tsx, TicketDetail.tsx (comment, change status, assign to self)
- Store: src/store/supervisor.ts
- Tests: 3 Jest smoke tests
- Docs: docs/uat/mobile/supervisors.md

D) Demo data adjustments (no breaking changes)
- Ensure make demo seeds:
  - 4 "today" student out-passes for passworded students
  - 1 open attendance session with 2 rooms partially marked
  - 6 tickets (some assigned to HK/RM supervisors)

E) QA Utilities
- Add curl scripts: docs/uat/mobile/scripts/*.sh for each role's happy path

ACCEPTANCE
- yarn test passes new smoke tests
- make demo produces usable data for the above flows
- Each new screen can be navigated to and completes one happy path
- P1 report saved to docs/uat/mobile/P1_CoreRoles_Report.md

COMMIT MESSAGE
feat(mobile-p1): add student/warden/supervisor minimal UX, seeds, tests, and docs
```

## Definition of Done (DoD)

### Student Mobile UX
- **Screens:** OutPassList, OutPassCreate, NoticesList
- **APIs Used:** 
  - `GET /api/v1/outpasses` (student's own)
  - `POST /api/v1/outpasses` (create new)
  - `GET /api/v1/notices?active_only=true`
- **Store:** `src/store/student.ts` with Zustand
- **Tests:** 2-3 Jest smoke tests (render + success path)
- **Docs:** `docs/uat/mobile/student.md` with curl samples

### Warden Mobile UX (Attendance)
- **Screens:** SessionToday → RoomRoster → Mark/Submit
- **APIs Used:**
  - `GET /api/v1/attendance/session/today`
  - `GET /api/v1/attendance/sessions/{id}/rooms/{room}`
  - `POST /api/v1/attendance/mark`
  - `POST /api/v1/attendance/submit-room`
- **Store:** `src/store/warden.ts` with Zustand
- **Tests:** 3 Jest smoke tests
- **Docs:** `docs/uat/mobile/warden.md` with curl samples

### Supervisors Mobile UX (HK/RM - Tickets)
- **Screens:** TicketQueue → TicketDetail (comment, status change, assign self)
- **APIs Used:**
  - `GET /api/v1/tickets?assignee=me&status=open|in_progress`
  - `GET /api/v1/tickets/{id}`
  - `POST /api/v1/tickets/{id}/comments`
  - `PATCH /api/v1/tickets/{id}/status`
- **Store:** `src/store/supervisor.ts` with Zustand
- **Tests:** 3 Jest smoke tests
- **Docs:** `docs/uat/mobile/supervisors.md` with curl samples

## Demo Data Requirements

Ensure `make demo` seeds:
- **4 student out-passes** for today (owned by passworded students)
- **1 open attendance session** with 2 rooms partially marked
- **6 tickets** (mix of open/in_progress) with one assigned to each supervisor

## QA Smoke Commands (Post-P1)

```bash
# Guard (already working)
curl -H "Authorization: Bearer $GUARD" http://localhost:8001/api/v1/gate/outpasses/today

# Student
curl -H "Authorization: Bearer $STUDENT" http://localhost:8001/api/v1/notices?active_only=true
curl -X POST -H "Authorization: Bearer $STUDENT" -H "Content-Type: application/json" \
  -d '{"reason":"personal","return_by":"<ISO8601+8h>"}' \
  http://localhost:8001/api/v1/outpasses

# Warden
curl -H "Authorization: Bearer $WARDEN" http://localhost:8001/api/v1/attendance/session/today

# Supervisor (HK)
curl -H "Authorization: Bearer $HK" "http://localhost:8001/api/v1/tickets?assignee=me&status=open"
```

## Implementation Order

1. **Student screens** (OutPass + Notices) - simplest APIs
2. **Warden screens** (Attendance) - medium complexity  
3. **Supervisor screens** (Tickets) - most complex
4. **Integration testing** - end-to-end flows
5. **Documentation** - curl examples + UAT guides

## Risk & Watch-outs

- **Timezones:** Use Asia/Kolkata consistently in RN and API calls
- **Auth:** Keep LoginPolicy aligned with the 7 mobile roles only
- **CORS/Sanctum:** Verify RN host for dev builds (emulator vs device)
- **Seed idempotency:** Ensure make demo is clean, no duplicate keys

## Success Metrics

- **4 new screens** working end-to-end
- **3 new stores** with proper state management
- **12+ Jest tests** passing
- **3 UAT guides** with curl examples
- **All roles** can complete their primary workflows

---
*Ready for implementation - P0 complete ✅ | P1 ready to start 🚀*
