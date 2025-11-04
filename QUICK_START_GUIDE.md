# Quick Start Guide - Single Database Migration

## ✅ Implementation Complete

All code changes are complete and ready for deployment. This guide provides quick steps to get started.

## Prerequisites

- PostgreSQL database access
- Laravel application deployed
- Backup of existing databases (if applicable)

## Quick Deployment Steps

### 1. Deploy Code Changes

```bash
# Pull latest code
git pull origin main

# Verify changes are present
git log --oneline -5
```

### 2. Run Migrations

```bash
# Run migrations on central database
php artisan migrate

# Verify migrations completed
php artisan migrate:status
```

**Expected:** RLS migration should run: `2025_11_04_162353_enable_postgresql_rls_policies`

### 3. Consolidate Existing Data (If Applicable)

If you have existing tenant databases:

```bash
# Dry run first - see what would be migrated
php artisan tenants:consolidate --dry-run

# Review output, then run actual consolidation
php artisan tenants:consolidate --force
```

### 4. Run Tests

```bash
# Run tenant isolation tests
php artisan test --filter=SingleDatabaseTenantIsolationTest

# Or run all tests
php artisan test
```

### 5. Verify Functionality

**Test Tenant Isolation:**
1. Login as tenant user
2. Verify only their tenant's data is visible
3. Try to access another tenant's data (should fail)
4. Login as Super Admin
5. Verify all tenants' data is visible

**Test Onboarding:**
1. Create new tenant via onboarding wizard
2. Verify data created with correct tenant_id
3. Verify ready checks work
4. Verify tenant can login

## Key Changes Summary

### Architecture
- **Before:** Database-per-tenant (one database per tenant)
- **After:** Single shared database with tenant_id scoping

### Isolation
- **Application Level:** TenantScope global scope
- **Database Level:** PostgreSQL RLS policies

### Models Updated
- `Campus`, `Hostel`, `Student`, `Room` - Added TenantScoped trait
- `User` - Already has tenant_id (no trait needed)

### Services Updated
- `ReadyCheckService` - Queries central DB directly
- `OnboardingWizardService` - Removed database creation
- `StaffProvisioner` - Sets tenant_id on all records

## Troubleshooting

### Issue: Queries returning wrong tenant data

**Solution:** Verify TenantScope is applied:
```php
// Check query includes tenant_id filter
$query = Campus::query();
$sql = $query->toSql();
// Should include WHERE campuses.tenant_id = ?
```

### Issue: RLS policies blocking queries

**Solution:** Check PostgreSQL session variable:
```sql
SHOW app.current_tenant_id;
```

### Issue: Performance issues

**Solution:** Verify indexes on tenant_id:
```sql
\d+ campuses
-- Should show index on tenant_id
```

## Documentation

- **Full Migration Guide:** `SINGLE_DATABASE_MIGRATION_GUIDE.md`
- **Deployment Checklist:** `DEPLOYMENT_CHECKLIST.md`
- **Implementation Summary:** `SINGLE_DATABASE_IMPLEMENTATION_SUMMARY.md`
- **Verification Summary:** `VERIFICATION_SUMMARY.md`

## Support

If you encounter issues:
1. Check logs: `storage/logs/laravel.log`
2. Check PostgreSQL logs
3. Review migration guide
4. Run diagnostic queries

## Next Steps

After successful deployment:
1. Monitor for issues (first 24 hours)
2. Verify tenant isolation
3. Check query performance
4. Update monitoring/alerts
5. Train team on new architecture
