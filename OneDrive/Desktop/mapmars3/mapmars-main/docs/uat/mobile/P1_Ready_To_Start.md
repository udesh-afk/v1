# P1 Mobile UX - Ready to Start v1.3

**Branch:** `feat/mobile-p1-core-roles`  
**Status:** 🚀 **READY TO IMPLEMENT**  
**P0 Status:** ✅ **MERGED TO MAIN** (v1.3-P0 tag created)

## Copy-Paste Ready Cursor Prompt

```
Act as a senior React Native + Laravel engineer. Branch: feat/mobile-p1-core-roles.

GOAL
Implement minimal-but-usable mobile UX for Student, Warden, HK/RM Supervisors using existing APIs. Keep patches tiny, tenant-safe, test-first.

DELIVERABLES
A) Student
- Screens: src/screens/Student/OutPassList.tsx, OutPassCreate.tsx, NoticesList.tsx
- Store: src/store/student.ts (loadOutPasses, createOutPass, loadNotices)
- Tests: __tests__/student/*.test.tsx (2–3 smoke tests)
- Docs: docs/uat/mobile/student.md (with curl)

B) Warden
- Screens: src/screens/Warden/AttendanceSessionToday.tsx, RoomRoster.tsx (mark present/absent, submit room)
- Store: src/store/warden.ts
- Tests: __tests__/warden/*.test.tsx (3 smoke tests)
- Docs: docs/uat/mobile/warden.md (with curl)

C) Supervisors (HK/RM)
- Screens: src/screens/Supervisors/TicketQueue.tsx, TicketDetail.tsx (comment, change status, assign self)
- Store: src/store/supervisor.ts
- Tests: __tests__/supervisors/*.test.tsx (3 smoke tests)
- Docs: docs/uat/mobile/supervisors.md (with curl)

D) Demo Data (idempotent)
- Update DemoTenantSeeder to: +4 student outpasses for today (passworded students), +1 open attendance session (2 rooms partial), +6 tickets (some assigned HK/RM)

E) QA Utilities
- Curl scripts in docs/uat/mobile/scripts/*.sh for happy paths

ACCEPTANCE
- yarn test passes new smoke tests
- make demo includes new demo data
- Each new screen loads and completes one happy path
- Save a runbook: docs/uat/mobile/P1_CoreRoles_Report.md

COMMIT
feat(mobile-p1): add student/warden/supervisor minimal UX, seeds, tests, and docs
```

## Definition of Done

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
# Student
curl -H "Authorization: Bearer $STUDENT" http://localhost:8001/api/v1/notices?active_only=true
curl -X POST -H "Authorization: Bearer $STUDENT" -H "Content-Type: application/json" \
  -d '{"reason":"personal","return_by":"'"$(date -u -v+8H +%FT%TZ)"'"}' \
  http://localhost:8001/api/v1/outpasses

# Warden
curl -H "Authorization: Bearer $WARDEN" http://localhost:8001/api/v1/attendance/session/today

# Supervisors (HK)
curl -H "Authorization: Bearer $HK" "http://localhost:8001/api/v1/tickets?status=open"
```

## Implementation Order

1. **Student screens** (OutPass + Notices) - simplest APIs
2. **Warden screens** (Attendance) - medium complexity  
3. **Supervisor screens** (Tickets) - most complex
4. **Integration testing** - end-to-end flows
5. **Documentation** - curl examples + UAT guides

## Success Metrics

- **7 new screens** working end-to-end
- **3 new stores** with proper state management
- **8+ Jest tests** passing
- **3 UAT guides** with curl examples
- **All roles** can complete their primary workflows

## Risk & Watch-outs

- **Timezones:** Use Asia/Kolkata consistently in RN and API calls
- **Auth:** Keep LoginPolicy aligned with the 7 mobile roles only
- **CORS/Sanctum:** Verify RN host for dev builds (emulator vs device)
- **Seed idempotency:** Ensure make demo is clean, no duplicate keys

---
*P0 Complete ✅ | P1 Ready to Start 🚀*
