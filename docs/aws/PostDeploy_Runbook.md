# MAP-HMS AWS Post-Deployment Runbook

**Version**: 1.0  
**Last Updated**: October 27, 2025  
**Purpose**: Comprehensive post-deployment validation and troubleshooting guide

---

## 🎯 **Overview**

This runbook provides step-by-step procedures to validate MAP-HMS deployment on AWS infrastructure. It covers public reachability, authentication, API functionality, database health, and system services.

### **What "Good" Looks Like**
- ✅ All public endpoints reachable via HTTPS
- ✅ Health endpoint returns `{"app":"ok","db":"ok","cache":"ok"}`
- ✅ Admin panel accessible and functional
- ✅ API authentication working for all roles
- ✅ Database migrations applied successfully
- ✅ Queue workers running and scheduler registered
- ✅ Feature flags properly configured
- ✅ Storage links and S3 integration working

---

## 📋 **Pre-Deployment Checklist**

### **Environment Setup**
1. **AWS Credentials**: Ensure AWS CLI configured with appropriate permissions
2. **SSM Access**: Verify Systems Manager access to EC2 instances
3. **Domain Configuration**: Confirm DNS records pointing to correct IPs
4. **SSL Certificates**: Validate SSL/TLS certificates are valid and not expired

### **Required Tools**
```bash
# Install required tools
sudo apt-get update
sudo apt-get install -y curl jq openssl dig dnsutils

# Verify AWS CLI
aws --version
aws sts get-caller-identity
```

---

## 🚀 **Post-Deployment Validation**

### **Step 1: Public Reachability & TLS**

#### **DNS Resolution**
```bash
# Check DNS resolution
dig +short admin.mapservices.in
dig +short api.mapservices.in

# Expected: Returns EC2 public IP (e.g., 13.60.92.37)
```

#### **HTTP/HTTPS Connectivity**
```bash
# Test HTTP redirect to HTTPS
curl -I http://admin.mapservices.in/admin
# Expected: 301/302 redirect to HTTPS

# Test HTTPS connectivity
curl -I https://admin.mapservices.in/admin
# Expected: 200 OK or 302 redirect to login
```

#### **SSL Certificate Validation**
```bash
# Check SSL certificate
openssl s_client -connect admin.mapservices.in:443 -servername admin.mapservices.in < /dev/null 2>/dev/null | openssl x509 -noout -dates

# Expected: Valid certificate with notBefore < now < notAfter
```

**Common Issues & Fixes:**
- **DNS not resolving**: Check Cloudflare DNS records, ensure A records point to EC2 IP
- **SSL errors**: Verify certificate is valid and not expired
- **Connection timeout**: Check security groups allow inbound 443/80

### **Step 2: Health Endpoint**

#### **Basic Health Check**
```bash
# Test health endpoint
curl -s https://api.mapservices.in/healthz | jq .

# Expected Response:
# {
#   "app": "ok",
#   "db": "ok", 
#   "cache": "ok",
#   "timestamp": "2025-10-27T16:37:19Z"
# }
```

**Common Issues & Fixes:**
- **500 Error**: Check application logs, database connectivity
- **404 Error**: Verify route exists in `routes/api.php`
- **Timeout**: Check database and Redis connections

### **Step 3: Routes Sanity**

#### **API Route Validation**
```bash
# Check for duplicate route prefixes
curl -s https://api.mapservices.in/route-list | jq '.routes[] | select(.uri | contains("/api/api/") or contains("/api/v1/v1/"))'

# Expected: Empty result (no duplicate prefixes)
```

#### **Core API Endpoints**
```bash
# Test attendance endpoint (requires auth token)
curl -H "Authorization: Bearer $TOKEN" https://api.mapservices.in/api/v1/attendance/session/today

# Expected: 200 OK with JSON response or 204 No Content
```

**Common Issues & Fixes:**
- **Duplicate routes**: Check `RouteServiceProvider` and route files
- **404 on API**: Verify API routes are properly registered
- **CORS errors**: Check CORS middleware configuration

### **Step 4: Authentication & Admin**

#### **Admin Panel Access**
```bash
# Test admin panel reachability
curl -I https://admin.mapservices.in/admin
# Expected: 200 OK or 302 redirect to login

# Check Filament assets
curl -I https://admin.mapservices.in/filament/assets/app.css
# Expected: 200 OK with CSS content
```

