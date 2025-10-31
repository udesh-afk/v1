# Rector Panel OTP Login CSRF Fix

## Issue
"Page expired" (419 CSRF error) when clicking "Send OTP" button in Rector panel OTP login.

## Root Cause
CSRF token validation failing due to session cookie configuration issues for localhost subdomains.

## Fixes Applied

### 1. Created VerifyCsrfToken Middleware
- **File**: `api/app/Http/Middleware/VerifyCsrfToken.php`
- **Purpose**: Extends Laravel's CSRF middleware (Livewire handles CSRF tokens automatically)

### 2. Session Configuration for Localhost
Updated `.env` with correct session settings for localhost subdomains:

```env
APP_URL=http://demo-college.localhost:8001
SESSION_SECURE_COOKIE=false
SESSION_SAME_SITE=lax
SESSION_DRIVER=file
SESSION_LIFETIME=120
# SESSION_DOMAIN is empty (null) - correct for localhost subdomains
```

**Key Points:**
- `SESSION_DOMAIN` is empty/null for localhost (browsers handle localhost cookies differently)
- `SESSION_SECURE_COOKIE=false` for HTTP (localhost)
- `SESSION_SAME_SITE=lax` for CSRF protection while allowing same-site requests

### 3. Cleared All Caches
- Configuration cache cleared
- Route cache cleared
- Session files cleared
- View cache cleared

## Testing Steps

1. **Ensure server is running:**
   ```bash
   cd api
   php artisan serve --host=127.0.0.1 --port=8001
   ```

2. **Access Rector panel:**
   - URL: `http://demo-college.localhost:8001/rector`
   - Ensure hosts file has: `127.0.0.1 demo-college.localhost`

3. **Test OTP login:**
   - Enter phone: `+919900000003`
   - Click "Send OTP"
   - Should see success notification with OTP code `123456`
   - Enter OTP: `123456`
   - Click "Verify & Login"

## Expected Behavior

✅ No "Page expired" error after clicking "Send OTP"  
✅ OTP sent successfully  
✅ Can verify OTP and login  
✅ Session maintained throughout login process  

## If Issues Persist

1. **Clear browser cookies** for `demo-college.localhost`
2. **Check browser console** for any JavaScript errors
3. **Verify session files** are being created in `storage/framework/sessions/`
4. **Check Laravel logs** in `storage/logs/laravel.log` for CSRF errors

## Notes

- Livewire automatically includes CSRF tokens in requests
- Session cookies are set without domain restriction for localhost (correct behavior)
- CSRF tokens are stored in session, so session must work correctly
- Development OTP bypass `123456` is enabled in local environment

