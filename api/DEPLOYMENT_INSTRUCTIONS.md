# RLS Fixes - Deployment Instructions

## ✅ Changes Committed

All RLS and tenancy fixes have been committed and pushed to GitHub:
- **Commit:** `fix(api): RLS and tenancy compliance fixes`
- **Branch:** `main`
- **Files Changed:** 21 files (1,628 insertions, 137 deletions)

## 🚀 Deployment Steps

### Option 1: Manual Deployment (Recommended)

If you have SSH access to AWS EC2:

```bash
# 1. SSH into AWS EC2 instance
ssh ec2-user@13.60.92.37

# 2. Navigate to deployment directory
cd /var/www/map-hms

# 3. Pull latest changes
git fetch origin main
git reset --hard origin/main

# 4. Enter Docker container
sudo docker exec -it map-hms-app bash

# 5. Install dependencies (if needed)
composer install --no-interaction --prefer-dist --optimize-autoloader --no-dev

# 6. Run migrations (CRITICAL - This adds tenant_id columns)
php artisan migrate --force

# 7. Clear caches
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# 8. Restart queue workers (if using Horizon)
php artisan horizon:restart

# 9. Exit Docker container
exit

# 10. Restart Docker container (if needed)
sudo docker restart map-hms-app
```

### Option 2: GitHub Actions Workflow (If Configured)

The workflow is currently **DISABLED** but can be enabled:

1. **Enable the workflow:**
   - Go to `.github/workflows/deploy-aws.yml`
   - Remove or comment out the "DISABLED" comment
   - Ensure `AWS_SSH_PRIVATE_KEY` secret is configured in GitHub

2. **Trigger deployment:**
   - Go to GitHub Actions tab
   - Select "Deploy to AWS" workflow
   - Click "Run workflow"
   - Choose whether to skip backup
   - Click "Run workflow"

### Option 3: Deployment Script (If Available)

If you have a deployment script:

```bash
# Run deployment script
./deploy-manual.sh
```

## ⚠️ Critical Deployment Steps

### 1. Run Migrations (MANDATORY)

**This is the most important step!** The migrations add `tenant_id` columns to:
- `hostel_amenities` table
- `hostel_modules` table

**Without running migrations, the application will fail with RLS errors!**

```bash
php artisan migrate --force
```

**Expected migrations:**
- ✅ `2025_11_05_000001_add_tenant_id_to_hostel_amenities`
- ✅ `2025_11_05_000002_add_tenant_id_to_hostel_modules`

### 2. Verify Migrations Ran

```bash
# Check migration status
php artisan migrate:status | grep "2025_11_05"

# Verify columns exist (via psql)
sudo docker exec -it map-hms-app psql -U postgres -d map_hms -c "\d hostel_amenities"
sudo docker exec -it map-hms-app psql -U postgres -d map_hms -c "\d hostel_modules"
```

### 3. Backfill Existing Records (If Any)

The migrations automatically backfill existing records, but verify:

```sql
-- Check for records without tenant_id (should return 0)
SELECT COUNT(*) FROM hostel_amenities WHERE tenant_id IS NULL;
SELECT COUNT(*) FROM hostel_modules WHERE tenant_id IS NULL;
```

### 4. Clear All Caches

```bash
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
php artisan optimize:clear
```

### 5. Restart Services

```bash
# Restart queue workers
php artisan horizon:restart

# Or if using queue:work
php artisan queue:restart

# Restart Docker container (if needed)
sudo docker restart map-hms-app
```

## ✅ Post-Deployment Verification

### 1. Test Onboarding Flow

1. Create a new tenant via onboarding wizard
2. Verify `hostel_amenities` records include `tenant_id`
3. Verify `hostel_modules` records include `tenant_id`
4. Check RLS policies don't block inserts

### 2. Test Tenant Panel Access

- ✅ Campus Manager Panel via tenant subdomain
- ✅ Rector Panel via tenant subdomain
- ✅ College Management Panel via tenant subdomain

### 3. Test OTP Login

- ✅ Via tenant subdomain (correct)
- ✅ Verify tenant context is set

### 4. Test Background Jobs

