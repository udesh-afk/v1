# Production Deployment Guide - Onboarding Features

## Overview

This guide covers deploying the tenant onboarding features to AWS production and verifying everything works correctly.

## Prerequisites

1. **SSH Access**: You need SSH access to AWS EC2 instance
   - Host: `13.60.92.37`
   - User: `ec2-user`
   - SSH Key: `.pem` file (e.g., `map-hms-key.pem`)

2. **SSH Key Setup**:
   ```bash
   # Place your .pem file in one of these locations:
   # - ../map-hms-key.pem (relative to api/ directory)
   # - ~/.ssh/map-hms-key.pem
   
   # Set correct permissions
   chmod 400 map-hms-key.pem
   ```

3. **Test SSH Connection**:
   ```bash
   ssh -i map-hms-key.pem ec2-user@13.60.92.37 "echo 'SSH connection successful'"
   ```

## Deployment Steps

### Step 1: Run Deployment Script

```bash
cd api
./deploy-onboarding-features.sh
```

The script will:
1. ✅ Test SSH connection
2. ✅ Pull latest code from GitHub
3. ✅ Run migrations (idempotency_keys, notification_logs tables)
4. ✅ Verify migrations completed
5. ✅ Clear all caches
6. ✅ Restart services (Horizon, Docker container)
7. ✅ Verify deployment

### Step 2: Run Production Verification Tests

After deployment, run Playwright tests to verify everything works:

```bash
cd api

# Set production URL
export PRODUCTION_URL=https://admin.mapservices.in
export ADMIN_EMAIL=admin@mapservices.in
export ADMIN_PASSWORD=Admin@12345

# Run verification tests
npx playwright test tests/e2e/production-onboarding-verification.spec.ts
```

The tests will verify:
- ✅ Super Admin login (email/password)
- ✅ Onboarding wizard accessibility
- ✅ Step 1: Tenant Information form
- ✅ OTP rate limiting (daily cap, resend cooldown)
- ✅ Tenant onboarding API endpoints
- ✅ Mobile app endpoints (Student API)
- ✅ Mobile app endpoints (Staff API)

### Step 3: Review Test Results

Test results will be saved to:
- `test-results/production-onboarding/production-onboarding-report-{timestamp}.json`
- `test-results/production-onboarding/production-onboarding-report-{timestamp}.md`
- `test-results/production-onboarding/screenshots/`

## Manual Verification

### 1. Test Onboarding Wizard

1. Login to https://admin.mapservices.in/admin
2. Navigate to `/admin/onboarding-wizard`
3. Complete all 5 steps:
   - Step 1: Tenant Information
   - Step 2: Hostel Configuration
   - Step 3: Assign Staff
   - Step 4: College Representatives
   - Step 5: Activation

### 2. Test OTP Rate Limiting

```bash
# Test OTP endpoint
curl -X POST https://admin.mapservices.in/api/v1/mobile/auth/send-otp \
  -H "X-Tenant-Code: STXAV" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"phone": "+919999999999"}'

# Immediately try again (should fail with 429)
curl -X POST https://admin.mapservices.in/api/v1/mobile/auth/send-otp \
  -H "X-Tenant-Code: STXAV" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"phone": "+919999999999"}'
```

Expected: First request succeeds (200 or 404), second request returns 429 (Rate Limit Exceeded).

### 3. Test Mobile App Endpoints

```bash
# Student endpoints (should return 401 without auth)
curl https://admin.mapservices.in/api/v1/student/gate-passes
curl https://admin.mapservices.in/api/v1/student/attendance
curl https://admin.mapservices.in/api/v1/student/notices

# Staff endpoints (should return 401 without auth)
curl https://admin.mapservices.in/api/v1/attendance/today
curl https://admin.mapservices.in/api/v1/warden/rooms
curl https://admin.mapservices.in/api/v1/gate/entries
```

Expected: All endpoints return 401 (Unauthorized) without authentication token.

## Troubleshooting

### SSH Connection Failed

**Error**: `Permission denied (publickey)`

**Solution**:
```bash
# Check key permissions
chmod 400 map-hms-key.pem

# Verify key format
head -1 map-hms-key.pem
# Should show: -----BEGIN RSA PRIVATE KEY----- or -----BEGIN OPENSSH PRIVATE KEY-----

# Test connection
ssh -i map-hms-key.pem ec2-user@13.60.92.37
```

### Migrations Failed

**Error**: `SQLSTATE[42P01]: Undefined table`

**Solution**:
```bash
# SSH into server
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# Check migration status
sudo docker exec map-hms-app php artisan migrate:status

# Run migrations manually
sudo docker exec map-hms-app php artisan migrate --force
```

### Tests Failing

**Error**: Tests return 403 or 500

**Solution**:
1. Check admin credentials are correct
2. Verify admin user has Super Admin role
3. Check Laravel logs: `sudo docker exec map-hms-app tail -f storage/logs/laravel.log`
4. Verify application is running: `sudo docker ps | grep map-hms-app`

## Rollback Plan

If deployment causes issues:

```bash
# SSH into server
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# Rollback to previous commit
cd /var/www/map-hms
git log --oneline -5  # Find previous commit
git reset --hard <previous-commit-hash>

# Rollback migrations (if needed)
sudo docker exec map-hms-app php artisan migrate:rollback --step=2

# Restart services
sudo docker restart map-hms-app
```

## Success Criteria

✅ All migrations run successfully  
✅ No errors in Laravel logs  
✅ Onboarding wizard accessible  
✅ OTP rate limiting working  
✅ Mobile app endpoints accessible  
✅ All Playwright tests pass  

## Next Steps

After successful deployment:
1. Monitor application logs for 24 hours
2. Test tenant creation end-to-end
3. Verify notifications are sent on activation
4. Test mobile apps connect successfully
5. Update production documentation

## Support

For deployment issues:
- Check logs: `sudo docker exec map-hms-app tail -f storage/logs/laravel.log`
- Review test reports: `test-results/production-onboarding/`
- Check screenshots: `test-results/production-onboarding/screenshots/`

