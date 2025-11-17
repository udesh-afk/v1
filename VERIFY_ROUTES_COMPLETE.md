# 🔍 Complete Route Verification Guide

**Date:** November 13, 2025  
**Purpose:** Verify that `/api/v1/dashboard` and other tenant-specific routes are working

---

## ✅ What We Know Works

Your colleague confirmed:
- ✅ `/api/v1/mobile/tenant/feature-flags` → **200 OK**
- ✅ `/api/v1/mobile/dashboard` → **401 Unauthorized** (route exists, needs auth)

---

## 🎯 What We Need to Verify

The mobile app calls these endpoints (without `/mobile/` prefix):
- `/api/v1/dashboard` ← **This is what we need to verify**
- `/api/v1/auth/me`
- `/api/v1/gate-passes`
- `/api/v1/attendance`
- `/api/v1/notices`

---

## 📋 Step-by-Step Verification

### Step 1: Verify Routes Are Registered

Run this command on the server to see if routes are registered:

```bash
php artisan route:list --path=api/v1 | grep -E "(dashboard|auth/me|gate-passes|attendance|notices)"
```

**Expected Output:**
```
GET|HEAD  api/v1/dashboard
GET|HEAD  api/v1/auth/me
GET|HEAD  api/v1/gate-passes
POST      api/v1/gate-passes
GET|HEAD  api/v1/attendance
GET|HEAD  api/v1/notices
```

**If routes don't appear:**
1. Clear route cache: `php artisan route:clear`
2. Rebuild route cache: `php artisan route:cache`
3. Restart container: `docker-compose restart app` (or your restart command)

---

### Step 2: Test Dashboard Endpoint (No Auth)

Test without authentication token (should return 401):

```bash
curl -X GET "https://admin.mapservices.in/api/v1/dashboard" \
  -H "X-Tenant-Code: STXAV" \
  -H "Accept: application/json" \
  -v
```

**Expected Result:**
- **Status Code:** `401 Unauthorized`
- **Response:** `{"message":"Unauthenticated."}`
- **NOT:** `404 Not Found` (this would mean route doesn't exist)

---

### Step 3: Test Profile Endpoint (No Auth)

```bash
curl -X GET "https://admin.mapservices.in/api/v1/auth/me" \
  -H "X-Tenant-Code: STXAV" \
  -H "Accept: application/json" \
  -v
```

**Expected Result:**
- **Status Code:** `401 Unauthorized`
- **Response:** `{"message":"Unauthenticated."}`

---

### Step 4: Test Gate Passes Endpoint (No Auth)

```bash
curl -X GET "https://admin.mapservices.in/api/v1/gate-passes" \
  -H "X-Tenant-Code: STXAV" \
  -H "Accept: application/json" \
  -v
```

**Expected Result:**
- **Status Code:** `401 Unauthorized`
- **Response:** `{"message":"Unauthenticated."}`

---

## 🔧 If Routes Return 404

If any of the above endpoints return **404 Not Found**, follow these steps:

### Fix 1: Verify Routes File Was Updated

Check if the routes file contains our new routes:

```bash
grep -A 5 "Tenant-specific routes accessible via central domain" routes/api.php
```

Should show:
```php
// Tenant-specific routes accessible via central domain with X-Tenant-Code header
// These routes proxy to tenant-specific controllers for mobile app
// Mobile app calls these via admin.mapservices.in/api/v1/{endpoint} with X-Tenant-Code header
Route::prefix('v1')->group(function () {
    // Helper function to initialize tenancy...
```

### Fix 2: Clear All Caches

```bash
php artisan route:clear
php artisan config:clear
php artisan cache:clear
php artisan route:cache
php artisan config:cache
```

### Fix 3: Restart Services

```bash
# If using Docker
docker-compose restart app

# If using systemd
sudo systemctl restart php8.2-fpm
sudo systemctl restart nginx
```

### Fix 4: Verify Code Was Pulled

```bash
cd /path/to/your/app
git log --oneline -5
```

Should see commit: `"fix(api): Remove auth:sanctum middleware from mobile routes..."`

---

## 📊 Test Results Template

Copy and fill this out:

```
✅ Route Registration:
   - api/v1/dashboard: [ ] Found  [ ] Not Found
   - api/v1/auth/me: [ ] Found  [ ] Not Found
   - api/v1/gate-passes: [ ] Found  [ ] Not Found

✅ Endpoint Tests:
   - GET /api/v1/dashboard: [ ] 401  [ ] 404  [ ] 500  [ ] Other: ___
   - GET /api/v1/auth/me: [ ] 401  [ ] 404  [ ] 500  [ ] Other: ___
   - GET /api/v1/gate-passes: [ ] 401  [ ] 404  [ ] 500  [ ] Other: ___

✅ Cache Status:
   - Route cache cleared: [ ] Yes  [ ] No
   - Route cache rebuilt: [ ] Yes  [ ] No
   - Config cache cleared: [ ] Yes  [ ] No
   - Services restarted: [ ] Yes  [ ] No
```

---

## 🚨 Common Issues

### Issue 1: Routes Return 404
**Cause:** Route cache not cleared or routes not registered  
**Fix:** Run `php artisan route:clear && php artisan route:cache`

### Issue 2: Routes Return 500
**Cause:** Controller class not found or middleware error  
**Fix:** Check Laravel logs: `tail -f storage/logs/laravel.log`

### Issue 3: Routes Return 401 (Expected!)
**Status:** ✅ **This is CORRECT!**  
**Meaning:** Route exists and is working, just needs authentication token

---

## 📝 Notes

- **401 Unauthorized** = Route exists, authentication required ✅
- **404 Not Found** = Route doesn't exist ❌
- **500 Internal Server Error** = Route exists but has an error ⚠️

The mobile app will handle 401 responses by prompting for login.  
404 responses mean the route isn't registered and needs fixing.

---

## ✅ Success Criteria

Routes are working correctly when:
1. ✅ `php artisan route:list` shows routes registered
2. ✅ Endpoints return **401** (not 404) without auth token
3. ✅ Endpoints return **200** with valid auth token (test after login)

---

**Next Steps:** Once routes return 401 (not 404), the mobile app can authenticate and use these endpoints!







