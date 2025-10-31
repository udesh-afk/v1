# GitHub Ready for Review Summary

## One-Line Summary
```
feat: Attendance V2 - PRD-compliant lifecycle, idempotent marking, privacy/audit, mobile offline queue
```

## Short Description
Implements Attendance V2 behind feature flags with PRD-compliant session lifecycle, idempotent mark/submit operations, privacy-preserving UID reveal with audit trail, and mobile offline queue integration. Maintains backward compatibility with legacy endpoints.

## Key Changes
- **API**: V2 endpoints at `/api/v1/attendance/*` with `{ data: ... }` envelope
- **Database**: Extended `attendance_sessions`, unique constraint on `attendance_logs`
- **Jobs**: Automated session lifecycle with IST timezone scheduling
- **Mobile**: Offline queue integration with single Axios client
- **Privacy**: Masked UIDs with audited reveal functionality
- **Tests**: 32 V2 tests + 3 legacy tests passing (115 assertions)

## Feature Flags
- `FEATURE_ATTENDANCE_V2`: Toggle V2 functionality
- `FEATURE_ATTENDANCE_LEGACY_SOFTKILL`: Legacy endpoint deprecation

## Breaking Changes
None - fully backward compatible with feature flag control.

## Testing
- ✅ 32 V2 tests passing
- ✅ 3 legacy tests passing  
- ✅ Route registration verified
- ✅ Database constraints enforced
- ✅ Mobile integration tested
