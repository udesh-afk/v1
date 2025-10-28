# 🔍 **ADMIN 403 DIAGNOSTIC PACK - COMPLETE SOLUTION**

## 📋 **DELIVERABLES CREATED**

### ✅ **1. Diagnostic Middleware** (`app/Http/Middleware/Admin403Tracer.php`)
- **Purpose**: Traces every `/admin*` request when `DEBUG_403=true`
- **Logs**: Request details, auth status, session info, route details, tenancy context, Filament panel access
- **Output**: `storage/logs/admin403.log`
- **Safety**: No-op when `DEBUG_403=false`

### ✅ **2. Debug Service Provider** (`app/Providers/Admin403DebugServiceProvider.php`)
- **Purpose**: Provides diagnostic endpoint `/__diag/admin`
- **Features**: Gate event logging, comprehensive system diagnostics
- **Access**: Super Admin only via `viewDiag` gate
- **Safety**: Only registered when `DEBUG_403=true`

### ✅ **3. Login Trace Script** (`scripts/diag/admin_login_trace.sh`)
- **Purpose**: Reproduces exact login failure to detect session vs auth issues
- **Steps**: GET login page → Extract CSRF → Submit login → GET admin dashboard
- **Output**: Status codes, cookie analysis, full trace log
- **Safety**: No secrets in repo, uses environment variables

### ✅ **4. Trusted Proxies Fix** (`app/Http/Middleware/TrustProxies.php`)
- **Purpose**: Properly handle AWS ALB/CloudFront proxy headers
- **Configuration**: `$proxies = '*'`, `$headers = Request::HEADER_X_FORWARDED_ALL`
- **Safety**: Production-ready configuration

### ✅ **5. Configuration Updates**
- **`bootstrap/providers.php`**: Conditionally load debug provider
- **`app/Providers/AuthServiceProvider.php`**: Add `viewDiag` gate
- **`config/logging.php`**: Add `admin403` log channel
- **`app/Http/Kernel.php`**: Add Admin403Tracer middleware to web group

## 🚀 **DEPLOYMENT INSTRUCTIONS**

### **Step 1: Deploy to AWS**
```bash
# Upload files
scp -i map-hms-key.pem api/app/Http/Middleware/Admin403Tracer.php ec2-user@13.60.92.37:/tmp/
scp -i map-hms-key.pem api/app/Providers/Admin403DebugServiceProvider.php ec2-user@13.60.92.37:/tmp/
scp -i map-hms-key.pem api/scripts/diag/admin_login_trace.sh ec2-user@13.60.92.37:/tmp/
scp -i map-hms-key.pem api/app/Http/Middleware/TrustProxies.php ec2-user@13.60.92.37:/tmp/

# Copy to container
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker cp /tmp/Admin403Tracer.php map-hms-app:/var/www/html/app/Http/Middleware/"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker cp /tmp/Admin403DebugServiceProvider.php map-hms-app:/var/www/html/app/Providers/"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker cp /tmp/admin_login_trace.sh map-hms-app:/var/www/html/scripts/diag/"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker cp /tmp/TrustProxies.php map-hms-app:/var/www/html/app/Http/Middleware/"
```

### **Step 2: Enable Debug Mode**
```bash
# Set DEBUG_403=true
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app sh -c 'echo \"DEBUG_403=true\" >> .env'"

# Clear caches
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan config:clear"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan route:clear"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan cache:clear"
```

### **Step 3: Run Diagnostics**
```bash
# Run login trace
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app bash /var/www/html/scripts/diag/admin_login_trace.sh"

# Access diagnostic endpoint (after login)
curl -H "Cookie: $(cat /tmp/admin_cookies.txt | grep -v '^#' | awk '{print $6\"=\"$7}' | tr '\n' ';')" \
     https://admin.mapservices.in/__diag/admin
```

### **Step 4: Collect Data**
```bash
# Get admin403.log
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app tail -100 /var/www/html/storage/logs/admin403.log"

# Get system info
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan about"
```

## 🔍 **EXPECTED DIAGNOSTIC OUTPUTS**

### **admin403.log** will contain:
```json
{
  "timestamp": "2025-10-27T18:30:00.000Z",
  "request": {
    "path": "admin",
    "method": "GET",
    "client_ip": "203.0.113.1",
    "forwarded_proto": "https",
    "host": "admin.mapservices.in",
    "scheme": "https"
  },
  "auth": {
    "check": true,
    "guard_name": "web",
    "user_id": 24,
    "user_email": "admin@mapservices.in",
    "user_roles": ["Super Admin"],
    "user_tenant_id": "f5d687d6-3820-41f2-a76c-8c1e436033ed"
  },
  "session": {
    "id": "abc123...",
    "driver": "redis",
    "domain": ".mapservices.in",
    "secure": true,
    "same_site": "lax"
  },
  "filament": {
    "panel_id": "admin",
    "can_access_panel": true
  },
  "response": {
    "status_code": 403,
    "processing_time_ms": 45.2
  },
  "denied_by": "Filament panel access denied"
}
```

### **/__diag/admin** will return:
```json
{
  "environment": {
    "app_url": "https://admin.mapservices.in",
    "app_env": "production"
  },
  "session": {
    "driver": "redis",
    "secure": true,
    "domain": ".mapservices.in"
  },
  "user": {
    "id": 24,
    "email": "admin@mapservices.in",
    "roles": ["Super Admin"],
    "tenant_id": "f5d687d6-3820-41f2-a76c-8c1e436033ed"
  },
  "panel_access": {
    "can_access_admin": true
  },
  "tenancy": {
    "active": true,
    "tenant_id": "f5d687d6-3820-41f2-a76c-8c1e436033ed"
  }
}
```

## 🎯 **COMMON 403 CAUSES & FIXES**

Based on diagnostic data, here are the most likely causes and minimal fixes:

### **1. Session Cookie Issues**
**Symptoms**: `session.secure=false` but `app_url=https://`
**Fix**: 
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app sh -c 'echo \"SESSION_SECURE_COOKIE=true\" >> .env'"
```

### **2. Proxy Header Issues**
**Symptoms**: `forwarded_proto=http` but `scheme=https`
**Fix**: TrustProxies middleware already configured

### **3. Tenancy Context Issues**
**Symptoms**: `tenancy.active=true` and `user.tenant_id` exists
**Fix**: Exclude admin panel from tenancy or configure panel tenant

### **4. Guard Mismatch**
**Symptoms**: `auth.guard_name=api` but panel expects `web`
**Fix**: Ensure panel uses correct guard

### **5. CSRF Token Issues**
**Symptoms**: 419 status codes in trace
**Fix**: Check `APP_URL` and session domain alignment

## 🧹 **CLEANUP AFTER FIX**

```bash
# Remove debug flag
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app sed -i '/DEBUG_403=true/d' .env"

# Clear caches
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan config:clear"
```

## 📊 **SUCCESS METRICS**

After implementing the fix:
- ✅ Login trace script returns status 200
- ✅ `/__diag/admin` shows `panel_access.can_access_admin: true`
- ✅ `admin403.log` shows no 403 errors
- ✅ Admin dashboard loads successfully

## 🔒 **SECURITY NOTES**

- All diagnostic code is **no-op when DEBUG_403=false**
- No secrets logged (passwords, tokens masked)
- Diagnostic endpoint protected by Super Admin gate
- All changes are **production-safe** and **non-destructive**

---

**Next Steps**: Deploy this diagnostic pack, run the tests, collect the logs, and we'll have the exact root cause of the 403 error within minutes! 🚀



