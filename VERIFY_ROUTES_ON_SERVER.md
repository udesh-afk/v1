# 🔍 Verify Routes on Server

## ❌ Current Issue

Routes are still returning 404. We need to verify routes are actually registered on the server.

## 📋 Diagnostic Commands for Colleague

Ask your colleague to run these commands on AWS server:

### Step 1: Verify Code Was Pulled

```bash
cd /var/www/map-hms
git log -1 --oneline
```

**Should show**: `fix(api): Add mobile-compatible routes for tenant-specific endpoints`

**If not**, pull code:
```bash
git fetch origin clean-main
git checkout clean-main
git reset --hard origin/clean-main
```

### Step 2: Verify Routes File Has Our Changes

```bash
sudo docker exec map-hms-app grep -A 10 "Tenant-specific routes accessible via central domain" routes/api.php
```

**Should show**: The comment and routes we added

**If not**, code wasn't pulled correctly!

### Step 3: Check for Syntax Errors

```bash
sudo docker exec map-hms-app php artisan route:list 2>&1 | head -20
```

**Should show**: List of routes (no errors)

**If errors**, there's a syntax error in routes file!

### Step 4: Check if Routes Are Registered

```bash
sudo docker exec map-hms-app php artisan route:list --path=api/v1 | grep -E "(dashboard|gate-passes|attendance)"
```

**Should show**:
```
GET|HEAD  api/v1/dashboard
GET|HEAD  api/v1/gate-passes
GET|HEAD  api/v1/attendance
```

**If empty**, routes aren't registered!

### Step 5: Clear ALL Caches (Do This!)

```bash
sudo docker exec map-hms-app php artisan route:clear
sudo docker exec map-hms-app php artisan route:cache
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan config:cache
sudo docker exec map-hms-app php artisan cache:clear
sudo docker exec map-hms-app php artisan view:clear
sudo docker exec map-hms-app php artisan optimize:clear
```

### Step 6: Restart Container

```bash
sudo docker restart map-hms-app
sleep 10
```

### Step 7: Verify Routes Again

```bash
sudo docker exec map-hms-app php artisan route:list --path=api/v1 | grep dashboard
```

**Should show**: `GET|HEAD  api/v1/dashboard`

## 🐛 If Routes Still Not Showing

**Check Laravel logs**:
```bash
sudo docker exec map-hms-app tail -100 storage/logs/laravel.log | grep -i "error\|exception\|route"
```

**Check if routes file is correct**:
```bash
sudo docker exec map-hms-app cat routes/api.php | tail -250 | head -50
```

**Should show**: Our routes section starting with `Route::prefix('v1')->group(function () {`

## ✅ Expected Result

After running above commands, routes should be registered and accessible at:
- `/api/v1/dashboard`
- `/api/v1/gate-passes`
- `/api/v1/attendance`
- etc.

---

**Share this with your colleague to diagnose the issue!**

