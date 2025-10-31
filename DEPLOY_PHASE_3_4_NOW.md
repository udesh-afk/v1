# Deploy Phase 3 & 4 Fixes - Manual Instructions

**Time Required:** 5 minutes  
**Risk:** LOW (environment variables only)  
**Downtime:** ~10 seconds (container restart)

---

## Quick Deploy (Copy-Paste Commands)

### Step 1: SSH to AWS
```bash
# Update this with your actual SSH key path:
ssh -i /path/to/your/key.pem ec2-user@13.60.92.37
```

### Step 2: Backup Current .env
```bash
sudo cp /app/.env /app/.env.backup.$(date +%Y%m%d-%H%M%S)
ls -la /app/.env.backup.*
```

### Step 3: Add Phase 3 & 4 Configuration
```bash
cat << 'EOF' | sudo tee -a /app/.env

# ============================================
# PHASE 3 & 4 FIXES - Session, Sanctum, HTTPS
# ============================================
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in
FORCE_HTTPS=true
EOF
```

### Step 4: Update APP_URL
```bash
sudo sed -i 's|APP_URL=http://13.60.92.37|APP_URL=https://admin.mapservices.in|g' /app/.env
```

### Step 5: Verify Changes
```bash
grep -E 'SESSION_DOMAIN|SANCTUM|FORCE_HTTPS|APP_URL' /app/.env | grep -v '^#'
```

Expected output:
```
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in
FORCE_HTTPS=true
APP_URL=https://admin.mapservices.in
```

### Step 6: Clear Cache & Restart
```bash
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear
sudo docker restart map-hms-app
```

### Step 7: Wait for Container to Start
```bash
echo "Waiting for container to start..."
sleep 15
sudo docker ps | grep map-hms-app
```

### Step 8: Verify Deployment
```bash
# Test health check
curl -I https://admin.mapservices.in/health

# Test HTTPS enforcement
sudo docker exec map-hms-app php artisan tinker --execute="echo url('/admin');"
# Expected: https://admin.mapservices.in/admin

# Test session config
sudo docker exec map-hms-app php artisan tinker --execute="echo config('session.domain');"
# Expected: .mapservices.in
```

---

## Verification Checklist

- [ ] Health check returns HTTP 200
- [ ] URL generation uses `https://`
- [ ] Session domain is `.mapservices.in`
- [ ] Container is running (`docker ps`)
- [ ] Admin panel loads: https://admin.mapservices.in/admin
- [ ] Can login with: superadmin@map.local / password
- [ ] Cookie domain shows `.mapservices.in` in DevTools

---

## If Something Goes Wrong

### Rollback
```bash
# Find backup
ls -la /app/.env.backup.*

# Restore (use actual timestamp)
sudo cp /app/.env.backup.TIMESTAMP /app/.env
sudo docker restart map-hms-app
```

### Check Logs
```bash
sudo docker logs map-hms-app --tail=100
```

---

## What These Fixes Do

| Fix | Purpose |
|-----|---------|
| `SESSION_DOMAIN=.mapservices.in` | Sessions work across admin/tenant subdomains |
| `SESSION_SECURE_COOKIE=true` | Cookies only sent over HTTPS |
| `SANCTUM_STATEFUL_DOMAINS` | API auth works from all subdomains |
| `FORCE_HTTPS=true` | All URLs generated use https:// |
| `APP_URL` (updated) | Email links use domain, not IP |

---

## Success! 🎉

After deployment:
1. ✅ Sessions persist across subdomains
2. ✅ HTTPS enforced everywhere
3. ✅ API authentication works from tenants
4. ✅ Email links use proper domain
5. ✅ Cookie security maximized

---

**Estimated Time:** 5 minutes  
**Next:** Phase 5 (Feature Flags & API Contracts) ✅

