# 🚀 Execute AWS Deployment - RLS Fixes

## ✅ Everything is Ready

All deployment files are prepared and ready to execute.

## 🎯 Execute Deployment Now

### Quick Start (Recommended)

```bash
cd api
./deploy-aws-rls-fixes.sh
```

This script will automatically:
1. ✅ SSH into AWS EC2 (13.60.92.37)
2. ✅ Pull latest changes from GitHub
3. ✅ Run migrations (adds tenant_id columns)
4. ✅ Verify migrations
5. ✅ Clear caches
6. ✅ Restart services
7. ✅ Verify deployment

### What You Need

**SSH Access:**
- SSH key configured for `ec2-user@13.60.92.37`
- Test connection: `ssh ec2-user@13.60.92.37`

**If SSH is not configured:**

```bash
# Option 1: Use SSH key file
ssh -i ~/.ssh/your-key.pem ec2-user@13.60.92.37

# Option 2: Configure SSH config
# Add to ~/.ssh/config:
# Host aws-ec2
#   HostName 13.60.92.37
#   User ec2-user
#   IdentityFile ~/.ssh/your-key.pem
```

## 📋 Manual Alternative

If the automated script doesn't work, use manual steps:

```bash
# 1. SSH into AWS EC2
ssh ec2-user@13.60.92.37

# 2. Navigate to deployment directory
cd /var/www/map-hms

# 3. Pull latest changes
git fetch origin main
git reset --hard origin/main

# 4. Run migrations (CRITICAL!)
sudo docker exec map-hms-app php artisan migrate --force

# 5. Clear caches
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear

# 6. Restart services
sudo docker exec map-hms-app php artisan horizon:terminate
sudo docker restart map-hms-app
```

## ⚠️ Critical: Migrations Must Run

**The migrations MUST run successfully!** They add:
- `tenant_id` column to `hostel_amenities` table
- `tenant_id` column to `hostel_modules` table

**Without migrations, the application will fail with RLS errors!**

## ✅ Verify After Deployment

```bash
# Check migrations ran
sudo docker exec map-hms-app php artisan migrate:status | grep "2025_11_05"

# Verify columns exist
sudo docker exec map-hms-app psql -U postgres -d map_hms -c "\d hostel_amenities" | grep tenant_id
sudo docker exec map-hms-app psql -U postgres -d map_hms -c "\d hostel_modules" | grep tenant_id

# Check for errors
sudo docker exec map-hms-app tail -n 50 storage/logs/laravel.log | grep -i "error\|exception"
```

## 🎉 Ready to Execute!

Run the deployment script:

```bash
cd api
./deploy-aws-rls-fixes.sh
```

**That's it!** The script will handle everything automatically.

