# RLS & Tenancy Fixes Verification Guide

This guide helps verify that all RLS and tenancy fixes have been applied correctly.

## Prerequisites

1. Database migrations must be run:
   ```bash
   php artisan migrate
   ```

2. Verify migrations ran:
   ```bash
   php artisan migrate:status | grep "2025_11_05"
   ```

   Expected migrations:
   - `2025_11_05_000001_add_tenant_id_to_hostel_amenities`
   - `2025_11_05_000002_add_tenant_id_to_hostel_modules`

## Verification Checklist

### 1. Database Schema Verification

Check that `tenant_id` columns exist:

```sql
-- Check hostel_amenities table
\d hostel_amenities
-- Should show tenant_id column

-- Check hostel_modules table
\d hostel_modules
-- Should show tenant_id column

-- Verify all records have tenant_id (should return 0)
SELECT COUNT(*) FROM hostel_amenities WHERE tenant_id IS NULL;
SELECT COUNT(*) FROM hostel_modules WHERE tenant_id IS NULL;
```

### 2. Onboarding Service Verification

**Test Onboarding Flow:**
1. Create a new tenant via onboarding wizard
2. Verify `hostel_amenities` records include `tenant_id`:
   ```sql
   SELECT tenant_id, hostel_id, amenity_id 
   FROM hostel_amenities 
   WHERE hostel_id = '<hostel_id_from_onboarding>';
   ```
3. Verify `hostel_modules` records include `tenant_id`:
   ```sql
   SELECT tenant_id, hostel_id, module_id 
   FROM hostel_modules 
   WHERE hostel_id = '<hostel_id_from_onboarding>';
   ```

**Expected:** All records should have the correct `tenant_id` matching the onboarding tenant.

### 3. Filament Panel Middleware Verification

**Test Tenant Panel Access:**

1. **Campus Manager Panel:**
   - Access via tenant subdomain: `http://<tenant>.localhost/campus-manager`
   - Verify middleware stack includes:
     - `PreventAccessFromCentralDomains`
     - `SetPostgresSessionTenant`
   - Check logs for RLS session variable:
     ```sql
     SHOW app.current_tenant_id;
     -- Should show tenant UUID when accessing panel
     ```

2. **Rector Panel:**
   - Access via tenant subdomain: `http://<tenant>.localhost/rector`
   - Same verification as above

3. **College Management Panel:**
   - Access via tenant subdomain: `http://<tenant>.localhost/college-mgmt`
   - Same verification as above

### 4. OTP Service Verification

**Test OTP Login:**

1. **Via Tenant Subdomain (Correct):**
   ```bash
   curl -X POST http://tenant1.localhost/api/v1/auth/otp/send \
     -H "Content-Type: application/json" \
     -d '{"phone": "+919876543210"}'
   ```

2. Verify OTP is sent and tenant context is set

3. **Verify user lookup is scoped by tenant:**
   ```php
   // In FilamentOtpService, verify user lookup uses tenant_id
   $user = User::where('phone', $phone)
       ->where('tenant_id', tenant()->id)
       ->first();
   ```

### 5. Background Jobs Verification

**Test Jobs with RLS Session:**

1. **OpenSessionsForTenantJob:**
   ```bash
   php artisan queue:work --once --queue=default
   # Dispatch job and verify RLS session is set
   ```

2. **ActivateSessionsJob:**
   ```bash
   php artisan schedule:run
   # Check logs for tenant session variable
   ```

3. **Verify RLS Session Variable:**
   - Check PostgreSQL logs during job execution
   - Verify `SET app.current_tenant_id = '<uuid>'` is called
   - Verify `SET app.current_tenant_id = NULL` is called after processing

### 6. Direct DB Writes Verification

**Check all direct DB writes include `tenant_id`:**

Files to verify:
- `app/Filament/Pages/Admin/ReportIndex.php` - reports table
- `app/Http/Controllers/Api/V1/Staff/GuardController.php` - gate_entries table
- `app/Services/OfflineQueueService.php` - gate_entries, attendance_logs, out_passes

**Expected:** All inserts should include `tenant_id` from `tenant()->id` or `auth()->user()->tenant_id`.

### 7. RLS Policy Enforcement

**Test RLS Policies:**

1. **As Tenant User:**
   ```sql
   -- Set tenant session
   SET app.current_tenant_id = '<tenant_uuid>';
   
   -- Try to query hostel_amenities
   SELECT * FROM hostel_amenities;
   -- Should only return records where tenant_id = current_tenant_id
   
   -- Try to insert without tenant_id (should fail)
   INSERT INTO hostel_amenities (hostel_id, amenity_id) 
   VALUES ('<hostel_id>', '<amenity_id>');
   -- Should fail with RLS policy violation
   ```

2. **As Super Admin (NULL session):**
   ```sql
   -- Clear tenant session (Super Admin)
   SET app.current_tenant_id = NULL;
   
   -- Should be able to see all records
   SELECT * FROM hostel_amenities;
   -- Should return all records (if RLS allows NULL)
   ```

## Automated Testing

Run the existing test suite:

```bash
# Run tenant isolation tests
php artisan test --filter=SingleDatabaseTenantIsolationTest

# Run all tests
php artisan test
```

## Common Issues & Solutions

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

## Next Steps

After verification:

1. ✅ All checks pass → Deploy to staging
2. ⚠️ Issues found → Review specific error and fix
3. 📝 Update documentation with any findings

## Support

For issues:
- Check Laravel logs: `storage/logs/laravel.log`
- Check PostgreSQL logs
- Review RLS policies: `\d+ hostel_amenities` (shows policies)
- Run diagnostic queries in this guide

