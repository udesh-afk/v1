# Admin 403 Diagnostic Pack - Deployment Instructions

## 🚀 **DEPLOYMENT STEPS**

### 1. **Deploy Diagnostic Code to AWS**
```bash
# Upload the diagnostic files to AWS
scp -i map-hms-key.pem api/app/Http/Middleware/Admin403Tracer.php ec2-user@13.60.92.37:/tmp/
scp -i map-hms-key.pem api/app/Providers/Admin403DebugServiceProvider.php ec2-user@13.60.92.37:/tmp/
scp -i map-hms-key.pem api/scripts/diag/admin_login_trace.sh ec2-user@13.60.92.37:/tmp/
scp -i map-hms-key.pem api/app/Http/Middleware/TrustProxies.php ec2-user@13.60.92.37:/tmp/

# Copy files to container
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker cp /tmp/Admin403Tracer.php map-hms-app:/var/www/html/app/Http/Middleware/"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker cp /tmp/Admin403DebugServiceProvider.php map-hms-app:/var/www/html/app/Providers/"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker cp /tmp/admin_login_trace.sh map-hms-app:/var/www/html/scripts/diag/"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker cp /tmp/TrustProxies.php map-hms-app:/var/www/html/app/Http/Middleware/"

# Update configuration files
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app sh -c 'echo \"DEBUG_403=true\" >> .env'"
```

### 2. **Enable Debug Mode**
```bash
# Set DEBUG_403=true in environment
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app sh -c 'echo \"DEBUG_403=true\" >> .env'"

# Clear caches
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan config:clear"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan route:clear"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan cache:clear"
```

### 3. **Run Diagnostic Tests**
```bash
# Run the login trace script
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app bash /var/www/html/scripts/diag/admin_login_trace.sh"

# Access diagnostic endpoint (after login)
curl -H "Cookie: $(cat /tmp/admin_cookies.txt | grep -v '^#' | awk '{print $6\"=\"$7}' | tr '\n' ';')" \
     https://admin.mapservices.in/__diag/admin
```

### 4. **Collect Diagnostic Data**
```bash
# Get the last 100 lines of admin403.log
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app tail -100 /var/www/html/storage/logs/admin403.log"

# Get system information
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan about"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan route:list --path=admin -v"
```

## 📊 **EXPECTED OUTPUTS**

### **admin403.log** should contain:
- Request details (path, method, IP, headers)
- Authentication status (check, guard, user details)
- Session information (id, driver, domain, secure flags)
- Route details (name, middleware stack)
- Tenancy context (active, tenant_id)
- Filament panel access results
- Response status codes and processing time

### **/__diag/admin** should return JSON with:
- Environment configuration
- Session settings
- Filament configuration
- User details and panel access
- Tenancy status
- Trusted proxy settings
- Feature flags

## 🔍 **ANALYSIS CHECKLIST**

After collecting data, check for these common 403 causes:

1. **Session Issues**:
   - `SESSION_SECURE_COOKIE=false` but `APP_URL=https://`
   - `SESSION_DOMAIN` mismatch
   - Missing `Secure` flag in cookies

2. **Proxy Issues**:
   - `TRUSTED_PROXIES` not set to `*`
   - Missing `X-Forwarded-Proto` header handling

3. **Tenancy Issues**:
   - Admin panel not excluded from tenant context
   - User has tenant_id but panel is `->tenant(null)`

4. **Guard Issues**:
   - Panel using wrong auth guard
   - Session guard vs API guard mismatch

5. **CSRF Issues**:
   - Token mismatch due to domain/protocol issues

## 🧹 **CLEANUP**

After fixing the issue:
```bash
# Remove debug flag
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app sed -i '/DEBUG_403=true/d' .env"

# Clear caches
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan config:clear"
```

## 📝 **GIT DIFFS**

The following files have been modified/created:

### **New Files:**
- `app/Http/Middleware/Admin403Tracer.php`
- `app/Providers/Admin403DebugServiceProvider.php`
- `app/Http/Middleware/TrustProxies.php`
- `scripts/diag/admin_login_trace.sh`

### **Modified Files:**
- `bootstrap/providers.php` - Added debug provider
- `app/Providers/AuthServiceProvider.php` - Added viewDiag gate
- `config/logging.php` - Added admin403 channel
- `app/Http/Kernel.php` - Added Admin403Tracer middleware

All diagnostic code is **no-op when DEBUG_403=false** and will not affect production performance.



