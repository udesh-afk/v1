# AWS Single Database Deployment Guide

## Status: Ready for Deployment

This guide covers deploying the single database migration to AWS.

## Prerequisites

- ✅ AWS EC2 instance access (13.60.92.37)
- ✅ SSH key file (map-hms-key.pem)
- ✅ RDS Aurora PostgreSQL access
- ✅ Docker access (if using Docker on EC2)

## Deployment Options

### Option 1: Automated Deployment (Recommended)

Use the automated deployment script:

```bash
cd /Users/paragmasteh/Downloads/MAP/scripts
./deploy-single-database-to-aws.sh
```

The script will:
1. Backup all databases (central + tenant)
2. Pull latest code from GitHub
3. Install dependencies
4. Run migrations (including RLS migration)
5. Consolidate tenant databases (if applicable)
6. Run tests
7. Clear caches
8. Restart services
9. Health check

### Option 2: Manual Deployment

Follow these steps manually:

#### Step 1: Connect to EC2

```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
```

#### Step 2: Backup Databases

```bash
cd /var/www/html/MAP/api
mkdir -p backups/$(date +%Y%m%d_%H%M%S)
cd backups/$(date +%Y%m%d_%H%M%S)

# Backup central database
PGPASSWORD=$(grep DB_PASSWORD ../.env | cut -d '=' -f2) \
pg_dump -h $(grep DB_HOST ../.env | cut -d '=' -f2) \
        -U $(grep DB_USERNAME ../.env | cut -d '=' -f2) \
        -d $(grep DB_DATABASE ../.env | cut -d '=' -f2) \
        > central_$(date +%Y%m%d_%H%M%S).sql

# Backup tenant databases (if any)
PGPASSWORD=$(grep DB_PASSWORD ../.env | cut -d '=' -f2) \
psql -h $(grep DB_HOST ../.env | cut -d '=' -f2) \
     -U $(grep DB_USERNAME ../.env | cut -d '=' -f2) \
     -d postgres \
     -t -c "SELECT datname FROM pg_database WHERE datname LIKE 'tenant_%';" \
     > tenant_databases.txt

while read db; do
    if [ -n "$db" ]; then
        PGPASSWORD=$(grep DB_PASSWORD ../.env | cut -d '=' -f2) \
        pg_dump -h $(grep DB_HOST ../.env | cut -d '=' -f2) \
                -U $(grep DB_USERNAME ../.env | cut -d '=' -f2) \
                -d $db \
                > ${db}_$(date +%Y%m%d_%H%M%S).sql
    fi
done < tenant_databases.txt
```

#### Step 3: Pull Latest Code

```bash
cd /var/www/html/MAP
git fetch origin
git pull origin main
```

#### Step 4: Install Dependencies

```bash
cd /var/www/html/MAP/api
composer install --no-dev --optimize-autoloader
```

#### Step 5: Run Migrations

```bash
php artisan migrate --force
```

Verify RLS migration ran:
```bash
php artisan migrate:status | grep "2025_11_04_162353_enable_postgresql_rls_policies"
```

#### Step 6: Consolidate Tenant Databases (If Applicable)

```bash
# Dry-run first
php artisan tenants:consolidate --dry-run

# Review output, then run actual consolidation
php artisan tenants:consolidate --force
```

#### Step 7: Run Tests

```bash
php artisan test --filter=SingleDatabaseTenantIsolationTest
```

#### Step 8: Clear Caches

```bash
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear
```

#### Step 9: Restart Services

```bash
sudo systemctl restart php-fpm
sudo systemctl restart httpd
```

Or if using Docker:
```bash
sudo docker restart map-hms-app
```

#### Step 10: Health Check

```bash
curl -f http://localhost/healthz
```

## Post-Deployment Verification

### 1. Verify Tenant Isolation

```bash
# Login as tenant user
# Verify only their tenant's data is visible
# Try to access another tenant's data (should fail)
# Login as Super Admin
# Verify all tenants' data is visible
```

### 2. Test Onboarding Flow

```bash
# Create new tenant via onboarding wizard
# Verify data created with correct tenant_id
# Verify ready checks work
# Verify tenant can login
```

### 3. Monitor Logs

```bash
# Application logs
tail -f storage/logs/laravel.log

# PostgreSQL logs (if accessible)
# Check RDS CloudWatch logs

# Web server logs
sudo tail -f /var/log/httpd/error_log
```

### 4. Check Performance

```bash
# Monitor query performance
# Check connection pool usage
# Monitor RLS policy performance
```

## Rollback Plan

If issues occur:

### 1. Stop Application

```bash
sudo systemctl stop php-fpm
sudo systemctl stop httpd
# Or
sudo docker stop map-hms-app
```

### 2. Restore Databases

```bash
cd /var/www/html/MAP/api/backups/TIMESTAMP

# Restore central database
PGPASSWORD=$(grep DB_PASSWORD ../../.env | cut -d '=' -f2) \
psql -h $(grep DB_HOST ../../.env | cut -d '=' -f2) \
     -U $(grep DB_USERNAME ../../.env | cut -d '=' -f2) \
     -d $(grep DB_DATABASE ../../.env | cut -d '=' -f2) \
     < central_TIMESTAMP.sql

# Restore tenant databases
for sql in tenant_*.sql; do
    db=$(echo $sql | cut -d '_' -f1-2)
    PGPASSWORD=$(grep DB_PASSWORD ../../.env | cut -d '=' -f2) \
    psql -h $(grep DB_HOST ../../.env | cut -d '=' -f2) \
         -U $(grep DB_USERNAME ../../.env | cut -d '=' -f2) \
         -d $db \
         < $sql
done
```

### 3. Revert Code

```bash
cd /var/www/html/MAP
git revert HEAD
# Or
git reset --hard COMMIT_HASH
```

### 4. Re-enable DatabaseTenancyBootstrapper

Edit `config/tenancy.php`:
```php
'bootstrappers' => [
    Stancl\Tenancy\Bootstrappers\DatabaseTenancyBootstrapper::class, // Re-enable
    // ...
],
```

### 5. Restart Services

```bash
sudo systemctl start php-fpm
sudo systemctl start httpd
# Or
sudo docker start map-hms-app
```

## Troubleshooting

### Issue: Migration fails

**Solution:**
1. Check database connection
2. Verify RDS security groups allow access
3. Check PostgreSQL logs
4. Verify user permissions

### Issue: Consolidation fails

**Solution:**
1. Verify tenant database names
2. Check database access
3. Review consolidation command output
4. Check PostgreSQL logs

### Issue: Tests fail

**Solution:**
1. Verify test database setup
2. Check fixtures
3. Review test output
4. Check application logs

### Issue: Performance issues

**Solution:**
1. Verify indexes on tenant_id
2. Check query plans
3. Monitor connection pool
4. Review RLS policy performance

## Support

For issues during deployment:
1. Check logs: `storage/logs/laravel.log`
2. Check PostgreSQL logs (RDS CloudWatch)
3. Review migration guide
4. Run diagnostic queries

## Next Steps

1. **Schedule deployment** - Choose maintenance window
2. **Notify team** - Inform stakeholders
3. **Run deployment** - Execute using script or manual steps
4. **Monitor** - Watch for issues first 24 hours
5. **Verify** - Confirm all functionality works

