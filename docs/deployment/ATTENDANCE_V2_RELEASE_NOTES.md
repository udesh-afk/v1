# Attendance V2 Release Notes

## What's new

### Attendance V2 with reliable "Today" session, room progress, and robust mark/submit that works online/offline.
- **Session Management**: Automated daily session creation with configurable windows
- **Room Progress**: Real-time tracking of attendance completion per room
- **Idempotent Marking**: Safe to retry - duplicate requests are handled gracefully
- **Offline Support**: Mobile app queues requests when offline and syncs when back online

### Privacy & audit: student UID mask with tap-to-reveal and audit trail.
- **Privacy Protection**: Student UIDs are masked by default in roster views
- **Secure Reveal**: Tap-to-reveal functionality with audit logging
- **Compliance**: All UID access is tracked for audit purposes

### Consistency: all responses under /api/v1/attendance/* with standard { data } envelope and lowercase statuses.
- **Standardized Responses**: All endpoints return consistent `{ data: ... }` format
- **Status Normalization**: All status values are lowercase for consistency
- **Unified Surface**: Single API surface for both V2 and legacy functionality

## What stays the same

### Existing mobile/web can keep calling the same URLs.
- **Backward Compatibility**: No URL changes required for existing clients
- **Gradual Migration**: Legacy endpoints remain functional during transition
- **Zero Downtime**: Feature flag allows instant rollback if needed

### Legacy paths are still present; can be disabled gradually.
- **Soft Migration**: Legacy endpoints can be gradually deprecated
- **410 Responses**: Legacy endpoints can return deprecation notices with migration guidance
- **Flexible Rollout**: Can be enabled per tenant or globally

## How to enable

**Ops flips `FEATURE_ATTENDANCE_V2=true`. Legacy soft-kill is optional.**

### For immediate rollout:
```bash
php artisan env:set FEATURE_ATTENDANCE_V2=true
php artisan config:clear && php artisan cache:clear
```

### For gradual rollout with legacy deprecation:
```bash
php artisan env:set FEATURE_ATTENDANCE_V2=true
php artisan env:set FEATURE_ATTENDANCE_LEGACY_SOFTKILL=true
php artisan config:clear && php artisan cache:clear
```

## Technical Details

### Database Changes
- `attendance_sessions` table extended with V2 columns
- `attendance_logs` table has unique constraint on `(session_id, student_id)`
- All changes are additive - no data loss

### API Changes
- All responses now wrapped in `{ data: ... }` envelope
- Status values normalized to lowercase
- New endpoints for room progress and UID reveal

### Mobile Changes
- Updated to use single Axios client
- Offline queue integration for mark/submit operations
- UI updates to handle new data structures

## Performance Improvements
- **Eager Loading**: Reduced N+1 queries in room/roster endpoints
- **Idempotency Caching**: 15-minute server-side cache prevents duplicate processing
- **Optimized Queries**: Better database indexing and query patterns

## Security Enhancements
- **PII Protection**: Student UIDs masked by default
- **Audit Trail**: All sensitive operations logged
- **Input Validation**: Rejection of manual leave status inputs
- **Authorization**: Proper role-based access control maintained
