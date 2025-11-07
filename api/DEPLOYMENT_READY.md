# 🚀 Deployment Ready - RLS Fixes

## ✅ All Files Ready

All deployment files have been created and are ready:

- ✅ `deploy-aws-rls-fixes.sh` - Automated deployment script
- ✅ `DEPLOYMENT_MANUAL_STEPS.md` - Step-by-step manual guide
- ✅ `QUICK_DEPLOY.sh` - Quick deployment wrapper
- ✅ `DEPLOYMENT_INSTRUCTIONS.md` - Complete deployment guide
- ✅ `DEPLOYMENT_SUMMARY.md` - Deployment summary

## 🎯 Quick Start

### Option 1: Run Automated Script

```bash
cd api
./deploy-aws-rls-fixes.sh
```

### Option 2: Quick Deploy (with confirmation)

```bash
cd api
./QUICK_DEPLOY.sh
```

### Option 3: Manual Steps

Follow the detailed guide:
```bash
cat api/DEPLOYMENT_MANUAL_STEPS.md
```

## ⚠️ Prerequisites

Before running the deployment script, ensure:

1. **SSH Access Configured:**
   ```bash
   # Test SSH connection
   ssh ec2-user@13.60.92.37
   ```

2. **SSH Key Permissions:**
   ```bash
   chmod 600 ~/.ssh/your-key.pem
   ```

3. **GitHub Access:**
   - Code is already pushed to GitHub (✅ Done)
   - AWS EC2 has access to pull from GitHub

## 📋 What Will Happen

The deployment script will:

1. ✅ **Pull Latest Changes** - Get commit `1f84622` from GitHub
2. ✅ **Run Migrations** - Add `tenant_id` columns to `hostel_amenities` and `hostel_modules`
3. ✅ **Verify Migrations** - Check columns exist and backfill existing records
4. ✅ **Clear Caches** - Clear all Laravel caches
5. ✅ **Restart Services** - Restart Docker container and Horizon
6. ✅ **Verify Deployment** - Check container status and logs

## 🚨 Critical Step: Migrations

**The migrations MUST run successfully!** They add:
- `tenant_id` column to `hostel_amenities` table
- `tenant_id` column to `hostel_modules` table

**Without migrations, the application will fail with RLS errors!**

## ✅ Verification After Deployment

After deployment, verify:

1. **Check Migrations:**
   ```bash
   sudo docker exec map-hms-app php artisan migrate:status | grep "2025_11_05"
   ```

2. **Verify Columns:**
   ```bash
   sudo docker exec map-hms-app psql -U postgres -d map_hms -c "\d hostel_amenities" | grep tenant_id
   sudo docker exec map-hms-app psql -U postgres -d map_hms -c "\d hostel_modules" | grep tenant_id
   ```

3. **Check for Errors:**
   ```bash
   sudo docker exec map-hms-app tail -n 50 storage/logs/laravel.log | grep -i "error\|exception"
   ```

4. **Run Tests:**
   ```bash
   sudo docker exec map-hms-app php artisan test --filter=RLSVerificationTest
   ```

## 🐛 Troubleshooting

### SSH Connection Fails

**Solution:**
- Verify SSH key is configured: `ssh -i ~/.ssh/your-key.pem ec2-user@13.60.92.37`
- Check security group allows SSH (port 22)
- Verify EC2 instance is running

### Git Pull Fails

**Solution:**
- Check internet connection on EC2
- Verify GitHub credentials/config
- Check deployment directory permissions

### Migrations Fail

**Solution:**
- Check database connection: `sudo docker exec map-hms-app php artisan db:show`
- Verify migrations exist: `ls -la database/migrations/2025_11_05_*`
- Check Laravel logs: `sudo docker exec map-hms-app tail -f storage/logs/laravel.log`

### Container Not Running

**Solution:**
- Check container: `sudo docker ps -a | grep map-hms-app`
- Start container: `sudo docker start map-hms-app`
- Check logs: `sudo docker logs map-hms-app`

## 📞 Support

If you encounter issues:

1. Check Laravel logs: `storage/logs/laravel.log`
2. Check PostgreSQL logs
3. Review deployment guide: `DEPLOYMENT_MANUAL_STEPS.md`
4. Review verification guide: `RLS_VERIFICATION_GUIDE.md`

## 🎉 Ready to Deploy!

All files are ready. Run the deployment script when ready:

```bash
cd api
./deploy-aws-rls-fixes.sh
```

