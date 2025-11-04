# Single Database Deployment Checklist

## Pre-Deployment Verification ✅

### Code Changes Verification

- [x] **TenantScope Global Scope Created**
  - ✅ `app/Models/Traits/TenantScope.php` - Global scope for tenant filtering
  - ✅ `app/Models/Traits/TenantScoped.php` - Trait for models

- [x] **Models Updated**
  - ✅ `Campus` - Added TenantScoped trait, tenant_id in fillable
  - ✅ `Hostel` - Added TenantScoped trait, tenant_id in fillable
  - ✅ `Student` - Added TenantScoped trait, tenant_id in fillable
  - ✅ `Room` - Added TenantScoped trait, tenant_id in fillable
  - ✅ `User` - tenant_id already in fillable (no TenantScoped - intentional for Super Admin)

- [x] **Config Updated**
  - ✅ `config/tenancy.php` - Removed DatabaseTenancyBootstrapper
  - ✅ `config/tenancy.php` - Re-enabled CacheTenancyBootstrapper

- [x] **Services Updated**
  - ✅ `ReadyCheckService` - Removed tenancy()->initialize()
  - ✅ `OnboardingWizardService` - Removed database creation/migration
  - ✅ `StaffProvisioner` - Already sets tenant_id (from previous fixes)

- [x] **Tenant Lifecycle Events Updated**
  - ✅ `TenancyServiceProvider` - Removed CreateDatabase, MigrateDatabase, DeleteDatabase jobs

- [x] **Middleware Created**
  - ✅ `SetPostgresSessionTenant` - Sets PostgreSQL session variable for RLS
  - ✅ Registered in `TenancyServiceProvider`

- [x] **Database Security**
  - ✅ RLS migration created: `2025_11_04_162353_enable_postgresql_rls_policies.php`

- [x] **Data Migration Tools**
  - ✅ `ConsolidateTenantDatabases` command created

- [x] **Testing**
  - ✅ Test suite created: `SingleDatabaseTenantIsolationTest.php`

- [x] **Documentation**
  - ✅ Migration guide created
  - ✅ Implementation summary created

## Deployment Steps

### Step 1: Pre-Deployment Backup ⚠️ CRITICAL

```bash
# Backup central database
pg_dump -h localhost -U map_user -d map_central > backup_central_$(date +%Y%m%d_%H%M%S).sql

# Backup all tenant databases
for db in $(psql -h localhost -U map_user -l -t | grep tenant_ | awk '{print $1}'); do
    pg_dump -h localhost -U map_user -d $db > backup_${db}_$(date +%Y%m%d_%H%M%S).sql
done
```

**Verify:**
- [ ] All backups completed successfully
- [ ] Backup files are accessible
- [ ] Backup sizes are reasonable

### Step 2: Deploy Code Changes

```bash
# On staging/production server
cd /path/to/api

# Pull latest code
git pull origin main

# Verify changes
git log --oneline -10
```

**Verify:**
- [ ] Code changes are present
- [ ] No merge conflicts
- [ ] All files are updated

### Step 3: Run Migrations

```bash
# Run migrations on central database
php artisan migrate

# Verify migrations ran successfully
php artisan migrate:status | grep -E "(Pending|Ran)"
```

**Verify:**
- [ ] All migrations completed successfully
- [ ] RLS migration ran: `2025_11_04_162353_enable_postgresql_rls_policies`
- [ ] No migration errors

**Expected Output:**
```
✅ 2025_11_04_162353_enable_postgresql_rls_policies - Ran
```

### Step 4: Consolidate Existing Data (If Applicable)

**If you have existing tenant databases with data:**

```bash
# Dry run first - see what would be migrated
php artisan tenants:consolidate --dry-run

# Review output - verify tenant counts match
# Then run actual consolidation
php artisan tenants:consolidate --force

# Or consolidate specific tenant
php artisan tenants:consolidate --tenant=uuid-here --force
```

**Verify:**
- [ ] Dry run shows expected data
- [ ] Record counts match between tenant DB and central DB
- [ ] All records have tenant_id set
- [ ] No errors during consolidation

### Step 5: Verify Tenant Isolation

```bash
# Run test suite
php artisan test --filter=SingleDatabaseTenantIsolationTest

# Or run all tests
php artisan test
```

**Verify:**
- [ ] All tests pass
- [ ] Tenant isolation works correctly
- [ ] Super Admin can see all tenants
- [ ] Regular users only see their tenant

