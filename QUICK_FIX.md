# Quick Fix - AWS Cache Configuration

## Fastest Method (If Git Bash is installed)

Just run:
```cmd
fix_cache_simple.bat
```

## Manual Method (Copy & Paste)

### Step 1: Fix SSH Key Permissions (Git Bash)
```bash
chmod 400 map-hms-key.pem
```

### Step 2: Connect to AWS
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
```

### Step 3: Run These Commands on Server
```bash
cd /var/www/map-hms
cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
sed -i 's/^CACHE_STORE=.*/CACHE_STORE=database/' .env || echo 'CACHE_STORE=database' >> .env
grep CACHE_STORE .env
sudo docker exec map-hms-app php artisan cache:table
sudo docker exec map-hms-app php artisan migrate --force
sudo docker exec map-hms-app php artisan cache:clear
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan route:clear
sudo docker exec map-hms-app php artisan view:clear
sudo docker restart map-hms-app
echo "✅ Cache fix completed!"
```

### Step 4: Verify
```bash
# Test API
curl https://admin.mapservices.in/api/v1/healthz
```

## One-Line Command (Git Bash)

```bash
chmod 400 map-hms-key.pem && ssh -i map-hms-key.pem ec2-user@13.60.92.37 "cd /var/www/map-hms && cp .env .env.backup.\$(date +%Y%m%d_%H%M%S) && (grep -q ^CACHE_STORE .env && sed -i 's/^CACHE_STORE=.*/CACHE_STORE=database/' .env || echo 'CACHE_STORE=database' >> .env) && grep CACHE_STORE .env && sudo docker exec map-hms-app php artisan cache:table 2>/dev/null && sudo docker exec map-hms-app php artisan migrate --force && sudo docker exec map-hms-app php artisan cache:clear && sudo docker exec map-hms-app php artisan config:clear && sudo docker exec map-hms-app php artisan route:clear && sudo docker exec map-hms-app php artisan view:clear && sudo docker restart map-hms-app && echo '✅ Cache fix completed!'"
```

## After Fix

1. **Rebuild mobile app**:
   ```bash
   cd mobile
   npx react-native run-android
   ```

2. **Test login**:
   - Phone: `+919876543210`
   - OTP: `123456`
   - Should NOT show "server configuration error"

3. **Check profile**:
   - Should load student data from AWS

