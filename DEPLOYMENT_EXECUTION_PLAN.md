# Deployment Execution Plan

## Status: Ready to Execute

The deployment script is ready. When you have database access, follow these steps.

## Pre-Deployment Checklist

- [ ] Database credentials configured in `.env`
- [ ] Database connection tested
- [ ] Backup scripts ready
- [ ] Maintenance window scheduled
- [ ] Team notified

## Deployment Steps

### Option 1: Automated Deployment (Recommended)

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Run deployment script (dry-run first)
DRY_RUN=true ./deploy-single-database.sh

# Review output, then run actual deployment
./deploy-single-database.sh
```

### Option 2: Manual Deployment

Follow these commands in order:

#### Step 1: Backup Databases (CRITICAL)

```bash
# Backup central database
pg_dump -h localhost -U map_user -d map_central > backup_central_$(date +%Y%m%d_%H%M%S).sql

# Backup all tenant databases
for db in $(psql -h localhost -U map_user -l -t | grep tenant_ | awk '{print $1}'); do
    pg_dump -h localhost -U map_user -d $db > backup_${db}_$(date +%Y%m%d_%H%M%S).sql
done

# Verify backups
ls -lh backup_*.sql
```

#### Step 2: Run Migrations

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Run migrations
php artisan migrate --force

# Verify migrations ran
php artisan migrate:status | grep -E "(Pending|Ran)"

# Expected: Should see RLS migration ran
# 2025_11_04_162353_enable_postgresql_rls_policies - Ran
```

#### Step 3: Run Tests

```bash
# Run tenant isolation tests
php artisan test --filter=SingleDatabaseTenantIsolationTest

# Or run all tests
php artisan test

# Expected: All tests should pass
```

#### Step 4: Consolidate Data (If Applicable)

```bash
# Dry-run first to see what would be migrated
php artisan tenants:consolidate --dry-run

# Review output, verify counts match
# Then run actual consolidation
php artisan tenants:consolidate --force

# Verify consolidation
# Check record counts match between tenant DB and central DB
```

#### Step 5: Verify Functionality

```bash
# Test tenant isolation
# 1. Login as tenant user
# 2. Verify only their tenant's data is visible
# 3. Try to access another tenant's data (should fail)
# 4. Login as Super Admin
# 5. Verify all tenants' data is visible

# Test onboarding flow
# 1. Create new tenant via onboarding wizard
# 2. Verify data created with correct tenant_id
# 3. Verify ready checks work
# 4. Verify tenant can login
```

## Post-Deployment Verification

### Immediate Checks (First 5 minutes)

- [ ] No errors in application logs: `storage/logs/laravel.log`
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

```bash
# 1. Stop application
sudo systemctl stop php-fpm
# or
sudo supervisorctl stop all

# 2. Restore databases
psql -h localhost -U map_user -d map_central < backup_central_TIMESTAMP.sql

# 3. Revert code
git revert HEAD
# or
git reset --hard COMMIT_HASH

# 4. Re-enable DatabaseTenancyBootstrapper
# Edit config/tenancy.php

# 5. Restart application
sudo systemctl start php-fpm
```

## Troubleshooting

### Issue: Database connection fails
**Solution:** Verify credentials in `.env` file

### Issue: Migrations fail
**Solution:** Check database permissions, verify connection

### Issue: Tests fail
**Solution:** Verify test database setup, check fixtures

### Issue: Consolidation fails
**Solution:** Check tenant database names, verify access

## Support

For issues during deployment:
1. Check logs: `storage/logs/laravel.log`
2. Check PostgreSQL logs
3. Review migration guide
4. Run diagnostic queries

## Next Steps

1. **Schedule deployment** - Choose maintenance window
2. **Notify team** - Inform stakeholders
3. **Run deployment** - Execute using script or manual steps
4. **Monitor** - Watch for issues first 24 hours
5. **Verify** - Confirm all functionality works

