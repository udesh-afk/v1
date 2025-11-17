# 🚀 Deploy OTP Endpoint Fix

**Date:** November 13, 2025  
**Action Required:** Deploy code changes to fix OTP endpoints

---

## 📋 Summary

OTP endpoints (`/api/v1/mobile/auth/send-otp` and `/api/v1/mobile/auth/verify-otp`) are returning 500 errors. Code has been updated with improved error handling and proper controller instantiation.

---

## 🔧 What Changed

**File:** `api/routes/api.php`

**Changes:**
1. ✅ Changed controller instantiation from `new` to `app()` (Laravel service container)
2. ✅ Added comprehensive error handling with logging
3. ✅ Added proper JSON error responses
4. ✅ Added validation exception handling

---

## 🚀 Deployment Steps

### 1. Pull Latest Code
```bash
cd /path/to/project
git pull origin main
# or
git fetch origin
git merge origin/main
```

### 2. Clear All Caches
```bash
php artisan route:clear
php artisan config:clear
php artisan cache:clear
php artisan view:clear
php artisan optimize:clear
```

### 3. Rebuild Caches
```bash
php artisan route:cache
php artisan config:cache
php artisan optimize
```

### 4. Restart Application
```bash
# If using Docker
docker-compose restart app
# or
docker restart <container-name>

# If using systemd
sudo systemctl restart php8.2-fpm
sudo systemctl restart nginx
# or
sudo systemctl restart php-fpm
sudo systemctl restart apache2
```

### 5. Test Endpoints
```bash
# Test Send OTP
curl -X POST "https://admin.mapservices.in/api/v1/mobile/auth/send-otp" \
  -H "X-Tenant-Code: STXAV" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"phone":"9999999999"}' \
  -v

# Test Verify OTP (use OTP from send-otp response or 123456 for bypass)
curl -X POST "https://admin.mapservices.in/api/v1/mobile/auth/verify-otp" \
  -H "X-Tenant-Code: STXAV" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"phone":"9999999999","otp":"123456","device_name":"student-app"}' \
  -v
```

---

## ✅ Expected Results

### Success (200 OK)
```json
{
  "data": {
    "message": "OTP sent successfully",
    "expires_in": 300
  }
}
```

### Error (with details now)
```json
{
  "errors": {
    "status": 500,
    "code": "INTERNAL_ERROR",
    "title": "Internal Server Error",
    "detail": "Actual error message"
  }
}
```

---

## 🔍 If Still Getting Errors

### Check Laravel Logs
```bash
tail -f storage/logs/laravel.log
```

**Look for:**
- `OTP send error` entries
- `OTP verify error` entries
- Full error messages with file/line numbers

### Common Issues

1. **Database Connection:**
   - Check if tenant database is accessible
   - Verify database credentials

2. **User Not Found:**
   - Check if user exists in tenant database
   - Verify phone number format

3. **Cache Issues:**
   - Clear all caches again
   - Restart services

---

## 📞 Report Back

After deployment, please provide:
1. ✅ Deployment status (success/failure)
2. ✅ Test results (200 OK or error)
3. ✅ Laravel log entries (if errors)
4. ✅ Any error messages

---

## 📝 Files Changed

- `api/routes/api.php` - OTP route error handling

**No other files changed.**

---

**Priority:** 🔴 **URGENT** - Blocks user authentication  
**Status:** ✅ **READY TO DEPLOY**





