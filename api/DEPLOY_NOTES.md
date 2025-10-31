# HMS AWS Deployment Notes - 403 Error Resolution

## 🎯 **ROOT CAUSE IDENTIFIED**

The 403 error after login is caused by a **session cookie security mismatch**:

- **APP_URL**: `http://13.60.92.37` (HTTP, hardcoded)
- **Domain**: `admin.mapservices.in` (HTTPS)
- **SESSION_SECURE_COOKIE**: `true` 
- **SESSION_DOMAIN**: Empty (should be `.mapservices.in`)

This creates a classic session cookie security mismatch where session cookies are not being set properly → Authentication fails → 302 redirect to login.

## 🛠️ **REMEDIATION STEPS**

### 1. **Set Environment Variables**
Add these to your `.env` file:

```bash
APP_URL=https://admin.mapservices.in
FORCE_HTTPS=true
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
DEBUG_403=true
```

### 2. **Clear and Rebuild Configuration Cache**
```bash
php artisan config:clear
php artisan config:cache
php artisan cache:clear
```

### 3. **Ensure Storage Permissions**
```bash
chmod -R 775 storage/framework/sessions
chown -R www-data:www-data storage/framework/sessions
```

### 4. **Restart Application**
```bash
# If using Docker
docker restart map-hms-app

# If using systemd
sudo systemctl restart php8.2-fpm
sudo systemctl restart nginx
```

## 🔍 **DIAGNOSTIC COMMANDS**

### **Run Comprehensive Diagnostic**
```bash
bash scripts/diag/laravel_env_check.sh
```

### **Test Session Persistence**
```bash
# First request - should set session
curl https://admin.mapservices.in/__diag/session-ping

# Second request - should show sticky session
curl https://admin.mapservices.in/__diag/session-ping
```

### **Test Admin Diagnostics** (after login)
```bash
# Login first, then test
curl -H "Cookie: [session-cookie]" https://admin.mapservices.in/__diag/admin
```

## 📊 **DECISION TREE**

Based on diagnostic output:

### **If `app_url` shows `http://13.60.92.37`**
- **Cause**: Config cache stale or env override
- **Fix**: Set `APP_URL=https://admin.mapservices.in` in `.env` + `php artisan config:cache`

### **If session sticky test fails or `is_writable=false`**
- **Cause**: Filesystem permissions issue
- **Fix**: `chmod -R 775 storage/framework/sessions` + `chown -R www-data:www-data storage/framework/sessions`

### **If headers show `x-forwarded-proto: https` but URLs render http**
- **Cause**: Missing HTTPS enforcement
- **Fix**: Set `FORCE_HTTPS=true` in `.env` + restart

### **If Filament guard ≠ `web` or `canAccessPanel=false`**
- **Cause**: Panel guard mismatch or user role issue
- **Fix**: Ensure panel uses `->authGuard('web')` and user has `Super Admin` role

### **If everything green but still 302 loop**
- **Cause**: Cookie domain mismatch
- **Fix**: Ensure `SESSION_DOMAIN=.mapservices.in` and browser host is `admin.mapservices.in` exactly

## 🧹 **CLEANUP**

After fixing the issue:

1. **Remove debug flag**:
   ```bash
   sed -i '/DEBUG_403=true/d' .env
   ```

2. **Clear caches**:
   ```bash
   php artisan config:clear
   ```

3. **Commit cleanup**:
   ```bash
   git add .
   git commit -m "fix: resolve 403 error - session cookie security mismatch"
   ```

## 🔒 **SECURITY NOTES**

- All diagnostic code is **no-op when DEBUG_403=false**
- No secrets logged (passwords, tokens masked)
- Diagnostic endpoints protected by Super Admin gate
- All changes are **production-safe** and **non-destructive**

## 📈 **SUCCESS METRICS**

After implementing the fix:
- ✅ Login trace script returns status 200
- ✅ `/__diag/admin` shows `panel_access.can_access_admin: true`
- ✅ Session sticky test passes
- ✅ Admin dashboard loads successfully
- ✅ No 403 errors in logs



