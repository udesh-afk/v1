# Railway Deployment - Manual Steps Required

## Current Status

✅ Railway CLI installed  
✅ Logged in as: Parag Masteh (parag@rorko.com)  
✅ Project linked: `map-hms-demo`  
✅ Initial upload completed  
⚠️ **Missing database services** (PostgreSQL & Redis)

---

## Why Deployment Failed Previously

The deployment needs **PostgreSQL** and **Redis** services to be added to your Railway project, but these are not currently configured. The application won't start without database connections.

---

## ⚡ Quick Fix (5 Minutes)

### Step 1: Add PostgreSQL Database

1. Open Railway Dashboard:
   ```
   https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172
   ```

2. Click the **"+ New"** button (top right)

3. Select **"Database"** → **"Add PostgreSQL"**

4. Railway will automatically:
   - Create a PostgreSQL instance
   - Add environment variables to your `api` service:
     - `DATABASE_URL`
     - `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`

### Step 2: Add Redis Cache

1. Click **"+ New"** again

2. Select **"Database"** → **"Add Redis"**

3. Railway will automatically add:
   - `REDIS_URL`
   - `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`

### Step 3: Add AWS S3 Variables (Required)

Railway doesn't provide file storage, so you need AWS S3:

1. Click on your **"api"** service

2. Go to **"Variables"** tab

3. Click **"New Variable"** and add each of these:

```bash
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_BUCKET=map-hms-demo
AWS_DEFAULT_REGION=ap-south-1
AWS_URL=https://s3.ap-south-1.amazonaws.com/map-hms-demo
```

**Don't have AWS S3 yet?** Follow this quick guide:
1. Go to AWS Console → S3
2. Create bucket: `map-hms-demo`
3. Go to IAM → Create user with S3 full access
4. Generate access keys
5. Copy keys to Railway

### Step 4: Add Optional Integration Keys

These enable full functionality but aren't required for initial deployment:

```bash
# Email (SendGrid)
SENDGRID_API_KEY=SG.your_key_here

# SMS (MSG91)
MSG91_AUTH_KEY=your_msg91_key
MSG91_SENDER_ID=MAPHMS

# Payments (Razorpay)
RAZORPAY_KEY_ID=rzp_test_your_key
RAZORPAY_KEY_SECRET=your_secret

# Push Notifications (FCM)
FCM_SERVER_KEY=your_fcm_server_key
```

### Step 5: Trigger Deployment

After adding PostgreSQL, Redis, and AWS variables:

**Option A: Via Dashboard (Easiest)**
1. In Railway Dashboard, click your **"api"** service
2. Go to **"Deployments"** tab
3. Click **"Deploy"** button

**Option B: Via CLI**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway up --detach
```

### Step 6: Monitor Deployment

**View live logs:**
```bash
# Open Railway dashboard
railway open

# Or check via browser:
# https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172
```

Watch the **Deployments** tab for:
- ✅ Build successful (green)
- ✅ Deploy successful (green)
- ✅ Health check passing

**Expected build time:** 5-8 minutes

---

## 🎯 After Successful Deployment

### Get Your Application URL

```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway domain
```

Example output:
```
map-hms-demo-production.up.railway.app
```

### Test Your Deployment

```bash
# 1. Health check
curl https://YOUR-DOMAIN.railway.app/api/health

# Expected: {"status":"ok"}

# 2. Access Filament Admin
open https://YOUR-DOMAIN.railway.app/admin

# 3. Access Horizon Dashboard
open https://YOUR-DOMAIN.railway.app/horizon
```

---

## 🔍 Troubleshooting

### "No deployments found" Error

**Cause:** Database services not added yet  
**Fix:** Complete Steps 1-2 above (add PostgreSQL & Redis)

### "Database connection failed" Error

**Cause:** PostgreSQL service not ready  
**Fix:** Wait 30 seconds, then click "Redeploy" in Railway dashboard

### "S3 upload failed" Error

**Cause:** Missing AWS credentials  
**Fix:** Complete Step 3 above (add AWS variables)

### Build Takes Too Long / Times Out

**Cause:** Railway free tier has build limits  
**Fix:** 
1. Upgrade to Railway Hobby plan ($5/month)
2. Or use Nixpacks instead of Docker:
   - Service Settings → Builder → Select "Nixpacks"
   - Set Start Command: `php artisan octane:start --host=0.0.0.0 --port=$PORT`

### Check Build Logs

If deployment fails, check logs:

```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway logs --build
```

Or view in dashboard:
1. Click your service
2. Go to "Deployments"
3. Click the failed deployment
4. Read error messages

---

## 📋 Deployment Checklist

**Before Deployment:**
- [x] Railway project created ✓
- [x] Railway CLI installed ✓
- [x] Logged in to Railway ✓
- [x] Code uploaded ✓
- [ ] PostgreSQL service added
- [ ] Redis service added
- [ ] AWS S3 credentials set
- [ ] APP_KEY is set (already done ✓)

**After Adding Services:**
- [ ] Trigger new deployment
- [ ] Wait for build to complete (5-8 min)
- [ ] Verify health check passes
- [ ] Access Filament admin
- [ ] Create first tenant via Onboarding Wizard

---

## 🚀 Quick Commands Reference

```bash
# Check status
railway status

# View variables
railway variables

# Trigger deployment
railway up --detach

# View logs (in dashboard)
railway open

# Get domain
railway domain

# SSH into container (after deployment)
railway shell

# Run artisan commands
railway run php artisan migrate
railway run php artisan tinker
```

---

## 🎯 Next Steps After Successful Deployment

1. **Create First Tenant:**
   - Access: `https://YOUR-DOMAIN.railway.app/admin`
   - Use Onboarding Wizard
   - Set up campus, hostel, and admin user

2. **Test Mobile Apps:**
   - Update API URL in mobile app config
   - Test login flow
   - Test QR code generation

3. **Import Test Data:**
   - Use CSV import in Filament
   - Or run: `railway run php artisan db:seed`

4. **Monitor Performance:**
   - Horizon: `https://YOUR-DOMAIN.railway.app/horizon`
   - Railway Metrics: Dashboard → Metrics tab

---

## 💰 Cost Estimate

**With Hobby Plan ($5/month):**
- Compute (API): ~$8-12/month
- PostgreSQL: ~$5-8/month
- Redis: ~$2-5/month
- **Total: $15-25/month**

**Free Tier Limitations:**
- $5 credit/month (may not be enough)
- 500 GB-hours compute
- 100 GB network egress
- May work for very light demo use

---

## 📞 Need Help?

**Check deployment status:**
```bash
railway status
railway open
```

**View this guide:**
```bash
cat RAILWAY_DEPLOYMENT_STEPS.md
```

**Run deployment script:**
```bash
./deploy-to-railway.sh
```

---

**Last Updated:** October 2025  
**Project:** MAP-HMS Demo Deployment  
**Railway Project ID:** 1261b56c-6770-4095-a730-7955cde07172