#### **Authentication Testing**
```bash
# Test warden login
curl -X POST https://api.mapservices.in/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"warden@test.com","password":"password123","device_name":"postdeploy"}'

# Test super admin login  
curl -X POST https://api.mapservices.in/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@mapservices.in","password":"admin123","device_name":"postdeploy"}'

# Expected: 200 OK with token in response
```

**Common Issues & Fixes:**
- **403 Forbidden**: Check user roles and permissions
- **401 Unauthorized**: Verify credentials and password hashing
- **Admin panel not loading**: Check Filament configuration and assets

### **Step 5: Feature Flags**

#### **Feature Flag Validation**
```bash
# Check feature flags endpoint
curl -s https://api.mapservices.in/api/v1/config/features | jq .

# Expected Response:
# {
#   "FEATURE_SUPER_ADMIN_STAFF_MGMT": true,
#   "FEATURE_SUPER_ADMIN_REPORTS": true,
#   "FEATURE_ATTENDANCE_V2": true,
#   "FEATURE_GATE_MANAGEMENT": true,
#   "FEATURE_LAUNDRY_MANAGEMENT": true,
#   "FEATURE_SPORTS_MANAGEMENT": true
# }
```

**Common Issues & Fixes:**
- **Missing flags**: Update `config/features.php` and run `php artisan config:cache`
- **Incorrect values**: Check environment variables and feature flag logic
- **404 on endpoint**: Create feature flags endpoint if missing

### **Step 6: Database & Migrations**

#### **Database Connectivity**
```bash
# Check database health via health endpoint
curl -s https://api.mapservices.in/healthz | jq '.db'
# Expected: "ok"
```

#### **Migration Status** (via SSM)
```bash
# Check migration status
aws ssm send-command \
  --instance-ids i-1234567890abcdef0 \
  --document-name "AWS-RunShellScript" \
  --parameters 'commands=["cd /var/www/html && php artisan migrate:status --no-interaction"]'

# Expected: All migrations applied successfully
```

**Common Issues & Fixes:**
- **Database connection failed**: Check RDS security groups and credentials
- **Migrations pending**: Run `php artisan migrate --force`
- **Migration errors**: Check database permissions and schema conflicts

### **Step 7: Queue & Scheduler**

#### **Queue Worker Status** (via SSM)
```bash
# Check PM2 status
aws ssm send-command \
  --instance-ids i-1234567890abcdef0 \
  --document-name "AWS-RunShellScript" \
  --parameters 'commands=["pm2 list"]'

# Expected: queue:work process running
```

#### **Scheduler Registration**
```bash
# Check scheduled tasks
aws ssm send-command \
  --instance-ids i-1234567890abcdef0 \
  --document-name "AWS-RunShellScript" \
  --parameters 'commands=["cd /var/www/html && php artisan schedule:list --timezone=Asia/Kolkata"]'

# Expected: Scheduled tasks listed
```

**Common Issues & Fixes:**
- **Queue not running**: Start with `pm2 start queue:work` or `supervisorctl start laravel-worker`
- **Scheduler not registered**: Check crontab or systemd timers
- **Jobs failing**: Check queue configuration and Redis connectivity

### **Step 8: Storage & S3**

#### **Storage Link Validation**
```bash
# Check storage symlink (via SSM)
aws ssm send-command \
  --instance-ids i-1234567890abcdef0 \
  --document-name "AWS-RunShellScript" \
  --parameters 'commands=["ls -l /var/www/html/public/storage"]'

# Expected: Symlink to storage/app/public
```

#### **S3 Presign Testing**
```bash
# Test S3 presign endpoint
curl -H "Authorization: Bearer $TOKEN" https://api.mapservices.in/api/v1/storage/presign

# Expected: 200 OK with presigned URL or graceful error if S3 disabled
```

**Common Issues & Fixes:**
- **Storage link missing**: Run `php artisan storage:link`
- **S3 errors**: Check AWS credentials and bucket permissions
- **File uploads failing**: Verify S3 configuration and CORS settings

### **Step 9: Core API Functionality**

#### **Attendance V2 Testing**
```bash
# Test attendance session
curl -H "Authorization: Bearer $TOKEN" https://api.mapservices.in/api/v1/attendance/session/today

# Test idempotency
curl -X POST -H "Authorization: Bearer $TOKEN" -H "X-Idempotency-Key: test123" \
  https://api.mapservices.in/api/v1/attendance/mark \
  -d '{"student_id":1,"status":"present"}'

# Call same request again - should detect replay
curl -X POST -H "Authorization: Bearer $TOKEN" -H "X-Idempotency-Key: test123" \
  https://api.mapservices.in/api/v1/attendance/mark \
  -d '{"student_id":1,"status":"present"}'
```

