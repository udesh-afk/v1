# Attendance V2 Operations Runbook

## Pre-deployment Checklist

- [ ] Database migrations tested in staging
- [ ] Feature flags configured in environment
- [ ] Queue workers running
- [ ] Scheduler configured and active
- [ ] Mobile app updated and tested
- [ ] Smoke tests prepared

## 1) Flags & Cache

### Enable V2; keep legacy alive initially
```bash
# Enable V2 functionality
php artisan env:set FEATURE_ATTENDANCE_V2=true

# Keep legacy endpoints functional initially
php artisan env:set FEATURE_ATTENDANCE_LEGACY_SOFTKILL=false

# Clear configuration and cache
php artisan config:clear && php artisan cache:clear
```

### Verify flags are active
```bash
php artisan tinker --execute="
echo 'V2 Enabled: ' . (config('features.attendance_v2') ? 'true' : 'false') . PHP_EOL;
echo 'Legacy Softkill: ' . (config('features.attendance_legacy_softkill') ? 'true' : 'false') . PHP_EOL;
"
```

## 2) DB & Scheduler

### Run migrations
```bash
php artisan migrate
```

### Verify scheduler is active
```bash
# Check scheduled jobs
php artisan schedule:list

# Verify attendance jobs are scheduled
php artisan schedule:list | grep -i attendance
```

### Expected output should include:
- `OpenSessionsJob` - daily at 17:30 IST
- `ActivateSessionsJob` - every 5 minutes
- `CloseSessionsJob` - hourly

## 3) Queue & Storage

### Start queue workers
```bash
php artisan queue:work --daemon
```

### Verify storage links
```bash
php artisan storage:link
```

## 4) Confidence Curls

### Set up environment
```bash
# Set your API base URL
API="http://localhost:8001"  # or your production URL

# Get authentication token
TOKEN=$(curl -s -X POST "$API/api/v1/auth/login" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"email":"warden.h1@demo.map.ac.in","password":"demo123","device_name":"cli"}' | jq -r .token)

echo "Token: $TOKEN"
```

### Test Today Session
```bash
# Get today's session
curl -s -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/session/today" | jq .

# Expected: { "data": { "id": ..., "status": "active", "counts": {...} } }
```

### Test Rooms Endpoint
```bash
# Extract session ID from previous response
SID=$(curl -s -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/session/today" | jq -r .data.id)

# Get rooms for session
curl -s -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/sessions/$SID/rooms" | jq .

# Expected: { "data": [{ "room_id": ..., "room": "...", "total": ..., "marked": ... }] }
```

### Test Roster Endpoint
```bash
# Extract room ID from previous response
RID=$(curl -s -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/sessions/$SID/rooms" | jq -r '.data[0].room_id')

# Get roster for room
curl -s -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/sessions/$SID/rooms/$RID/roster" | jq .

# Expected: { "data": { "room": "...", "students": [{ "student_id": ..., "name": "...", "uid_masked": "***" }] } }
```

### Test Idempotent Marking
```bash
# Generate unique idempotency key
KEY=$(uuidgen)

# First mark request
curl -s -X POST -H "Authorization: Bearer $TOKEN" \
  -H "X-Idempotency-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d '{"student_id":1234,"mark":"present"}' \
  "$API/api/v1/attendance/sessions/$SID/rooms/$RID/mark" | jq .

# Second identical request (should be idempotent)
curl -s -X POST -H "Authorization: Bearer $TOKEN" \
  -H "X-Idempotency-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d '{"student_id":1234,"mark":"present"}' \
  "$API/api/v1/attendance/sessions/$SID/rooms/$RID/mark" | jq .

# Both should return the same result
```

### Test UID Reveal
```bash
# Get student ID from roster
STUDENT_ID=$(curl -s -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/sessions/$SID/rooms/$RID/roster" | jq -r '.data.students[0].student_id')

# Reveal UID (requires OTP/step-up in production)
curl -s -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/sessions/$SID/rooms/$RID/students/$STUDENT_ID/reveal" | jq .

# Expected: { "data": { "uid": "actual_uid" } }
```

## 5) Soft-kill Legacy (when ready)

### Enable legacy deprecation
```bash
php artisan env:set FEATURE_ATTENDANCE_LEGACY_SOFTKILL=true
php artisan config:clear && php artisan cache:clear
```

### Test legacy deprecation
```bash
# Test legacy endpoint returns 410
curl -s -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/today" | jq .

# Expected: { "message": "This endpoint is deprecated", "location": "/api/v1/attendance/session/today" }
# Status: 410 Gone
```

## Monitoring & Alerts

### Key Metrics to Monitor
- **Session Creation**: Daily session creation success rate
- **Mark Success Rate**: Percentage of successful attendance marks
- **Idempotency Hit Rate**: Percentage of duplicate requests handled
- **UID Reveal Count**: Number of PII reveal events
- **Legacy Endpoint Usage**: Track usage of deprecated endpoints

### Database Queries for Monitoring
```sql
-- Check session creation
SELECT session_date, status, COUNT(*) 
FROM attendance_sessions 
GROUP BY session_date, status 
ORDER BY session_date DESC;

-- Check for duplicate marks
SELECT COUNT(*) as duplicates
FROM attendance_logs
GROUP BY session_id, student_id
HAVING COUNT(*) > 1;

-- Check UID reveal audit trail
SELECT COUNT(*) as reveal_count, DATE(created_at) as date
FROM audit_logs 
WHERE event = 'PII_REVEAL'
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

## Rollback Procedure

### Immediate Rollback
```bash
# Disable V2
php artisan env:set FEATURE_ATTENDANCE_V2=false

# Re-enable legacy if needed
php artisan env:set FEATURE_ATTENDANCE_LEGACY_SOFTKILL=false

# Clear cache
php artisan config:clear && php artisan cache:clear
```

### Verify Rollback
```bash
# Test legacy endpoint is working
curl -s -H "Authorization: Bearer $TOKEN" \
  "$API/api/v1/attendance/today" | jq .

# Should return legacy format without 410 status
```

## Troubleshooting

### Common Issues

**1. V2 endpoints returning 404**
- Check `FEATURE_ATTENDANCE_V2` is set to `true`
- Verify route registration: `php artisan route:list --path=attendance`

**2. Legacy endpoints returning 410**
- Check `FEATURE_ATTENDANCE_LEGACY_SOFTKILL` is set to `false`
- Verify configuration: `php artisan config:show features.attendance_legacy_softkill`

**3. Duplicate attendance marks**
- Check unique constraint on `attendance_logs`
- Verify idempotency key is being passed correctly

**4. Sessions not being created**
- Check scheduler is running: `php artisan schedule:list`
- Verify `OpenSessionsJob` is scheduled
- Check queue workers are processing jobs

### Support Contacts
- **Technical Issues**: Development Team
- **Database Issues**: DBA Team  
- **Mobile Issues**: Mobile Team
- **Production Issues**: On-call Engineer

## Post-Deployment Verification

### Automated Checks
```bash
# Run V2 test suite
php artisan test --filter="AttendanceV2"

# Run legacy test suite  
php artisan test --filter="AttendanceApiTest"

# Verify all tests pass
```

### Manual Verification
- [ ] Mobile app can mark attendance
- [ ] Offline queue works correctly
- [ ] UID reveal requires proper authorization
- [ ] Legacy endpoints return appropriate responses
- [ ] Session lifecycle jobs are running
- [ ] Audit logs are being created

### Performance Verification
- [ ] API response times within acceptable limits
- [ ] Database queries optimized
- [ ] Memory usage stable
- [ ] Queue processing timely
