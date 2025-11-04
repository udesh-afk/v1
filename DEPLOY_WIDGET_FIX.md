# Dashboard Widget Fix Deployment

## Status
✅ **Code Committed and Pushed**
- Commit: `80a0a9f` - "fix: add error handling to dashboard widgets to prevent 500 errors"
- Files changed:
  - `api/app/Filament/Widgets/SuperAdmin/SuperAdminKpisWidget.php`
  - `api/app/Filament/Widgets/SuperAdmin/SuperAdminStatsWidget.php`

## Next Steps: Deploy to Production

### Option 1: Use Deployment Script (Recommended)

If you have SSH access configured:

```bash
cd /Users/paragmasteh/Downloads/MAP
chmod +x deploy-manual.sh
./deploy-manual.sh
```

This script will:
1. ✅ Create backup
2. ✅ Pull latest code from GitHub
3. ✅ Install dependencies
4. ✅ Run migrations (if any)
5. ✅ Clear all caches
6. ✅ Restart Docker container
7. ✅ Verify deployment

---

### Option 2: Manual SSH Deployment

If you prefer manual deployment:

```bash
# 1. SSH to production server
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# 2. Navigate to project
cd /var/www/map-hms

# 3. Create backup
sudo mkdir -p /var/www/backups/$(date +%Y%m%d_%H%M%S)
sudo cp -r /var/www/map-hms /var/www/backups/$(date +%Y%m%d_%H%M%S)/code

# 4. Pull latest code
git fetch origin main
git reset --hard origin/main

# 5. Install dependencies
sudo docker exec map-hms-app composer install --no-interaction --prefer-dist --optimize-autoloader --no-dev

# 6. Clear caches
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear
sudo docker exec map-hms-app php artisan route:clear
sudo docker exec map-hms-app php artisan view:clear

# 7. Restart container
sudo docker restart map-hms-app

# 8. Wait for services to start
sleep 15

# 9. Verify deployment
curl -I https://admin.mapservices.in/admin
```

---

### Option 3: Quick Deploy (Docker Only)

If you just need to clear caches and restart:

```bash
# SSH to server
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# Pull code and restart
cd /var/www/map-hms
git pull origin main
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear
sudo docker exec map-hms-app php artisan view:clear
sudo docker restart map-hms-app
```

---

## Post-Deployment Verification

After deployment, verify the fix:

1. **Check Dashboard**:
   - Navigate to: https://admin.mapservices.in/admin
   - Login with: admin@mapservices.in / Admin@12345
   - Verify: No 500 errors in browser console
   - Verify: Widgets load correctly

2. **Check Browser Console**:
   - Open DevTools (F12)
   - Check Console tab
   - Should see: No 500 errors from `/livewire/update`
   - Should see: No CORS errors

3. **Check Logs** (if needed):
   ```bash
   ssh -i map-hms-key.pem ec2-user@13.60.92.37
   sudo docker exec map-hms-app tail -f storage/logs/laravel.log
   ```

---

## Expected Results

✅ **Dashboard loads without errors**
✅ **Widgets display correctly** (or show 0s if no data)
✅ **No 500 errors** in browser console
✅ **No CORS errors** for chart.js
✅ **Widgets handle errors gracefully**

---

## Troubleshooting

If widgets still show errors:

1. **Check logs**:
   ```bash
   sudo docker exec map-hms-app tail -100 storage/logs/laravel.log | grep -i "widget\|error"
   ```

2. **Clear cache again**:
   ```bash
   sudo docker exec map-hms-app php artisan cache:clear
   sudo docker exec map-hms-app php artisan config:clear
   ```

3. **Restart container**:
   ```bash
   sudo docker restart map-hms-app
   ```

4. **Check widget configuration**:
   - Verify widgets are registered in `AdminPanelProvider.php`
   - Verify user has "Super Admin" role

---

## Rollback (If Needed)

If deployment causes issues:

```bash
# SSH to server
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# Restore from backup
cd /var/www/map-hms
git checkout <previous-commit-hash>
sudo docker exec map-hms-app composer install
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear
sudo docker restart map-hms-app
```

---

## Deployment Checklist

- [ ] Code pushed to GitHub ✅
- [ ] SSH access configured
- [ ] Backup created
- [ ] Code pulled on production
- [ ] Caches cleared
- [ ] Container restarted
- [ ] Dashboard verified
- [ ] No errors in console
- [ ] Widgets displaying correctly

