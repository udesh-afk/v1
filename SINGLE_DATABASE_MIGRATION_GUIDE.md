# Single Database Migration Guide

## Overview

This guide documents the migration from **database-per-tenant** architecture to **single shared PostgreSQL database** with `tenant_id` scoping.

## Architecture Changes

### Before (Database-Per-Tenant)
- **Central Database**: `tenants`, `users`, `domains`, `roles`, `permissions`
- **Tenant Databases** (one per tenant): `campuses`, `hostels`, `rooms`, `students`, etc.
- Database switching via `DatabaseTenancyBootstrapper`
- Context switching via `tenancy()->initialize()`

### After (Single Shared Database)
- **Single Shared Database**: All tables in one PostgreSQL database
- All tables have `tenant_id` column for tenant isolation
- Tenant isolation enforced via:
  1. **TenantScope** global scope (application level)
  2. **PostgreSQL RLS** policies (database level)
- No database switching - queries filtered by `tenant_id` automatically

## Benefits

1. **Simpler Operations**
   - Single database to backup
   - Single migration to run
   - Simpler monitoring

2. **Better Performance**
   - Single connection pool
   - Better query optimization
   - Easier indexing

3. **Easier Debugging**
   - All data in one place
   - No context switching issues
   - Simpler queries

4. **Stronger Security**
   - RLS enforces isolation at DB level
   - Can't accidentally query wrong tenant
   - Simpler audit trail

## Implementation Summary

### Completed Changes

1. ✅ **Removed DatabaseTenancyBootstrapper**
   - Updated `config/tenancy.php`
   - Re-enabled `CacheTenancyBootstrapper` (safe with single DB)

2. ✅ **Created TenantScope Global Scope**
   - `app/Models/Traits/TenantScope.php` - Global scope for automatic filtering
   - `app/Models/Traits/TenantScoped.php` - Trait for models to use

3. ✅ **Updated Models**
   - Added `TenantScoped` trait to: `Campus`, `Hostel`, `Student`, `Room`
   - Added `tenant_id` to fillable
   - Updated `tenant()` relationships to use `belongsTo`

4. ✅ **Updated Services**
   - `ReadyCheckService` - Removed `tenancy()->initialize()`, queries central DB directly
   - `OnboardingWizardService` - Removed database creation/migration, sets tenant_id explicitly
   - `StaffProvisioner` - Sets tenant_id on all records

5. ✅ **Updated Tenant Lifecycle Events**
   - Removed `CreateDatabase` and `DeleteDatabase` jobs
   - Removed `MigrateDatabase` job (migrations run once)

6. ✅ **Created PostgreSQL RLS Policies**
   - Migration: `2025_11_04_162353_enable_postgresql_rls_policies.php`
   - Sets `app.current_tenant_id` session variable via middleware

7. ✅ **Created Consolidation Script**
   - `app/Console/Commands/ConsolidateTenantDatabases.php`
   - Migrates data from tenant databases to central database

## Migration Steps

### Step 1: Pre-Migration Checklist

- [ ] Backup all databases (central + all tenant databases)
- [ ] Document current tenant count
- [ ] Document data volume per tenant
- [ ] Test migration on staging environment
- [ ] Schedule maintenance window

### Step 2: Deploy Code Changes

1. **Deploy updated code** to staging/production
2. **Run migrations** on central database:
   ```bash
   php artisan migrate
   ```
   This will:
   - Add `tenant_id` columns to all tenant tables (if not already present)
   - Enable PostgreSQL RLS policies

3. **Verify migrations** completed successfully:
   ```bash
   php artisan migrate:status
   ```

### Step 3: Consolidate Existing Tenant Data

If you have existing tenant databases with data:

1. **Dry run** to see what would be migrated:
   ```bash
   php artisan tenants:consolidate --dry-run
   ```

2. **Consolidate all tenants**:
   ```bash
   php artisan tenants:consolidate --force
   ```

3. **Or consolidate specific tenant**:
   ```bash
   php artisan tenants:consolidate --tenant=uuid-here --force
   ```

4. **Verify data** after consolidation:
   - Check record counts match
   - Verify `tenant_id` is set on all records
   - Test tenant isolation

### Step 4: Post-Migration Verification

1. **Test tenant isolation**:
   - Login as tenant user
   - Verify only their tenant data is visible
   - Verify Super Admin can see all tenants

2. **Test onboarding flow**:
   - Create new tenant via onboarding wizard
   - Verify data is created with correct `tenant_id`
   - Verify ready checks work

3. **Test API endpoints**:
   - Test tenant-specific API routes
   - Verify tenant_id filtering works
   - Test cross-tenant access (should be denied)

4. **Performance testing**:
   - Test query performance with all tenants
   - Verify indexes are working
   - Monitor connection pool usage

### Step 5: Cleanup (Optional)

After successful migration and verification:

1. **Archive tenant databases** (don't delete yet - keep for rollback)
2. **Update documentation**
3. **Update monitoring/alerts**
4. **Train team on new architecture**

## Rollback Plan

If issues occur after migration:

1. **Restore from backup**:
   - Restore central database backup
   - Restore tenant database backups

2. **Revert code changes**:
   - Re-enable `DatabaseTenancyBootstrapper` in config
   - Revert model changes (remove TenantScoped trait)
   - Revert service changes

3. **Run tenant migrations**:
   ```bash
   php artisan tenants:migrate
   ```

## Configuration Changes

### Environment Variables

No new environment variables required. The following are still used:
- `DB_CONNECTION=pgsql` - Database connection
- `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` - Database credentials

### Removed Dependencies

- No need for per-tenant database management
- No need for `tenants:migrate` command (migrations run once)

## Testing

### Unit Tests

Test that TenantScope works correctly:
```php
// Test tenant isolation
$tenant1 = Tenant::factory()->create();
$tenant2 = Tenant::factory()->create();

// Create records for tenant1
Campus::factory()->create(['tenant_id' => $tenant1->id]);

// Should only see tenant1 records
$this->actingAs($tenant1User);
$campuses = Campus::all();
$this->assertCount(1, $campuses);
```

### Integration Tests

Test multi-tenant queries:
```php
// Test Super Admin can see all tenants
$this->actingAs($superAdmin);
$allCampuses = Campus::withoutGlobalScope(TenantScope::class)->get();
// Should see all tenants' campuses
```

### E2E Tests

Test full onboarding flow:
1. Create tenant via onboarding wizard
2. Verify data created with correct tenant_id
3. Login as tenant user
4. Verify only their data is visible

## Troubleshooting

### Issue: Queries returning data from wrong tenant

**Solution**: Verify TenantScope is applied correctly:
```php
// Check if TenantScope is applied
$query = Campus::query();
$sql = $query->toSql();
// Should include WHERE tenant_id = ?
```

### Issue: RLS policies blocking queries

**Solution**: Verify PostgreSQL session variable is set:
```sql
-- Check current session variable
SHOW app.current_tenant_id;
```

### Issue: Performance issues

**Solution**: 
1. Verify indexes on `tenant_id`:
   ```sql
   \d+ campuses
   -- Should show index on tenant_id
   ```
2. Verify query plans:
   ```sql
   EXPLAIN ANALYZE SELECT * FROM campuses WHERE tenant_id = 'uuid';
   ```

## Support

For issues or questions:
1. Check logs: `storage/logs/laravel.log`
2. Check PostgreSQL logs
3. Run diagnostic queries
4. Contact development team

