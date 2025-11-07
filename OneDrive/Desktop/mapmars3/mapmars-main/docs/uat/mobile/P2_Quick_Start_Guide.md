# P2 Quick Start Guide

**Ready-to-run commands and validation steps for P2 implementation**

## Environment Setup

### 1. Add to `.env`

```bash
# Idempotency
IDEMPOTENCY_ENABLED=true
IDEMPOTENCY_TTL=900

# Push Notifications (optional - will no-op if not configured)
FCM_ENABLED=false
FCM_SERVER_KEY=
FCM_SENDER_ID=

# File Attachments (optional - will no-op if not configured)
FILES_ENABLED=false
FILES_DRIVER=s3
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=ap-south-1
AWS_BUCKET=
AWS_URL=
MAX_UPLOAD_MB=10
```

### 2. Run Migrations

```bash
cd api
php artisan migrate
```

## Implementation Order

### Phase 1: Offline Queue + Idempotency (Day 1-2)

1. **Copy middleware code** from `P2_Implementation_Kit.md`
2. **Register middleware** in `Kernel.php`
3. **Add feature flags** to `config/features.php`
4. **Test idempotency**:

```bash
# Get student token
STUDENT_TOKEN=$(curl -s -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"lamont.parker@example.com","password":"demo123"}' \
  http://localhost:8001/api/v1/auth/login | jq -r '.data.token')

# Test idempotency
KEY=$(uuidgen)
echo "Testing idempotency with key: $KEY"

# First request
curl -s -H "Authorization: Bearer $STUDENT_TOKEN" -H "Accept: application/json" \
  -H "Idempotency-Key: $KEY" -d '{"reason":"normal","overnight":false}' \
  http://localhost:8001/api/v1/outpasses | jq .data.id

# Second request (should return same ID)
curl -s -H "Authorization: Bearer $STUDENT_TOKEN" -H "Accept: application/json" \
  -H "Idempotency-Key: $KEY" -d '{"reason":"normal","overnight":false}' \
  http://localhost:8001/api/v1/outpasses | jq .data.id
```

### Phase 2: Push Notifications (Day 3-4)

1. **Copy service code** from implementation kit
2. **Add device token routes**
3. **Test token registration**:

```bash
# Test push registration
curl -s -H "Authorization: Bearer $STUDENT_TOKEN" -H "Accept: application/json" \
  -d '{"token":"mock-fcm-token-12345","platform":"ios"}' \
  http://localhost:8001/api/v1/devices/push/register

# Test notification sending (requires real FCM key)
# php artisan tinker
# app(App\Services\Notify\PushNotifier::class)->toUser($user, 'Test', 'Hello from P2!');
```

### Phase 3: File Attachments (Day 5-6)

1. **Copy controller code** from implementation kit
2. **Run migration** for ticket_comments
3. **Test presign flow**:

```bash
# Get supervisor token
SUPERVISOR_TOKEN=$(curl -s -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"hk@demo.map.ac.in","password":"demo123"}' \
  http://localhost:8001/api/v1/auth/login | jq -r '.data.token')

# Test presign
curl -s -H "Authorization: Bearer $SUPERVISOR_TOKEN" -H "Accept: application/json" \
  -d '{"filename":"test.jpg","mime":"image/jpeg","size":1024000}' \
  http://localhost:8001/api/v1/tickets/1/attachments/presign | jq .
```

### Phase 4: Mobile Implementation (Day 7-8)

1. **Copy mobile store code** from implementation kit
2. **Add Jest mocks** configuration
3. **Test mobile offline queue**:

```bash
cd mobile
npm test -- --testNamePattern="offline"
```

## Validation Checklist

### Backend Tests

```bash
# Test all P1 endpoints still work
curl -s http://localhost:8001/healthz | jq .ok  # Should be true

# Test student out-pass creation
curl -s -H "Authorization: Bearer $STUDENT_TOKEN" -H "Accept: application/json" \
  -d '{"reason":"normal","overnight":false}' \
  http://localhost:8001/api/v1/outpasses | jq .data.status  # Should be "pending"

# Test warden attendance
curl -s -H "Authorization: Bearer $WARDEN_TOKEN" -H "Accept: application/json" \
  http://localhost:8001/api/v1/attendance/session/today | jq .status  # Should be "open"

# Test supervisor tickets
curl -s -H "Authorization: Bearer $SUPERVISOR_TOKEN" -H "Accept: application/json" \
  "http://localhost:8001/api/v1/tickets?status=open&assignee=me" | jq '.data | length'  # Should be > 0
```

### Mobile Tests

```bash
cd mobile
npm test  # Should pass with new mocks
```

### Feature Flag Tests

```bash
# Test with features disabled
IDEMPOTENCY_ENABLED=false FCM_ENABLED=false FILES_ENABLED=false php artisan serve --port=8002

# All endpoints should still work normally
curl -s http://localhost:8002/healthz | jq .ok  # Should be true
```

## Troubleshooting

### Common Issues

1. **"HTML redirect" errors**: Ensure `Accept: application/json` header
2. **Idempotency not working**: Check middleware is registered and `IDEMPOTENCY_ENABLED=true`
3. **Push notifications failing**: Verify `FCM_ENABLED=false` for no-op mode
4. **File upload errors**: Check S3 credentials or set `FILES_ENABLED=false`

### Debug Commands

```bash
# Check feature flags
php artisan tinker
>>> config('features')

# Check middleware registration
php artisan route:list | grep -E "(outpasses|attendance|tickets)"

# Check database migrations
php artisan migrate:status
```

## Success Criteria

- ✅ **P1 flows unchanged**: All existing functionality works
- ✅ **Idempotency working**: Duplicate requests return cached responses
- ✅ **Push registration**: Device tokens stored without errors
- ✅ **File presign**: S3 URLs generated (or no-op if disabled)
- ✅ **Mobile tests**: Jest runs without native module errors
- ✅ **Feature flags**: All features fail-safe when disabled

## Next Steps

1. **Complete P2 implementation** using the provided code blocks
2. **Run comprehensive UAT** with all new features
3. **Document any issues** in GitHub issues
4. **Plan P3 features** based on user feedback

---

**Ready to start?** Copy the implementation code from `P2_Implementation_Kit.md` and begin with Phase 1 (Offline Queue + Idempotency).