#### **Reports Testing**
```bash
# Enqueue report
curl -X POST -H "Authorization: Bearer $TOKEN" \
  https://api.mapservices.in/api/v1/reports/enqueue \
  -d '{"type":"attendance","date":"2025-10-27"}'

# Poll status and download
curl -H "Authorization: Bearer $TOKEN" https://api.mapservices.in/api/v1/reports/status/123
curl -H "Authorization: Bearer $TOKEN" https://api.mapservices.in/api/v1/reports/download/123
```

**Common Issues & Fixes:**
- **Attendance not working**: Check feature flags and database schema
- **Reports failing**: Verify queue workers and file permissions
- **Idempotency not working**: Check idempotency key handling

---

## 🔧 **Automated Testing**

### **Running Smoke Tests**
```bash
# Run comprehensive smoke test
./scripts/aws/postdeploy_smoke.sh

# Run with custom environment
DEPLOY_URL=https://admin.mapservices.in ./scripts/aws/postdeploy_smoke.sh
```

### **Host Audit** (if SSM available)
```bash
# Run deep host audit
./scripts/aws/ssm_host_audit.sh --instance-id i-1234567890abcdef0

# For ECS clusters
./scripts/aws/ssm_host_audit.sh --ecs-cluster map-hms-cluster --service map-hms-app
```

### **GitHub Actions**
```bash
# Trigger via GitHub Actions
gh workflow run aws-postdeploy.yml -f deploy_url=https://admin.mapservices.in
```

---

## 📊 **Troubleshooting Guide**

### **Critical Issues (Deployment Failure)**

| Issue | Symptoms | Remediation |
|-------|----------|-------------|
| **Health endpoint down** | 500/503 errors | Check application logs, restart services |
| **Database connection failed** | Health shows "db":"error" | Check RDS connectivity, credentials |
| **Admin panel inaccessible** | 404/500 on /admin | Check Filament config, clear caches |
| **Authentication failing** | 401/403 on all API calls | Verify user credentials, check roles |
| **Queue workers down** | Reports not processing | Start queue workers, check Redis |

### **Non-Critical Issues (Functionality Impact)**

| Issue | Symptoms | Remediation |
|-------|----------|-------------|
| **Feature flags missing** | 404 on feature endpoints | Update config, clear cache |
| **Storage link missing** | File uploads failing | Run `php artisan storage:link` |
| **S3 presign failing** | File operations error | Check AWS credentials, bucket config |
| **SSL certificate issues** | Browser warnings | Renew certificate, update DNS |
| **CORS errors** | API calls blocked | Update CORS middleware config |

### **Performance Issues**

| Issue | Symptoms | Remediation |
|-------|----------|-------------|
| **Slow API responses** | High latency | Check database queries, add indexes |
| **Memory usage high** | OOM errors | Optimize PHP memory, restart workers |
| **Disk space low** | Write failures | Clean logs, optimize storage |

---

## 📈 **Monitoring & Alerts**

### **Key Metrics to Monitor**
- **Health endpoint response time** (< 200ms)
- **Database connection pool** (> 80% available)
- **Queue worker status** (all workers running)
- **SSL certificate expiry** (> 30 days remaining)
- **Disk space usage** (< 80% full)

### **Alert Thresholds**
- Health endpoint down for > 2 minutes
- Database connection failures > 5%
- Queue workers down for > 5 minutes
- SSL certificate expires in < 7 days
- Disk space > 90% full

---

## 📝 **Documentation Updates**

### **After Each Deployment**
1. Update `docs/aws/postdeploy_report.json` with test results
2. Document any new issues found in this runbook
3. Update remediation steps based on actual fixes applied
4. Archive old reports in `docs/aws/reports/`

### **Version Control**
- All scripts and runbooks are version controlled
- Tag releases with deployment versions
- Maintain changelog of runbook updates

---

## 🆘 **Emergency Contacts**

### **AWS Infrastructure**
- **EC2 Issues**: AWS Support Case
- **RDS Issues**: Database team
- **S3 Issues**: Storage team

### **Application Issues**
- **Laravel/Filament**: Development team
- **API Issues**: Backend team
- **Authentication**: Security team

---

**Last Updated**: October 27, 2025  
**Next Review**: After next major deployment  
**Maintainer**: DevOps Team



