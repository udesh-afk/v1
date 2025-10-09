# Attendance V2 Post-Merge Checklist

## Pre-Merge Verification

### Route Registration
- [ ] `php artisan route:list --path=attendance` shows no `/api/api/...` duplicates
- [ ] V2 routes present: `/api/v1/attendance/session/today`, `/api/v1/attendance/sessions/{session}/rooms`, etc.
- [ ] Legacy routes present: `/api/v1/attendance/today`, `/api/v1/attendance/room/{sessionId}/{roomId}`, etc.
- [ ] No route conflicts or duplicate registrations

### API Contract Verification
- [ ] V2 endpoints return `{ data: ... }` envelope format
- [ ] Status values are lowercase (`"active"`, `"scheduled"`, `"closed"`)
- [ ] Legacy endpoints return appropriate responses (200 or 410 based on flags)

### Database Schema
- [ ] `attendance_sessions` table has V2 columns (`session_date`, `metadata`, etc.)
- [ ] `attendance_logs` table has unique constraint on `(session_id, student_id)`
- [ ] All indexes are properly created
- [ ] Schema dump is up to date

### Job Scheduling
- [ ] `php artisan schedule:list` shows attendance jobs
- [ ] `OpenSessionsJob` scheduled daily at 17:30 IST
- [ ] `ActivateSessionsJob` scheduled every 5 minutes
- [ ] `CloseSessionsJob` scheduled hourly
- [ ] Close job creates "Missed Attendance" incidents

### Mobile Integration
- [ ] Single Axios client configured (`EXPO_PUBLIC_API_BASE`)
- [ ] Single token key (`@map/token`)
- [ ] Offline queue wired for mark/submit operations
- [ ] UI components updated for new data structures

### Schema Dump (if used)
- [ ] `php artisan schema:dump` run and committed
- [ ] Schema dump includes all V2 changes
- [ ] CI/tests use schema dump consistently

## Post-Merge Actions

### 1. Environment Configuration
```bash
# Enable V2 in production
php artisan env:set FEATURE_ATTENDANCE_V2=true

# Keep legacy enabled initially
php artisan env:set FEATURE_ATTENDANCE_LEGACY_SOFTKILL=false

# Clear cache
php artisan config:clear && php artisan cache:clear
```

### 2. Database Migration
```bash
# Run migrations
php artisan migrate

# Verify schema
php artisan migrate:status
```

### 3. Queue & Scheduler Setup
```bash
# Start queue workers
php artisan queue:work --daemon

# Verify scheduler
php artisan schedule:list
```

### 4. Smoke Testing
```bash
# Run comprehensive test suite
php artisan test --filter="AttendanceV2|AttendanceApiTest"

# Expected: All tests pass
```

### 5. API Verification
```bash
# Test V2 endpoints
curl -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/session/today"

# Test legacy endpoints (should work)
curl -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/today"
```

## Monitoring Setup

### Key Metrics to Track
- [ ] Session creation success rate
- [ ] Attendance mark success rate
- [ ] Idempotency hit rate
- [ ] UID reveal audit events
- [ ] Legacy endpoint usage

### Database Monitoring
```sql
-- Check for duplicate marks
SELECT COUNT(*) as duplicates
FROM attendance_logs
GROUP BY session_id, student_id
HAVING COUNT(*) > 1;

-- Should return 0 rows
```

### Log Monitoring
- [ ] Audit logs for PII reveals
- [ ] Idempotency replay events
- [ ] Session lifecycle job logs
- [ ] Error logs for failed operations

## Rollback Preparation

### Rollback Commands Ready
```bash
# Immediate rollback
php artisan env:set FEATURE_ATTENDANCE_V2=false
php artisan env:set FEATURE_ATTENDANCE_LEGACY_SOFTKILL=false
php artisan config:clear && php artisan cache:clear
```

### Rollback Verification
- [ ] Legacy endpoints return to normal operation
- [ ] V2 endpoints return 404 (expected)
- [ ] No data corruption
- [ ] Mobile app falls back to legacy behavior

## Success Criteria

### Technical Success
- [ ] All tests passing (32 V2 tests, 3 legacy tests)
- [ ] API responses match contract specifications
- [ ] Database constraints enforced
- [ ] Jobs running on schedule
- [ ] Mobile app functional

### Operational Success
- [ ] Zero downtime deployment
- [ ] No data loss
- [ ] Performance within acceptable limits
- [ ] Monitoring alerts configured
- [ ] Rollback procedure tested

### Business Success
- [ ] Attendance marking works reliably
- [ ] Offline functionality operational
- [ ] Privacy controls effective
- [ ] Audit trail complete
- [ ] User experience improved

## Final Sign-off

### Technical Lead
- [ ] Code review completed
- [ ] Tests passing
- [ ] Performance acceptable
- [ ] Security review completed

### Operations Lead
- [ ] Deployment successful
- [ ] Monitoring configured
- [ ] Rollback tested
- [ ] Documentation complete

### Product Owner
- [ ] Feature requirements met
- [ ] User acceptance testing passed
- [ ] Business objectives achieved
- [ ] Stakeholder communication sent

## Post-Deployment Follow-up

### 24-Hour Check
- [ ] Monitor error rates
- [ ] Check performance metrics
- [ ] Verify job execution
- [ ] Review audit logs

### 48-Hour Check
- [ ] Full system stability
- [ ] User feedback collected
- [ ] Performance baseline established
- [ ] Documentation updated

### 1-Week Check
- [ ] Legacy endpoint usage analysis
- [ ] Performance optimization opportunities
- [ ] User training needs assessment
- [ ] Next phase planning
