# 🚀 Deploy Phase 3 & 4 Fixes to AWS - START HERE

**Time Required:** 5 minutes  
**Risk:** LOW (environment variables only)  
**Downtime:** ~10 seconds (container restart)

---

## What We're Deploying

Adding 5 environment variables to fix:
- ✅ **SESSION_DOMAIN** - Sessions work across subdomains
- ✅ **SESSION_SECURE_COOKIE** - Secure cookie settings
- ✅ **SANCTUM_STATEFUL_DOMAINS** - API auth from all subdomains
- ✅ **FORCE_HTTPS** - All URLs use https:// (fixes your issue!)
- ✅ **APP_URL** - Use domain instead of IP

---

## 📋 Step-by-Step Deployment

### Step 1: Open Terminal and SSH to AWS

```bash
# Replace with your actual SSH key path
ssh -i ~/.ssh/your-key.pem ec2-user@13.60.92.37
```

**Note:** If you get "Permission denied", make sure your SSH key path is correct.

---

### Step 2: Backup Current .env (Safety First!)

```bash
sudo cp /app/.env /app/.env.backup.$(date +%Y%m%d-%H%M%S)
```

**Verify backup created:**
```bash
ls -la /app/.env.backup.*
```

You should see your backup file listed.

---

### Step 3: Add Phase 3 & 4 Configuration

Copy and paste this entire block:

```bash
cat << 'EOF' | sudo tee -a /app/.env

# ============================================
# PHASE 3 & 4 FIXES - Deployed $(date)
# ============================================
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in
FORCE_HTTPS=true
EOF
```

---

### Step 4: Update APP_URL

```bash
sudo sed -i 's|APP_URL=http://13.60.92.37|APP_URL=https://admin.mapservices.in|g' /app/.env
```

---

### Step 5: Verify Changes

```bash
echo "===================="
echo "Verifying configuration..."
echo "===================="
grep -E 'SESSION_DOMAIN|SANCTUM_STATEFUL|FORCE_HTTPS|APP_URL' /app/.env | grep -v '^#'
```

**Expected output:**
```
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in
FORCE_HTTPS=true
APP_URL=https://admin.mapservices.in
```

✅ **If you see all 6 lines, you're good to proceed!**

---

### Step 6: Clear Laravel Caches

```bash
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear
```

---

### Step 7: Restart Application

```bash
echo "Restarting application..."
sudo docker restart map-hms-app
echo "Waiting for container to start..."
sleep 15
```

---

### Step 8: Verify Container is Running

```bash
sudo docker ps | grep map-hms-app
```

**Expected:** You should see `Up X seconds` or `Up X minutes` in the status column.

✅ **If container is Up, deployment successful!**

---

## 🧪 Post-Deployment Testing

### Test 1: Health Check

```bash
curl -I https://admin.mapservices.in/health
```

**Expected:** `HTTP/2 200`

---

### Test 2: Verify HTTPS Enforcement (The Fix You Asked For!)

```bash
sudo docker exec map-hms-app php artisan tinker --execute="echo url('/admin');"
```

**Expected output:** `https://admin.mapservices.in/admin`

✅ **If you see https:// (not http://), FORCE_HTTPS is working!**

---

### Test 3: Verify Session Domain

```bash
sudo docker exec map-hms-app php artisan tinker --execute="echo config('session.domain');"
```

**Expected output:** `.mapservices.in`

---

### Test 4: Admin Panel Login

Open in your browser:
```
https://admin.mapservices.in/admin
```

**Login with:**
- Email: `superadmin@map.local`
- Password: `password`

✅ **If login works, you're all set!**

---

### Test 5: Check Cookie Domain (Browser DevTools)

1. After logging in, press **F12** to open DevTools
2. Go to **Application** → **Cookies**
3. Look for session cookie
4. Check the **Domain** column

**Expected:** `.mapservices.in` (with leading dot)

✅ **If cookie domain is correct, session sharing will work!**

---

## ✅ Success Checklist

- [ ] SSH connection successful
- [ ] Backup created
- [ ] Environment variables added (verified with grep)
- [ ] APP_URL updated
- [ ] Caches cleared
- [ ] Container restarted
- [ ] Container is running (docker ps)
- [ ] Health check returns 200
- [ ] URL generation uses https://
- [ ] Session domain is .mapservices.in
- [ ] Admin panel login works
- [ ] Cookie domain is .mapservices.in

**All checked?** 🎉 **Deployment Complete!**

---

## 🆘 Troubleshooting

### Issue: Container Won't Start

```bash
# Check logs
sudo docker logs map-hms-app --tail=100

# Common issue: Syntax error in .env
# Look for messages like "Syntax error" or "unexpected character"
```

**Fix:** Check for extra quotes or spaces in .env file.

---

### Issue: Health Check Returns 500

```bash
# Check container logs
sudo docker logs map-hms-app --tail=50

# Restart container again
sudo docker restart map-hms-app
sleep 15
```

---

### Issue: URL Still Uses http://

```bash
# Verify FORCE_HTTPS is set
grep FORCE_HTTPS /app/.env

# Should output: FORCE_HTTPS=true

# If not set, add it:
echo "FORCE_HTTPS=true" | sudo tee -a /app/.env
sudo docker restart map-hms-app
```

---

### Issue: Need to Rollback

```bash
# Find your backup
ls -la /app/.env.backup.*

# Restore (use actual timestamp)
sudo cp /app/.env.backup.20251028-123456 /app/.env

# Restart
sudo docker restart map-hms-app
```

---

## 📊 What Was Fixed

| Issue | Before | After |
|-------|--------|-------|
| FORCE_HTTPS | ❌ Not set | ✅ Enabled |
| URL Generation | `http://13.60.92.37` | `https://admin.mapservices.in` |
| Sessions | Don't work across domains | Work across all subdomains |
| API Auth | Limited to single domain | Works from all tenant subdomains |
| Cookies | Insecure | Secure + HttpOnly + SameSite |

---

## 🎯 Impact

**Before Deployment:**
- Mixed content warnings
- Email links use IP address
- Sessions don't persist across admin/tenant panels
- API auth fails from tenant subdomains

**After Deployment:**
- ✅ All URLs use https://
- ✅ Email links use proper domain
- ✅ Sessions work across all panels
- ✅ API auth works everywhere
- ✅ Production-ready security

---

## 📝 Next Steps After Deployment

1. ✅ Test admin panel thoroughly
2. ✅ Test session persistence (login to admin, navigate to tenant panel)
3. ✅ Test mobile app API calls
4. ✅ Monitor logs for any errors: `sudo docker logs -f map-hms-app`
5. ✅ Notify team that deployment is complete

---

## 🔄 Deployment Summary

**What:** Phase 3 & 4 environment variable fixes  
**Where:** AWS production instance (13.60.92.37)  
**When:** Now  
**Time:** ~5 minutes  
**Risk:** LOW  
**Rollback:** Instant (restore backup)  

---

## Need Help?

If you encounter any issues during deployment:

1. **Check logs:** `sudo docker logs map-hms-app --tail=100`
2. **Verify container:** `sudo docker ps | grep map-hms-app`
3. **Check .env syntax:** `sudo cat /app/.env | tail -20`
4. **Rollback if needed:** Use backup (see Troubleshooting section)

---

**Ready to deploy?** Start with Step 1 above! 🚀

---

**Generated:** October 28, 2025  
**Deployment:** Phase 3 & 4 AWS Environment Fixes  
**Status:** ✅ Ready to Execute

