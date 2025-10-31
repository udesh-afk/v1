# P1 Mobile Core Roles Plan v1.3

**Branch:** `feat/mobile-p1-core-roles`  
**Status:** 🚀 **READY TO START**  
**Goal:** Minimal-but-usable mobile UX for Student, Warden, HK/RM Supervisors

## Scope

- ✅ **No breaking API changes** - RN screens only + tiny backend fixes behind feature flags
- ✅ **Asia/Kolkata timezone** - tenant-safe
- ✅ **Reuse existing endpoints** - Gate/Attendance/Tickets APIs
- ✅ **Minimal UX** - functional, not polished

## Tasks

### A) Student Mobile UX
**Screens to Create:**
- `src/screens/Student/OutPassList.tsx` - lists mine, today + history
- `src/screens/Student/OutPassCreate.tsx` - uses working POST /api/v1/outpasses  
- `src/screens/Student/NoticesList.tsx` - GET /api/v1/notices?active_only=true

**Store/Actions:**
- `src/store/student.ts` - Zustand store for student state
- Actions: fetchOutPasses, createOutPass, fetchNotices

**Testing:**
- Jest smoke tests for each screen
- Navigation integration tests

**Documentation:**
- `docs/uat/mobile/student.md` - flows + curl examples

### B) Warden Mobile UX (Attendance)
**Screens to Create:**
- `src/screens/Warden/AttendanceSessionToday.tsx` - GET /api/v1/attendance/session/today
- `src/screens/Warden/RoomRoster.tsx` - GET /api/v1/attendance/sessions/{id}/rooms/{room}
- Mark actions (POST mark; Submit room)

**Store/Actions:**
- `src/store/warden.ts` - Zustand store for warden state
- Actions: fetchTodaySession, fetchRoomRoster, markStudent, submitRoom

**Testing:**
- Jest smoke tests; navigation tests
- `docs/uat/mobile/warden.md`

### C) Supervisors Mobile UX (HK & RM - Tickets)
**Screens to Create:**
- `src/screens/Supervisor/TicketQueue.tsx` - GET /api/v1/tickets?assignee=me&status=open|in_progress
- `src/screens/Supervisor/TicketDetail.tsx` - show details, add comment, change status, assign to self

**Store/Actions:**
- `src/store/supervisor.ts` - Zustand store for supervisor state
- Actions: fetchMyTickets, fetchTicketDetail, addComment, changeStatus

**Testing:**
- Jest smoke tests; `docs/uat/mobile/supervisors.md`

### D) Tiny Backend Guardrails (Only if Needed)
- Feature flags in `config/features.php` for new mobile menu exposure
- Ensure CORS/Sanctum config OK for mobile
- No breaking changes

### E) Demo Data Alignment
Ensure `make demo` seeds:
- 4 student out-passes (today) owned by passworded students
- 1 attendance session open with 2 rooms partially marked  
- 6 tickets assigned/unassigned to HK/RM supervisors

## Acceptance Criteria

- ✅ `yarn test` (mobile) passes new smoke tests
- ✅ `make demo` works; new screens usable end-to-end with seeded creds
- ✅ Add `docs/uat/mobile/P1_CoreRoles_Report.md` with curl samples
- ✅ All screens render without crashes
- ✅ Basic CRUD operations work for each role

## Implementation Order

1. **Student screens** (OutPass + Notices) - simplest APIs
2. **Warden screens** (Attendance) - medium complexity  
3. **Supervisor screens** (Tickets) - most complex
4. **Integration testing** - end-to-end flows
5. **Documentation** - curl examples + UAT guides

## Success Metrics

- **4 new screens** working end-to-end
- **3 new stores** with proper state management
- **12+ Jest tests** passing
- **3 UAT guides** with curl examples
- **All roles** can complete their primary workflows

---
*Ready for implementation on branch: `feat/mobile-p1-core-roles`*
