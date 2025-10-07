# MAP-HMS Auto-Fix Pack Upgrade Guide

## Overview
This upgrade implements comprehensive fixes for security vulnerabilities, architectural issues, and feature gaps identified in the audit. All changes are backward-compatible and feature-flagged.

## Environment Variables

### New Required Variables
```bash
# Razorpay Integration
RAZORPAY_KEY=your_razorpay_key
RAZORPAY_SECRET=your_razorpay_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

# Feature Flags
FEATURE_GATE_MODULE=true
FEATURE_LAUNDRY_MODULE=false
FEATURE_SPORTS_MODULE=false
FEATURE_PAYMENTS=true
FEATURE_OTP_STEPUP=true
FEATURE_ATTENDANCE_V2=true
FEATURE_ATTENDANCE_LEGACY_SOFTKILL=false
```

## Database Migrations

Run the following migrations in order:

```bash
php artisan migrate
```

### New Migrations Added:
1. `2025_01_15_000001_add_razorpay_fields_to_payments_table.php`
2. `2025_01_15_000002_align_attendance_foreign_keys.php`

## Feature Flag Configuration

### Global Defaults (config/features.php)
```php
'gate_module' => env('FEATURE_GATE_MODULE', true),
'laundry_module' => env('FEATURE_LAUNDRY_MODULE', false),
'sports_module' => env('FEATURE_SPORTS_MODULE', false),
'payments_module' => env('FEATURE_PAYMENTS', false),
'otp_stepup' => env('FEATURE_OTP_STEPUP', false),
'attendance_v2' => env('FEATURE_ATTENDANCE_V2', true),
'attendance_legacy_softkill' => env('FEATURE_ATTENDANCE_LEGACY_SOFTKILL', false),
```

### Per-Tenant Overrides
Use the `tenant_settings` table to override global defaults:

```sql
INSERT INTO tenant_settings (tenant_id, key, value, created_at, updated_at) 
VALUES (1, 'feature:laundry_module', '1', NOW(), NOW());
```

## API Changes

### New Endpoints
- `POST /api/v1/payments/orders` - Create Razorpay orders
- `POST /api/v1/payments/webhooks/razorpay` - Handle Razorpay webhooks
- `POST /api/v1/attachments/presign` - Get presigned upload URLs
- `POST /api/v1/attachments/confirm` - Confirm upload completion

### Updated Endpoints
- All REST endpoints now return `{ data: ... }` envelope
- Status values are lowercase
- Feature flag checks added to all module endpoints

## Mobile App Changes

### Configuration Updates
- Fixed double `/api/v1` in base URLs
- Unified HTTP client configuration
- Added proper app branding in `app.json`
- Created missing `SupervisorNavigator.tsx`

### Token Management
- Standardized on `@map/token` key
- Added token migration utility
- Fixed import path inconsistencies

## Security Improvements

### OTP Service
- Added rate limiting (5 attempts per 15 minutes)
- Production code masking
- Per-user/purpose throttling
- Attempt tracking and lockout

### Payments
- Razorpay order creation workflow
- HMAC webhook signature verification
- Idempotent order creation
- Proper status transitions

### Attachments
- MIME type whitelisting
- File size limits (10MB)
- Antivirus scan queue
- EXIF data stripping
- Quarantine system

### OutPass Approvals
- 24-hour automatic expiry
- Step-up OTP for Rector approvals
- Audit trail for all decisions

## Testing

### Run All Tests
```bash
php artisan test
```

### Run Specific Test Suites
```bash
# Feature flag tests
php artisan test --testsuite=Feature --filter=FeatureFlags

# Payment tests
php artisan test --testsuite=Feature --filter=Payments

# OTP tests
php artisan test --testsuite=Feature --filter=Otp

# Attendance tests
php artisan test --testsuite=Feature --filter=Attendance

# Laundry tests
php artisan test --testsuite=Feature --filter=Laundry

# Sports tests
php artisan test --testsuite=Feature --filter=Sports

# OutPass tests
php artisan test --testsuite=Feature --filter=OutPass

# Attachment tests
php artisan test --testsuite=Feature --filter=Attachments
```

### Mark Slow Tests
Tests that involve external services are marked with `@slow`:
```bash
php artisan test --exclude-group=slow
```

## Queue Configuration

### Required Queue Workers
```bash
# Process attachment scans
php artisan queue:work --queue=attachments

# Process attendance jobs
php artisan queue:work --queue=attendance

# Process general jobs
php artisan queue:work --queue=default
```

## Rollback Instructions

### If Issues Arise
1. **Disable new features via flags:**
   ```bash
   FEATURE_LAUNDRY_MODULE=false
   FEATURE_SPORTS_MODULE=false
   FEATURE_PAYMENTS=false
   ```

2. **Clear caches:**
   ```bash
   php artisan config:clear
   php artisan cache:clear
   php artisan route:clear
   ```

3. **Rollback migrations (if needed):**
   ```bash
   php artisan migrate:rollback --step=2
   ```

## Monitoring

### Key Metrics to Watch
- OTP attempt rates
- Payment success/failure rates
- Attachment processing times
- Queue job failures
- Feature flag usage

### Log Locations
- OTP attempts: `storage/logs/laravel.log`
- Payment webhooks: `storage/logs/laravel.log`
- Attachment processing: `storage/logs/laravel.log`
- Queue failures: `storage/logs/laravel.log`

## Support

### Common Issues
1. **"Feature not found" errors**: Check feature flags in `config/features.php`
2. **Payment webhook failures**: Verify HMAC secret configuration
3. **OTP not sending**: Check MSG91 configuration
4. **Mobile app connection issues**: Verify API base URL configuration

### Debug Mode
Enable debug logging:
```bash
LOG_LEVEL=debug
```

## Next Steps

1. **Configure Razorpay credentials** for production
2. **Set up MSG91** for SMS OTP delivery
3. **Configure S3** for attachment storage
4. **Enable modules per tenant** as needed
5. **Monitor performance** and adjust queue workers
6. **Set up alerts** for critical failures

## Changelog

### v1.1.0 - Auto-Fix Pack
- ✅ Fixed onboarding wizard staff provisioning
- ✅ Implemented Razorpay payment integration
- ✅ Hardened OTP service with rate limiting
- ✅ Fixed cross-tenant data leaks in attendance jobs
- ✅ Aligned attendance foreign keys
- ✅ Implemented laundry module lifecycle
- ✅ Fixed sports module role mapping
- ✅ Unified mobile HTTP client configuration
- ✅ Added OutPass 24h expiry and step-up OTP
- ✅ Implemented attachment security scanning
- ✅ Added comprehensive test coverage
- ✅ Created tenant-aware feature flag system



