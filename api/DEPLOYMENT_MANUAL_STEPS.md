# Manual AWS Deployment - Step-by-Step Guide

## Prerequisites

- SSH access to AWS EC2 instance (13.60.92.37)
- SSH key configured for `ec2-user@13.60.92.37`
- Access to Docker container: `map-hms-app`

## Option A: Automated Script (Recommended)

### 1. Run the deployment script

```bash
cd api
./deploy-aws-rls-fixes.sh
```

The script will:
- ✅ Pull latest changes from GitHub
- ✅ Run migrations (adds tenant_id columns)
- ✅ Verify migrations ran successfully
- ✅ Clear all caches
- ✅ Restart services
- ✅ Verify deployment

## Option B: Manual Commands (Step-by-Step)

### Step 1: SSH into AWS EC2

```bash
ssh ec2-user@13.60.92.37
```

### Step 2: Navigate to deployment directory

```bash
cd /var/www/map-hms
```

### Step 3: Pull latest changes

```bash
# Check current commit
git log --oneline -1

# Pull latest changes
git fetch origin main
git reset --hard origin/main

# Verify new commit
git log --oneline -1
```

**Expected output:**
```
1f84622 fix(api): RLS and tenancy compliance fixes
```

### Step 4: Run migrations (CRITICAL!)

```bash
# Enter Docker container
sudo docker exec -it map-hms-app bash

# Run migrations
php artisan migrate --force

# Check migration status
php artisan migrate:status | grep "2025_11_05"

# Exit container
exit
```

**Expected migrations:**
- ✅ `2025_11_05_000001_add_tenant_id_to_hostel_amenities`
- ✅ `2025_11_05_000002_add_tenant_id_to_hostel_modules`

### Step 5: Verify migrations

```bash
# Check hostel_amenities table has tenant_id column
sudo docker exec map-hms-app psql -U postgres -d map_hms -c "\d hostel_amenities" | grep "tenant_id"

# Check hostel_modules table has tenant_id column
sudo docker exec map-hms-app psql -U postgres -d map_hms -c "\d hostel_modules" | grep "tenant_id"

# Check for records without tenant_id (should return 0)
sudo docker exec map-hms-app psql -U postgres -d map_hms -c "SELECT COUNT(*) FROM hostel_amenities WHERE tenant_id IS NULL;"
sudo docker exec map-hms-app psql -U postgres -d map_hms -c "SELECT COUNT(*) FROM hostel_modules WHERE tenant_id IS NULL;"
```

### Step 6: Clear caches

```bash
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear
sudo docker exec map-hms-app php artisan route:clear
sudo docker exec map-hms-app php artisan view:clear
sudo docker exec map-hms-app php artisan optimize:clear
```

### Step 7: Restart services

```bash
# Restart Horizon (if using)
sudo docker exec map-hms-app php artisan horizon:terminate

# Restart Docker container
sudo docker restart map-hms-app

# Wait for container to start
sleep 5

# Verify container is running
sudo docker ps | grep map-hms-app
```

### Step 8: Verify deployment

```bash
# Check container status
sudo docker ps | grep map-hms-app

# Check recent logs for errors
sudo docker exec map-hms-app tail -n 20 storage/logs/laravel.log | grep -i "error\|exception" | tail -5

# Run verification tests
sudo docker exec map-hms-app php artisan test --filter=RLSVerificationTest
```

## Post-Deployment Verification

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

### 5. Monitor Logs

```bash
# Watch Laravel logs
sudo docker exec map-hms-app tail -f storage/logs/laravel.log

# Check for RLS errors
sudo docker exec map-hms-app grep -i "rls\|tenant_id" storage/logs/laravel.log | tail -20
```

## Troubleshooting

### Issue: SSH connection fails

**Solution:**
- Verify SSH key is configured: `ssh -i ~/.ssh/your-key.pem ec2-user@13.60.92.37`
- Check security group allows SSH access
- Verify EC2 instance is running

### Issue: Git pull fails

**Solution:**
- Check internet connection
- Verify GitHub credentials
- Check deployment directory permissions: `sudo chown -R ec2-user:ec2-user /var/www/map-hms`

### Issue: Migrations fail

**Solution:**
- Check database connection: `sudo docker exec map-hms-app php artisan db:show`
- Verify migrations exist: `ls -la database/migrations/2025_11_05_*`
- Check Laravel logs: `sudo docker exec map-hms-app tail -f storage/logs/laravel.log`

### Issue: Docker container not running

**Solution:**
- Check container status: `sudo docker ps -a | grep map-hms-app`
- Start container: `sudo docker start map-hms-app`
- Check container logs: `sudo docker logs map-hms-app`

### Issue: Services not restarting

**Solution:**
- Check container status: `sudo docker ps | grep map-hms-app`
- Restart container: `sudo docker restart map-hms-app`
- Check system resources: `free -h` and `df -h`

## Rollback Plan

If deployment causes issues:

### 1. Rollback code

```bash
cd /var/www/map-hms
git reset --hard HEAD~1
git push origin main --force
```

### 2. Rollback migrations (if needed)

```bash
sudo docker exec map-hms-app php artisan migrate:rollback --step=2
```

### 3. Restart services

```bash
sudo docker restart map-hms-app
```

## Success Criteria

- [ ] Migrations ran successfully
- [ ] All existing records have `tenant_id` set
- [ ] Onboarding wizard creates records with `tenant_id`
- [ ] Tenant panels are accessible via subdomains
- [ ] OTP login works via tenant subdomains
- [ ] Background jobs execute without RLS errors
- [ ] All tests pass
- [ ] No RLS policy violations in logs

## Support

For deployment issues:
- Check Laravel logs: `storage/logs/laravel.log`
- Check PostgreSQL logs
- Review RLS policies: `\d+ hostel_amenities` (shows policies)
- Run diagnostic queries in `RLS_VERIFICATION_GUIDE.md`

