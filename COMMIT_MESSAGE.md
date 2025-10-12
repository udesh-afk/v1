feat(warden): consolidate attendance flow with session history and detail screens

BREAKING CHANGE: Legacy warden store and screens removed in favor of V2 implementation

## Summary
Consolidated fragmented Warden attendance implementation from dual legacy/V2 codebase
to unified production-ready flow with full session history support using SessionDetail
screen approach (Option B) for clean separation of concerns.

## Backend Changes
- Added `history()` endpoint: GET /api/v1/attendance/sessions/history?days={N}
  * Returns session history for past N days (default 7, max 90)
  * Includes completion percentages and room counts
  * Filtered by hostel scope
- Added `show()` endpoint: GET /api/v1/attendance/sessions/{session}
  * Returns specific session details by ID with full counts
- Fixed OutPass model reference in isStudentOnLeave method
- Deprecated legacy mark/submit endpoints (return 410 Gone)

## Mobile Changes

### Store (wardenV2.ts)
- Added SessionHistoryItem interface
- Added sessionHistory state array
- Implemented loadSessionHistory(days) action
- Implemented loadSpecificSession(sessionId) action
- Updated Room interface to use nested counts object
- Fixed submit() return type: Promise<void> → Promise<boolean>
- Fixed imports: apiClient → httpClient

### New Screen
- Created SessionDetail.tsx - dedicated screen for viewing past sessions
  * Displays session metadata (date, time, status)
  * Shows attendance counts with visual indicators
  * Lists all rooms with progress bars
  * Navigates to read-only RoomRosterV2 for closed sessions
  * Proper error handling and loading states

### Updated Screens
- SessionHistory.tsx
  * Migrated from useWardenStore to useWarden (V2)
  * Updated navigation to SessionDetail instead of direct RoomRoster
  * Fixed status handling (open/closed → scheduled/active/closed)
  * Updated status colors and interface types
  
- RoomRosterV2.tsx
  * Added readOnly optional prop support
  * Conditionally hide mark buttons in read-only mode
  * Display final attendance status with icons
  * Hide submit button for closed sessions
  * Show read-only banner
  
- AttendanceSessionTodayV2.tsx
  * Fixed room.counts property references
  * Updated navigation typing
  
- WardenNavigator.tsx
  * Replaced legacy screen imports with V2
  * Updated WardenStackParamList with proper types
  * Added 📅 History button to header
  * Registered SessionDetail screen

### Removed Files (Legacy Cleanup)
- Screens: AttendanceSessionToday.tsx, RoomRoster.tsx, RoomMark.tsx
- Store: warden.ts (had broken duplicate roster property)
- Tests: AttendanceSessionToday.comprehensive.test.tsx,
         RoomRoster.comprehensive.test.tsx,
         RoomMark.comprehensive.test.tsx

### Updated Tests
- SessionHistory.comprehensive.test.tsx migrated to V2 store

## Complete Warden Flow
```
AttendanceSessionTodayV2 (Today's Session)
├─ [📅 History] Button → SessionHistory
│                        ├─ View past 7-90 days
│                        └─ Tap session → SessionDetail (NEW)
│                                        └─ View rooms → RoomRosterV2 (read-only)
└─ Tap Room → RoomRosterV2 (editable)
              ├─ Mark Present/Absent
              ├─ Offline queue support
              └─ Submit room
```

## Features Delivered
✅ Session history (7-90 days configurable)
✅ SessionDetail dedicated screen (Option B)
✅ Read-only mode for closed sessions
✅ Progress tracking with visual indicators
✅ Offline support maintained
✅ Full TypeScript type safety
✅ Zero linter errors

## PRD Compliance
- ✅ P1 Warden requirements met
- ✅ Session history feature implemented
- ✅ Tenant isolation enforced
- ✅ Policy checks maintained
- ✅ Offline queue preserved
- ✅ PII masking maintained
- ✅ Audit logging in place

## Testing
- All linter errors resolved (0 errors)
- Test files updated for V2 store
- Legacy test files removed
- Ready for manual QA testing

## Files Changed
Modified (11):
- api/app/Http/Controllers/AttendanceV2Controller.php
- api/routes/modules/attendance_v2.php
- mobile/src/store/wardenV2.ts
- mobile/src/screens/Warden/SessionHistory.tsx
- mobile/src/screens/Warden/RoomRosterV2.tsx
- mobile/src/screens/Warden/AttendanceSessionTodayV2.tsx
- mobile/src/navigation/WardenNavigator.tsx
- mobile/__tests__/Warden/SessionHistory.comprehensive.test.tsx

Created (2):
- mobile/src/screens/Warden/SessionDetail.tsx
- WARDEN_ATTENDANCE_CONSOLIDATION_COMPLETE.md

Deleted (7):
- mobile/src/screens/Warden/AttendanceSessionToday.tsx
- mobile/src/screens/Warden/RoomRoster.tsx
- mobile/src/screens/Warden/RoomMark.tsx
- mobile/src/store/warden.ts
- mobile/__tests__/Warden/AttendanceSessionToday.comprehensive.test.tsx
- mobile/__tests__/Warden/RoomRoster.comprehensive.test.tsx
- mobile/__tests__/Warden/RoomMark.comprehensive.test.tsx

Co-authored-by: AI Assistant <assistant@anthropic.com>

