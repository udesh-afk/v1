# Attendance V2 — feature-flagged, non-breaking replacement

## Title
Attendance V2: PRD-compliant lifecycle, idempotent mark/submit, privacy/audit, single /api/v1/attendance/* surface

## Summary
This PR introduces Attendance V2 behind feature flags, replacing legacy handlers at the same URLs without breaking existing consumers. It delivers PRD-compliant session lifecycle, idempotent marking, derived leave, privacy-preserving UID reveal with audit, and mobile wiring with an offline queue. Legacy endpoints remain registered and can be soft-killed with 410 Gone.

## What changed

### Routes (single surface)
- V2 lives at `/api/v1/attendance/*` (no `/v2`, no double `/v1`).
- Legacy routes always registered; when `FEATURE_ATTENDANCE_LEGACY_SOFTKILL=true` they respond 410 Gone + Location to V2.

### Schema
- `attendance_sessions` extended for V2 (e.g., `session_date`, `windows`, lowercase status) and retains legacy columns for compatibility.
- `attendance_logs` has unique key on `(session_id, student_id)` aligned with controller upsert.

### Controllers
- `today`, `rooms`, `roster`, `mark`, `submit`, `revealUid` return `{ data: … }` with lowercase status.
- Mark/submit are idempotent (15-min cache); manual leave is rejected (derived from OutPass).
- `revealUid` masks by default; tap-to-reveal logs an audit event.

### Jobs & scheduling
- `OpenSessionsJob`, `ActivateSessionsJob`, `CloseSessionsJob` registered in Scheduler (IST). Close job creates Missed Attendance incidents.

### Mobile
- Single Axios client (`EXPO_PUBLIC_API_BASE`), single token key (`@map/token`), offline queue wired for mark/submit.
- Screens updated to expect `{ data: … }` and new fields.

### Tests
- V2 contract tests (status casing, envelopes, idempotency, lifecycle).
- Legacy tests updated to run with soft-kill off.

## Feature flags
- `FEATURE_ATTENDANCE_V2=true|false` – switch V2 handlers on/off (same URLs).
- `FEATURE_ATTENDANCE_LEGACY_SOFTKILL=true|false` – return 410 Gone on legacy endpoints with migration hint.

## Risk/mitigation
- Route collisions → resolved by single prefix & load order.
- Schema drift in CI → schema dump regenerated; tests green.
- Timezone windows → Scheduler pinned to Asia/Kolkata.
- Duplicate marks → server idempotency + unique key.
- Privacy → masked UID with audited reveal.

## Rollback
Flip `FEATURE_ATTENDANCE_V2=false` (and optionally `FEATURE_ATTENDANCE_LEGACY_SOFTKILL=false`), `php artisan config:clear && cache:clear`. No data migrations required.
