# Phase 3 Fixes Deployment Instructions

**Date:** October 28, 2025  
**Target:** AWS Production Instance (13.60.92.37)

---

## Quick Deployment (Automated Script)

### Prerequisites
- SSH key to AWS instance (`~/.ssh/map-hms-key.pem` or set `SSH_KEY`)
- SSH access to `ec2-user@13.60.92.37`

### Run Deployment Script
```bash
cd /Users/paragmasteh/Downloads/MAP
./deploy-phase3-fixes.sh
```

**Script will:**
1. ✅ Backup current .env
2. ✅ Add SESSION_DOMAIN configuration
3. ✅ Add SANCTUM_STATEFUL_DOMAINS configuration
4. ✅ Update APP_URL to use domain
5. ✅ Clear application caches
6. ✅ Restart container
7. ✅ Verify deployment

**Time:** ~2 minutes

---

## Manual Deployment (Alternative)

If you prefer to deploy manually:

### Step 1: SSH to AWS
```bash
ssh -i ~/.ssh/map-hms-key.pem ec2-user@13.60.92.37
```

### Step 2: Backup .env
```bash
sudo cp /app/.env /app/.env.backup.phase3-$(date +%Y%m%d-%H%M%S)
```

### Step 3: Edit .env
```bash
sudo nano /app/.env
```

Add these lines at the end:
```bash
# ============================================
# SESSION CONFIGURATION (Phase 3 Fix)
# ============================================
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax

# ============================================
# SANCTUM CONFIGURATION (Phase 3 Fix)
# ============================================
SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in
```

Update this line:
```bash
# Change:
APP_URL=http://13.60.92.37

# To:
APP_URL=https://admin.mapservices.in
```

Save and exit (Ctrl+X, Y, Enter)

### Step 4: Clear Caches & Restart
```bash
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear
sudo docker restart map-hms-app
```

### Step 5: Verify
```bash
# Wait 10 seconds for container to start
sleep 10

# Check container is running
sudo docker ps | grep map-hms-app

# Test healthcheck
curl -I https://admin.mapservices.in/healthz
```

---

## Verification Steps

### 1. Test Admin Panel Login
```bash
# Open in browser:
https://admin.mapservices.in/admin

# Login with:
Email: superadmin@map.local
Password: password
```

### 2. Check Cookie Domain
1. Open browser DevTools (F12)
2. Go to Application → Cookies
3. Find session cookie
4. **Verify domain is:** `.mapservices.in` (with leading dot)

### 3. Test Session Persistence
```bash
# Test with curl (requires existing session)
curl -c cookies.txt -X POST https://admin.mapservices.in/admin/login \
  -d "email=superadmin@map.local" \
  -d "password=password"

# Use same session on different subdomain
curl -b cookies.txt https://api.mapservices.in/v1/healthz
# Should work if session sharing is correct
```

### 4. Enable Diagnostic Routes (Optional)
```bash
# Add to .env temporarily:
ENABLE_TENANCY_DIAG=true

# Restart:
sudo docker restart map-hms-app

# Test:
curl https://admin.mapservices.in/tenancy/_whoami
curl https://admin.mapservices.in/tenancy/_dns
curl https://admin.mapservices.in/tenancy/_session

# Remember to disable after testing:
ENABLE_TENANCY_DIAG=false
```

---

## Troubleshooting

### Issue: Container won't start after changes
```bash
# Check logs
sudo docker logs map-hms-app --tail=100

# Common issues:
# - Syntax error in .env (extra quotes, spaces)
# - Restart took longer than expected (wait 30 seconds)
```

### Issue: Session still not sharing
```bash
# Verify SESSION_DOMAIN is set
sudo docker exec map-hms-app php artisan tinker --execute="
echo 'Session Domain: ' . config('session.domain') . PHP_EOL;
echo 'Session Secure: ' . (config('session.secure') ? 'true' : 'false') . PHP_EOL;
echo 'Session Same Site: ' . config('session.same_site') . PHP_EOL;
"

# Expected output:
# Session Domain: .mapservices.in
# Session Secure: true
# Session Same Site: lax
```

### Issue: Cookie not visible in browser
```bash
# Check if HTTPS is working
curl -I https://admin.mapservices.in

# Verify ALB is terminating TLS
curl -I -H "X-Forwarded-Proto: https" http://13.60.92.37/healthz
```

### Rollback
```bash
# Find backup
ls -la /app/.env.backup.phase3-*

# Restore
sudo cp /app/.env.backup.phase3-TIMESTAMP /app/.env
sudo docker restart map-hms-app
```

---

## What Changed

### Before:
```bash
# Missing SESSION_DOMAIN
# Missing SANCTUM_STATEFUL_DOMAINS
APP_URL=http://13.60.92.37
SESSION_DRIVER=redis
```

### After:
```bash
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in
APP_URL=https://admin.mapservices.in
SESSION_DRIVER=redis
```

### Impact:
- ✅ Sessions now work across subdomains
- ✅ API authentication works from tenant subdomains
- ✅ Email links use proper domain (not IP)
- ✅ Cookie security improved (secure + samesite)

---

## Success Criteria

Deployment is successful when:
- ✅ Container is running (`sudo docker ps`)
- ✅ Healthcheck returns 200 (`curl -I https://admin.mapservices.in/healthz`)
- ✅ Admin panel loads (`https://admin.mapservices.in/admin`)
- ✅ Cookie domain is `.mapservices.in` (browser DevTools)
- ✅ Session persists when navigating between domains

---

## Post-Deployment

After successful deployment:
1. ✅ Test admin login
2. ✅ Test tenant panel access (if you have tenant access)
3. ✅ Test mobile app API calls
4. ✅ Monitor logs for errors: `sudo docker logs -f map-hms-app`
5. ✅ Proceed to Phase 4 of audit

---

## Support

If deployment fails:
1. Check logs: `sudo docker logs map-hms-app`
2. Verify .env syntax: `sudo cat /app/.env | grep -E 'SESSION|SANCTUM|APP_URL'`
3. Rollback if needed (see Rollback section)
4. Review error in logs and fix .env
5. Restart again: `sudo docker restart map-hms-app`

---

**Status:** Ready for Deployment  
**Risk Level:** LOW (environment variables only, instant rollback)  
**Downtime:** ~10 seconds (container restart)  
**Rollback Time:** <1 minute

