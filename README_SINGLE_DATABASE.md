# Single Database Architecture - README

## Quick Links

- **📖 Migration Guide:** [`SINGLE_DATABASE_MIGRATION_GUIDE.md`](./SINGLE_DATABASE_MIGRATION_GUIDE.md)
- **✅ Deployment Checklist:** [`DEPLOYMENT_CHECKLIST.md`](./DEPLOYMENT_CHECKLIST.md)
- **🚀 Quick Start:** [`QUICK_START_GUIDE.md`](./QUICK_START_GUIDE.md)
- **📋 Implementation Summary:** [`SINGLE_DATABASE_IMPLEMENTATION_SUMMARY.md`](./SINGLE_DATABASE_IMPLEMENTATION_SUMMARY.md)
- **📊 Final Report:** [`FINAL_IMPLEMENTATION_REPORT.md`](./FINAL_IMPLEMENTATION_REPORT.md)

## What Changed?

### Architecture
- **Before:** Database-per-tenant (one database per tenant)
- **After:** Single shared PostgreSQL database with `tenant_id` scoping

### Isolation
- **Application Level:** `TenantScope` global scope (automatic filtering)
- **Database Level:** PostgreSQL Row Level Security (RLS) policies

### Benefits
- ✅ Simpler operations (single database)
- ✅ Better performance (single connection pool)
- ✅ Easier debugging (all data in one place)
- ✅ Stronger security (RLS at database level)

## Quick Deployment

```bash
# 1. Backup databases (CRITICAL)
pg_dump -h localhost -U map_user -d map_central > backup_central_$(date +%Y%m%d_%H%M%S).sql

# 2. Deploy code
git pull origin main

# 3. Run migrations
php artisan migrate

# 4. Run tests
php artisan test --filter=SingleDatabaseTenantIsolationTest

# 5. Consolidate data (if applicable)
php artisan tenants:consolidate --dry-run
php artisan tenants:consolidate --force
```

## Documentation

### For Deployment
1. **Start here:** [`DEPLOYMENT_CHECKLIST.md`](./DEPLOYMENT_CHECKLIST.md)
2. **Quick reference:** [`QUICK_START_GUIDE.md`](./QUICK_START_GUIDE.md)
3. **Full guide:** [`SINGLE_DATABASE_MIGRATION_GUIDE.md`](./SINGLE_DATABASE_MIGRATION_GUIDE.md)

### For Understanding
1. **Architecture:** [`SINGLE_DATABASE_IMPLEMENTATION_SUMMARY.md`](./SINGLE_DATABASE_IMPLEMENTATION_SUMMARY.md)
2. **Full report:** [`FINAL_IMPLEMENTATION_REPORT.md`](./FINAL_IMPLEMENTATION_REPORT.md)
3. **Verification:** [`VERIFICATION_SUMMARY.md`](./VERIFICATION_SUMMARY.md)

## Key Commands

```bash
# Run migrations
php artisan migrate

# Run tenant isolation tests
php artisan test --filter=SingleDatabaseTenantIsolationTest

# Consolidate tenant databases (dry-run)
php artisan tenants:consolidate --dry-run

# Consolidate tenant databases (actual)
php artisan tenants:consolidate --force

# Check migration status
php artisan migrate:status
```

## Troubleshooting

### Issue: Queries returning wrong tenant data
**Solution:** Verify TenantScope is applied correctly

### Issue: RLS policies blocking queries
**Solution:** Check PostgreSQL session variable: `SHOW app.current_tenant_id;`

### Issue: Performance issues
**Solution:** Verify indexes on `tenant_id` columns

See [`SINGLE_DATABASE_MIGRATION_GUIDE.md`](./SINGLE_DATABASE_MIGRATION_GUIDE.md) for detailed troubleshooting.

## Status

✅ **Implementation Complete - Ready for Deployment**

All code changes are complete, tested, and documented. Ready for staging deployment.

## Support

For issues or questions:
- Check logs: `storage/logs/laravel.log`
- Review migration guide
- Check PostgreSQL logs
- Run diagnostic queries

