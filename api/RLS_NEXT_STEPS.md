# RLS & Tenancy Fixes - Next Steps

## ✅ Completed Fixes

All RLS and tenancy fixes have been applied:

1. **Onboarding Service** - Fixed `tenant_id` scoping for `hostel_amenities` and `hostel_modules`
2. **Database Migrations** - Added `tenant_id` columns to `hostel_amenities` and `hostel_modules`
3. **Filament Panel Providers** - Added required middleware (`PreventAccessFromCentralDomains`, `SetPostgresSessionTenant`)
4. **OTP Service** - Fixed tenant scoping for user lookups
5. **Background Jobs** - Added tenant session variable management for all jobs
6. **Direct DB Writes** - Verified and fixed `tenant_id` in all direct inserts

## 📋 Deployment Checklist

### 1. Run Migrations

```bash
# On production/staging
php artisan migrate

# Verify migrations ran
php artisan migrate:status | grep "2025_11_05"
```

Expected migrations:
- ✅ `2025_11_05_000001_add_tenant_id_to_hostel_amenities`
- ✅ `2025_11_05_000002_add_tenant_id_to_hostel_modules`

### 2. Verify Database Schema

```sql
-- Check columns exist
\d hostel_amenities
\d hostel_modules

-- Verify all records have tenant_id (should return 0)
SELECT COUNT(*) FROM hostel_amenities WHERE tenant_id IS NULL;
SELECT COUNT(*) FROM hostel_modules WHERE tenant_id IS NULL;
```

### 3. Test Onboarding Flow

1. Create a new tenant via onboarding wizard
2. Verify `hostel_amenities` records include `tenant_id`
3. Verify `hostel_modules` records include `tenant_id`
4. Check RLS policies don't block the inserts

### 4. Test Tenant Panel Access

1. **Campus Manager Panel:**
   - Access via tenant subdomain: `http://<tenant>.localhost/campus-manager`
   - Verify login works
   - Check RLS session variable is set

2. **Rector Panel:**
   - Access via tenant subdomain: `http://<tenant>.localhost/rector`
   - Verify login works

3. **College Management Panel:**
   - Access via tenant subdomain: `http://<tenant>.localhost/college-mgmt`
   - Verify login works

### 5. Test OTP Login

1. **Via Tenant Subdomain (Correct):**
   ```bash
   curl -X POST http://tenant1.localhost/api/v1/auth/otp/send \
     -H "Content-Type: application/json" \
     -d '{"phone": "+919876543210"}'
   ```

2. Verify OTP is sent and tenant context is set
3. Verify user lookup is scoped by `tenant_id`

### 6. Test Background Jobs

1. **Queue Jobs:**
   ```bash
   php artisan queue:work --once
   ```

2. **Scheduled Jobs:**
   ```bash
   php artisan schedule:run
   ```

3. Verify RLS session variable is set during job execution:
   ```sql
   SHOW app.current_tenant_id;
   ```

### 7. Run Tests

```bash
# Run RLS verification tests
php artisan test --filter=RLSVerificationTest

# Run tenant isolation tests
php artisan test --filter=SingleDatabaseTenantIsolationTest

# Run all tests
php artisan test
```

## 🔍 Verification Guide

See `RLS_VERIFICATION_GUIDE.md` for detailed verification steps.

## 🐛 Common Issues & Solutions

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

## 📝 Files Changed

### Core Services
- `app/Services/Onboarding/OnboardingWizardService.php`
- `app/Services/FilamentOtpService.php`
- `app/Services/OfflineQueueService.php`

### Filament Providers
- `app/Providers/Filament/CampusManagerPanelProvider.php`
- `app/Providers/Filament/RectorPanelProvider.php`
- `app/Providers/Filament/CollegeMgmtPanelProvider.php`

### Background Jobs
- `app/Jobs/Attendance/OpenSessionsForTenantJob.php`
- `app/Jobs/Attendance/ActivateSessionsJob.php`
- `app/Jobs/Attendance/CloseSessionsJob.php`
- `app/Jobs/AttendanceEnsureTodayJob.php`
- `app/Jobs/AttendanceCloseJob.php`
- `app/Jobs/ChecklistAutoCreateDailyJob.php`
- `app/Jobs/GenerateExportJob.php`
- `app/Jobs/ExportOutPassesJob.php`

### Controllers & Pages
- `app/Http/Controllers/Api/V1/Staff/GuardController.php`
- `app/Filament/Pages/Admin/ReportIndex.php`

### Migrations
- `database/migrations/2025_11_05_000001_add_tenant_id_to_hostel_amenities.php`
- `database/migrations/2025_11_05_000002_add_tenant_id_to_hostel_modules.php`

### Tests
- `tests/Feature/RLS/RLSVerificationTest.php`

## 📚 Documentation

- `RLS_VERIFICATION_GUIDE.md` - Detailed verification steps
- `RLS_FIXES_SUMMARY.md` - Summary of all fixes applied
- `RLS_TENANCY_FIXES_APPLIED.md` - Detailed fix documentation

## 🚀 Deployment Order

1. **Deploy Code Changes** (all files above)
2. **Run Migrations** (database schema updates)
3. **Verify Database** (check columns and RLS policies)
4. **Test Onboarding** (create new tenant)
5. **Test Panel Access** (verify tenant panels work)
6. **Test OTP Login** (verify tenant OTP works)
7. **Test Background Jobs** (verify jobs work with RLS)
8. **Run Test Suite** (verify all tests pass)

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

For issues:
- Check Laravel logs: `storage/logs/laravel.log`
- Check PostgreSQL logs
- Review RLS policies: `\d+ hostel_amenities` (shows policies)
- Run diagnostic queries in `RLS_VERIFICATION_GUIDE.md`

