# 🚨 Urgent: OTP Endpoints Returning 500 Errors

**Date:** November 13, 2025  
**Issue:** `/api/v1/mobile/auth/send-otp` and `/api/v1/mobile/auth/verify-otp` are returning 500 Server Error

---

## 🔍 Problem

**Test Results:**
- ✅ `/api/v1/tenants` → **200 OK** (working)
- ❌ `/api/v1/mobile/auth/send-otp` → **500 Server Error**
- ❌ `/api/v1/mobile/auth/verify-otp` → **500 Server Error**
- ✅ `/api/v1/dashboard` → **401 Unauthorized** (working, needs auth)

---

## 🎯 Impact

**Critical:** Users cannot authenticate because OTP endpoints are failing.

---

## 🔧 Immediate Actions Required

### Step 1: Check Laravel Logs

```bash
# SSH into server
ssh user@your-server

# Check Laravel logs
tail -f storage/logs/laravel.log
```

**Look for:**
- Error messages related to `AuthController`
- Database connection errors
- Missing class errors
- Tenancy initialization errors

---

### Step 2: Test OTP Endpoint Directly

```bash
curl -X POST "https://admin.mapservices.in/api/v1/mobile/auth/send-otp" \
  -H "X-Tenant-Code: STXAV" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"phone":"9999999999"}' \
  -v
```

**Expected:** Should return 200 OK with success message  
**Actual:** Returning 500 Server Error

---

### Step 3: Verify Controller Exists

```bash
# Check if AuthController exists
ls -la app/Http/Controllers/Api/V1/AuthController.php

# Check controller methods
grep -n "sendOtp\|verifyOtp" app/Http/Controllers/Api/V1/AuthController.php
```

---

### Step 4: Check Route Registration

```bash
# List mobile auth routes
php artisan route:list --path=mobile/auth

# Should show:
# POST   api/v1/mobile/auth/send-otp
# POST   api/v1/mobile/auth/verify-otp
```

---

## 🐛 Common Causes

### Cause 1: Controller Method Missing

**Symptom:** `Method [sendOtp] does not exist`  
**Fix:** Ensure `AuthController` has `sendOtp()` and `verifyOtp()` methods

---

### Cause 2: Database Connection Error

**Symptom:** `SQLSTATE[HY000] [2002] Connection refused`  
**Fix:** Check database configuration and connection

---

### Cause 3: Tenancy Not Initialized

**Symptom:** `Call to a member function on null`  
**Fix:** Verify tenancy initialization in route closure

---

### Cause 4: Missing Dependencies

**Symptom:** `Class '...' not found`  
**Fix:** Run `composer install` and `composer dump-autoload`

---

## 🔍 Diagnostic Commands

Run these commands to diagnose:

```bash
# 1. Check Laravel version
php artisan --version

# 2. Clear all caches
php artisan route:clear
php artisan config:clear
php artisan cache:clear
php artisan view:clear

# 3. Rebuild caches
php artisan route:cache
php artisan config:cache

# 4. Check autoload
composer dump-autoload

# 5. Check PHP errors
php -l app/Http/Controllers/Api/V1/AuthController.php

# 6. Test route directly
php artisan tinker
>>> $tenant = \App\Models\Tenant::where('code', 'STXAV')->first();
>>> tenancy()->initialize($tenant);
>>> $controller = new \App\Http\Controllers\Api\V1\AuthController();
>>> $request = new \Illuminate\Http\Request();
>>> $request->merge(['phone' => '9999999999']);
>>> $controller->sendOtp($request);
```

---

## 📋 Route Code Reference

The routes are defined in `routes/api.php`:

```php
Route::prefix('v1/mobile')->group(function () {
    Route::post('/auth/send-otp', function (\Illuminate\Http\Request $request) {
        $tenantCode = $request->header('X-Tenant-Code');
        // ... tenancy initialization ...
        $controller = new \App\Http\Controllers\Api\V1\AuthController();
        return $controller->sendOtp($request);
    });
    
    Route::post('/auth/verify-otp', function (\Illuminate\Http\Request $request) {
        $tenantCode = $request->header('X-Tenant-Code');
        // ... tenancy initialization ...
        $controller = new \App\Http\Controllers\Api\V1\AuthController();
        return $controller->verifyOtp($request);
    });
});
```

---

## ✅ Expected Behavior

### Send OTP Request:
```bash
POST /api/v1/mobile/auth/send-otp
Headers:
  X-Tenant-Code: STXAV
  Content-Type: application/json
Body:
  { "phone": "9999999999" }
```

**Expected Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

### Verify OTP Request:
```bash
POST /api/v1/mobile/auth/verify-otp
Headers:
  X-Tenant-Code: STXAV
  Content-Type: application/json
Body:
  {
    "phone": "9999999999",
    "otp": "123456",
    "device_name": "student-app"
  }
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "user": {
      "id": 1,
      "name": "Student Name",
      "phone": "9999999999",
      "role": "Student"
    }
  }
}
```

---

## 🚀 Quick Fix Steps

1. **Check logs:** `tail -f storage/logs/laravel.log`
2. **Clear caches:** `php artisan route:clear && php artisan config:clear`
3. **Rebuild caches:** `php artisan route:cache && php artisan config:cache`
4. **Restart services:** Restart PHP-FPM/Nginx or Docker container
5. **Test again:** Run the curl command above

---

## 📝 Report Back

Please provide:
1. ✅ Laravel log error messages
2. ✅ Result of `php artisan route:list --path=mobile/auth`
3. ✅ Result of curl test
4. ✅ Any error messages from diagnostic commands

---

**Priority:** 🔴 **CRITICAL** - Blocks user authentication  
**Status:** ⚠️ **INVESTIGATING**