### Step 6: Manual Verification

**Test Tenant Isolation:**
1. Login as tenant1 user
2. Verify only tenant1 data is visible
3. Try to access tenant2 data (should fail)
4. Login as Super Admin
5. Verify all tenants' data is visible

**Test Onboarding Flow:**
1. Create new tenant via onboarding wizard
2. Verify data created with correct tenant_id
3. Verify ready checks work
4. Verify tenant can login

**Test API Endpoints:**
1. Test tenant-specific API routes
2. Verify tenant_id filtering works
3. Test cross-tenant access (should be denied)

### Step 7: Performance Verification

```bash
# Check database indexes
psql -h localhost -U map_user -d map_central -c "\d+ campuses"
psql -h localhost -U map_user -d map_central -c "\d+ hostels"

# Verify indexes on tenant_id
# Should see indexes like: idx_campuses_tenant_id
```

**Verify:**
- [ ] Indexes exist on tenant_id columns
- [ ] Query performance is acceptable
- [ ] Connection pool usage is normal

### Step 8: Monitor for Issues

**Watch for:**
- [ ] Any errors in logs: `storage/logs/laravel.log`
- [ ] PostgreSQL logs for RLS issues
- [ ] Performance degradation
- [ ] Tenant isolation issues

**Monitor:**
- [ ] Application logs
- [ ] PostgreSQL logs
- [ ] Query performance
- [ ] Connection pool usage

## Post-Deployment Verification

### Immediate Checks (First 5 minutes)

- [ ] No errors in application logs
- [ ] No errors in PostgreSQL logs
- [ ] All tenants can login
- [ ] All tenants can access their data
- [ ] Super Admin can access all tenants

### Extended Monitoring (First 24 hours)

- [ ] No tenant isolation issues
- [ ] Query performance is acceptable
- [ ] No connection pool exhaustion
- [ ] No RLS policy violations
- [ ] All features working correctly

## Rollback Plan

If critical issues occur:

### Step 1: Stop Application

```bash
# Stop application to prevent new connections
sudo systemctl stop php-fpm
# or
sudo supervisorctl stop all
```

### Step 2: Restore Databases

```bash
# Restore central database
psql -h localhost -U map_user -d map_central < backup_central_TIMESTAMP.sql

# Restore tenant databases
for db in tenant_*; do
    psql -h localhost -U map_user -d $db < backup_${db}_TIMESTAMP.sql
done
```

### Step 3: Revert Code Changes

```bash
# Revert to previous commit
git revert HEAD
# or
git reset --hard COMMIT_HASH
```

### Step 4: Re-enable DatabaseTenancyBootstrapper

Edit `config/tenancy.php`:
```php
'bootstrappers' => [
    Stancl\Tenancy\Bootstrappers\DatabaseTenancyBootstrapper::class, // Re-enable
    // ...
],
```

### Step 5: Remove TenantScoped Traits

Remove `use Traits\TenantScoped;` from models:
- Campus
- Hostel
- Student
- Room

### Step 6: Restart Application

```bash
sudo systemctl start php-fpm
# or
sudo supervisorctl start all
```

## Troubleshooting

### Issue: Queries returning data from wrong tenant

**Solution:**
1. Verify TenantScope is applied:
   ```php
   $query = Campus::query();
   $sql = $query->toSql();
   // Should include WHERE tenant_id = ?
   ```
2. Check user's tenant_id is set correctly
3. Verify Super Admin check in TenantScope

### Issue: RLS policies blocking queries

**Solution:**
1. Check PostgreSQL session variable:
   ```sql
   SHOW app.current_tenant_id;
   ```
2. Verify middleware is running
3. Check middleware priority in TenancyServiceProvider

### Issue: Performance issues

**Solution:**
1. Verify indexes on tenant_id:
   ```sql
   \d+ campuses
   -- Should show index on tenant_id
   ```
2. Check query plans:
   ```sql
   EXPLAIN ANALYZE SELECT * FROM campuses WHERE tenant_id = 'uuid';
   ```
3. Monitor connection pool usage

## Support Contacts

- **Development Team**: [Your team contact]
- **Database Admin**: [DB admin contact]
- **DevOps**: [DevOps contact]

## Notes

- All tenant data is now in single shared database
- Tenant isolation is enforced via TenantScope (application level) and RLS (database level)
- No database switching occurs - all queries use central database
- Super Admin can bypass TenantScope to see all tenants
- Regular users can only see their tenant's data