- ✅ Queue jobs execute without RLS errors
- ✅ Scheduled jobs execute without RLS errors
- ✅ RLS session variable is set during execution

### 5. Run Test Suite

```bash
php artisan test --filter=RLSVerificationTest
php artisan test --filter=SingleDatabaseTenantIsolationTest
```

### 6. Run Smoke Tests

If you have post-deployment smoke tests configured:

```bash
# Via GitHub Actions
# Go to Actions > AWS Post-Deployment Smoke Test > Run workflow
```

Or manually:

```bash
# Check health endpoint
curl https://admin.mapservices.in/api/health

# Check admin panel loads
curl -I https://admin.mapservices.in
```

## 🔍 Monitoring

### Check Application Logs

```bash
# View Laravel logs
sudo docker exec -it map-hms-app tail -f storage/logs/laravel.log

# Check for RLS errors
sudo docker exec -it map-hms-app grep -i "rls\|tenant_id" storage/logs/laravel.log | tail -20
```

### Check PostgreSQL Logs

```bash
# View PostgreSQL logs
sudo docker exec -it map-hms-app tail -f /var/log/postgresql/postgresql.log
```

### Check Queue Status

```bash
# Check Horizon dashboard
# Visit: https://admin.mapservices.in/horizon

# Or check queue stats
php artisan queue:stats
```

## 🐛 Troubleshooting

### Issue: Migrations fail with "tenant_id column does not exist"

**Solution:**
- Ensure migrations are run in order
- Check if columns already exist: `\d hostel_amenities`
- If columns exist but migrations failed, mark as run: `php artisan migrate:status`

### Issue: Onboarding fails with RLS policy violation

**Solution:**
1. Verify `OnboardingWizardService` includes `tenant_id` in inserts
2. Check RLS session variable is set: `SHOW app.current_tenant_id;`
3. Verify middleware is applied to onboarding routes

### Issue: Background jobs fail with RLS errors

**Solution:**
1. Verify jobs call `SetPostgresSessionTenant::setTenantSessionVariable()` at start
2. Verify jobs call `SetPostgresSessionTenant::clearTenantSessionVariable()` in finally block
3. Check job logs for RLS errors

### Issue: Tenant panels return 403 errors

**Solution:**
1. Verify panel is accessed via tenant subdomain (not central domain)
2. Check middleware stack includes `PreventAccessFromCentralDomains`
3. Verify `SetPostgresSessionTenant` middleware is present
4. Check user has correct role for panel access

### Issue: OTP login fails

**Solution:**
1. Verify OTP endpoint is called via tenant subdomain
2. Check `FilamentOtpService` scopes user lookup by `tenant_id`
3. Verify `tenant()` context is available in OTP service

## 📚 Documentation

- **Verification Guide:** `RLS_VERIFICATION_GUIDE.md`
- **Deployment Steps:** `RLS_NEXT_STEPS.md`
- **Fix Summary:** `RLS_FIXES_SUMMARY.md`
- **Detailed Fixes:** `RLS_TENANCY_FIXES_APPLIED.md`
- **Complete Status:** `RLS_FIXES_COMPLETE.md`

## 🚨 Rollback Plan

If deployment causes issues:

1. **Rollback code:**
   ```bash
   git reset --hard HEAD~1
   git push origin main --force
   ```

2. **Rollback migrations (if needed):**
   ```bash
   php artisan migrate:rollback --step=2
   ```

3. **Restart services:**
   ```bash
   sudo docker restart map-hms-app
   ```

## ✅ Success Criteria

- [ ] Migrations run successfully
- [ ] All existing records have `tenant_id` set
- [ ] Onboarding wizard creates records with `tenant_id`
- [ ] Tenant panels are accessible via subdomains
- [ ] OTP login works via tenant subdomains
- [ ] Background jobs execute without RLS errors
- [ ] All tests pass
- [ ] No RLS policy violations in logs

## 📞 Support

For deployment issues:
- Check Laravel logs: `storage/logs/laravel.log`
- Check PostgreSQL logs
- Review RLS policies: `\d+ hostel_amenities` (shows policies)
- Run diagnostic queries in `RLS_VERIFICATION_GUIDE.md`

