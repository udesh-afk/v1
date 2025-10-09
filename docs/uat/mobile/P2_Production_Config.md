# P2 Production Configuration Guide

**Date:** October 6, 2025  
**Status:** ✅ **PRODUCTION-READY CONFIGURATION**

## Environment Configuration

### 1. Idempotency (Production Ready)
```bash
# Enable idempotency with Redis backing store
IDEMPOTENCY_ENABLED=true
IDEMPOTENCY_TTL=900

# Use Redis for caching (recommended for production)
CACHE_DRIVER=redis
REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379
```

### 2. Push Notifications (FCM)
```bash
# Enable FCM with real server key
FCM_ENABLED=true
FCM_SERVER_KEY=AAAA-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FCM_SENDER_ID=123456789012

# Optional: FCM topic configuration
FCM_DEFAULT_TOPIC=map-hms-updates
```

### 3. File Attachments (S3)
```bash
# Enable S3 file attachments
FILES_ENABLED=true
FILES_DRIVER=s3

# AWS S3 Configuration
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_DEFAULT_REGION=ap-south-1
AWS_BUCKET=map-hms-attachments
AWS_URL=https://map-hms-attachments.s3.ap-south-1.amazonaws.com
MAX_UPLOAD_MB=10

# S3 CORS Configuration (set on bucket)
# [
#   {
#     "AllowedHeaders": ["*"],
#     "AllowedMethods": ["PUT", "GET"],
#     "AllowedOrigins": ["*"],
#     "ExposeHeaders": ["ETag"],
#     "MaxAgeSeconds": 300
#   }
# ]
```

### 4. Logging & Monitoring
```bash
# Enhanced logging for P2 features
LOG_LEVEL=info
LOG_CHANNEL=stack

# Sentry for error tracking
SENTRY_LARAVEL_DSN=https://your-sentry-dsn@sentry.io/project-id
SENTRY_TRACES_SAMPLE_RATE=0.1

# Optional: Custom metrics endpoint
METRICS_ENABLED=true
METRICS_ENDPOINT=/metrics
```

## Production Deployment Checklist

### Phase 1: Database Migration
```bash
# Run migrations in production
php artisan migrate --force

# Verify new tables exist
php artisan tinker
>>> Schema::hasTable('push_device_tokens')
>>> Schema::hasColumn('ticket_comments', 'attachment_key')
```

### Phase 2: Feature Rollout
```bash
# 1. Enable idempotency first (safest)
IDEMPOTENCY_ENABLED=true

# 2. Test idempotency with staging data
curl -H "Idempotency-Key: test-123" -d '{"reason":"normal"}' /api/v1/outpasses
curl -H "Idempotency-Key: test-123" -d '{"reason":"normal"}' /api/v1/outpasses
# Should return same response

# 3. Enable S3 attachments in staging
FILES_ENABLED=true
# Test presign → upload → comment flow

# 4. Enable FCM in staging
FCM_ENABLED=true
# Send test notification to one device

# 5. Promote to production
# Keep feature flags for instant rollback
```

### Phase 3: Monitoring Setup
```bash
# Monitor key metrics
# - idempotency.replayed.count
# - push.sent.count / push.failed.count  
# - attachments.presigned.count / attachments.posted.count
# - API response times (should not degrade)
```

## Rollback Plan

### Instant Disable
```bash
# Disable all P2 features immediately
IDEMPOTENCY_ENABLED=false
FCM_ENABLED=false
FILES_ENABLED=false

# Clear Redis cache if needed
redis-cli FLUSHALL
```

### Database Rollback
```bash
# Rollback P2 migrations (if needed)
php artisan migrate:rollback --step=2 --force

# This removes:
# - push_device_tokens table
# - attachment fields from ticket_comments
```

## Security Considerations

### 1. S3 Security
- Use IAM roles with minimal permissions
- Enable S3 server-side encryption
- Set up S3 bucket policies for tenant isolation
- Consider CloudFront for CDN

### 2. FCM Security
- Store FCM server key securely (not in code)
- Use Firebase App Check for additional security
- Monitor for suspicious push notification patterns

### 3. Idempotency Security
- Use Redis AUTH if exposed to network
- Monitor for idempotency key abuse
- Set appropriate TTL to prevent memory bloat

## Performance Tuning

### Redis Configuration
```bash
# Redis memory optimization
maxmemory 256mb
maxmemory-policy allkeys-lru

# Redis persistence (optional)
save 900 1
save 300 10
save 60 10000
```

### S3 Optimization
```bash
# Use S3 Transfer Acceleration for global users
AWS_USE_PATH_STYLE_ENDPOINT=false
AWS_ENDPOINT=https://s3-accelerate.amazonaws.com
```

## Health Checks

### P2 Feature Health Endpoints
```bash
# Check idempotency
curl /healthz | jq '.checks.idempotency'

# Check push notifications
curl /healthz | jq '.checks.push'

# Check file attachments  
curl /healthz | jq '.checks.attachments'
```

## Troubleshooting

### Common Issues
1. **Idempotency not working**: Check Redis connection and TTL
2. **Push notifications failing**: Verify FCM server key and device tokens
3. **S3 uploads failing**: Check AWS credentials and bucket CORS
4. **Mobile offline queue stuck**: Check network connectivity and retry logic

### Debug Commands
```bash
# Check Redis cache
redis-cli KEYS "idemp:*"

# Check push tokens
php artisan tinker
>>> DB::table('push_device_tokens')->count()

# Check attachment metadata
>>> DB::table('ticket_comments')->whereNotNull('attachment_key')->count()
```

**P2 Production Configuration: COMPLETE ✅**
