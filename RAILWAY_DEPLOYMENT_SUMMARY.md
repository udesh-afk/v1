# 🚀 Railway Deployment via CLI - Summary

## Current Status

✅ **Railway CLI installed and authenticated**  
✅ **Project created:** `map-hms-demo`  
✅ **Code uploaded to Railway**  
⚠️  **Waiting for database services to be added**

---

## 📊 Configuration Check Results

| Component | Status | Action Required |
|-----------|--------|-----------------|
| Railway CLI | ✅ Installed | None |
| Authentication | ✅ Logged in | None |
| Project Setup | ✅ Created | None |
| Code Upload | ✅ Complete | None |
| **PostgreSQL** | ❌ Missing | **Add via Dashboard** |
| **Redis** | ❌ Missing | **Add via Dashboard** |
| **AWS S3 Credentials** | ❌ Missing | **Add via Dashboard** |
| APP_KEY | ✅ Set | None |

---

## 🎯 What You Need to Do Now

### Quick Actions (5 minutes)

Open your Railway Dashboard and complete these 3 steps:

**🔗 Your Railway Project:**
```
https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172
```

#### Step 1: Add PostgreSQL (2 minutes)

1. Click the **"+ New"** button
2. Select **"Database"**
3. Choose **"Add PostgreSQL"**
4. ✅ Done! Railway automatically connects it to your `api` service

**What this does:**
- Creates a PostgreSQL database instance
- Auto-adds `DATABASE_URL` and related variables
- Enables multi-tenant database architecture

---

#### Step 2: Add Redis (1 minute)

1. Click **"+ New"** again
2. Select **"Database"**
3. Choose **"Add Redis"**
4. ✅ Done! Auto-connected to your `api` service

**What this does:**
- Creates a Redis cache instance
- Auto-adds `REDIS_URL` and related variables
- Enables caching and queue processing

---

#### Step 3: Add AWS S3 Credentials (2 minutes)

1. Click on your **"api"** service (the one that's already there)
2. Go to **"Variables"** tab
3. Click **"New Variable"** and add these one by one:

```bash
AWS_ACCESS_KEY_ID=AKIAXXXXXXXXXXXXXXXX
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_BUCKET=map-hms-demo
AWS_DEFAULT_REGION=ap-south-1
```

**Don't have AWS S3?** Quick setup:
```bash
# 1. Create S3 bucket
aws s3 mb s3://map-hms-demo --region ap-south-1

# 2. Create IAM user with S3 access
# Go to AWS Console → IAM → Users → Create user → Attach S3FullAccess policy

# 3. Generate access keys for the user
# Copy the keys to Railway variables above
```

---

### Step 4: Deploy! 🚀

After adding the above services, deploy using CLI:

```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway up --detach
```

Or just click **"Deploy"** in the Railway Dashboard.

---

## 📋 Verification Commands

### Before Deployment - Check Configuration

```bash
# Check if all required variables are set
./check-railway-config.sh
```

**Expected Output:**
```
✅ ALL REQUIRED VARIABLES SET!
Ready to deploy!
```

---

### During Deployment - Monitor Progress

**Open Railway Dashboard:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway open
```

Or visit:
```
https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172
```

**Watch for:**
- 🔵 Building... (5-8 minutes)
- ✅ Build successful
- 🔵 Deploying...
- ✅ Deployment successful
- ✅ Health checks passing

---

### After Deployment - Test Your Application

```bash
# Get your Railway domain
cd /Users/paragmasteh/Downloads/MAP/api
railway domain

# Test health endpoint
curl https://YOUR-DOMAIN.railway.app/api/health

# Expected response:
# {"status":"ok","timestamp":"2025-10-15T..."}
```

**Access your app:**
- **Admin Panel:** `https://YOUR-DOMAIN.railway.app/admin`
- **API:** `https://YOUR-DOMAIN.railway.app/api`
- **Horizon:** `https://YOUR-DOMAIN.railway.app/horizon`

---

## 🛠️ Helper Scripts Created

### 1. Configuration Checker
```bash
./check-railway-config.sh
```
Verifies all required environment variables are set before deployment.

### 2. Deployment Guide Script
```bash
./deploy-to-railway.sh
```
Interactive deployment assistant with step-by-step prompts.

### 3. Detailed Documentation
```bash
cat RAILWAY_DEPLOYMENT_STEPS.md
```
Complete deployment guide with troubleshooting.

---

## ⏱️ Timeline

| Phase | Duration | Status |
|-------|----------|--------|
| CLI Setup | ✅ 5 min | Complete |
| Add PostgreSQL | ⏳ 2 min | **← You are here** |
| Add Redis | ⏳ 1 min | Pending |
| Add AWS Variables | ⏳ 2 min | Pending |
| Initial Deployment | ⏳ 8 min | Pending |
| Health Check | ⏳ 2 min | Pending |
| **Total** | **~20 min** | 25% Complete |

---

## 🐛 Common Issues & Fixes

### Issue: "No deployments found"
**Cause:** Database services not added yet  
**Fix:** Complete Steps 1-3 above first

### Issue: Deployment builds but crashes on start
**Cause:** Missing DATABASE_URL or REDIS_URL  
**Fix:** Verify PostgreSQL and Redis services were added

### Issue: "S3 connection failed" in logs
**Cause:** AWS credentials not set or invalid  
**Fix:** Double-check AWS variables in Railway dashboard

### Issue: Build times out
**Cause:** Free tier limitations  
**Fix:** Upgrade to Railway Hobby plan ($5/month) or use Nixpacks builder

---

## 💡 Pro Tips

### 1. Monitor Build Progress in Real-Time
```bash
# Open Railway dashboard in browser
railway open

# Then click on your service → Deployments tab → Click the latest deployment
```

### 2. View Variables Anytime
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway variables
```

### 3. Quick Redeploy After Config Changes
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway up --detach
```

### 4. SSH into Running Container (after successful deployment)
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway shell
```

### 5. Run Laravel Commands on Railway
```bash
railway run php artisan migrate
railway run php artisan tinker
railway run php artisan horizon:status
```

---

## 💰 Cost Estimate

| Service | Specification | Monthly Cost |
|---------|--------------|--------------|
| Laravel API | 512 MB RAM, 0.5 vCPU | $8-12 |
| PostgreSQL | 1 GB RAM, 1 GB storage | $5-8 |
| Redis | 256 MB RAM | $2-5 |
| **Total** | | **$15-25/month** |

**Railway Free Tier:**
- $5 credit/month
- May be sufficient for very light demo/testing
- Recommend Hobby plan ($5/month base + usage) for real UAT

---

## 🎯 Next Steps After Successful Deployment

1. **Access Filament Admin:**
   ```
   https://YOUR-DOMAIN.railway.app/admin
   ```
   
2. **Run Onboarding Wizard:**
   - Create first tenant
   - Set up campus and hostel
   - Create admin user

3. **Update Mobile Apps:**
   - Edit `map82mobile/src/lib/api.ts`
   - Change `API_URL` to your Railway domain
   - Rebuild and test apps

4. **Test Core Features:**
   - Login flow
   - QR code generation
   - Out-pass creation
   - Approval workflow

5. **Monitor Performance:**
   - Check Horizon: `https://YOUR-DOMAIN.railway.app/horizon`
   - View Railway metrics in dashboard
   - Watch for errors in logs

---

## 📞 Get Help

### Check Current Status
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway status
```

### View Logs
```bash
# Via CLI (after deployment completes)
railway logs --deployment

# Via Dashboard (better for build logs)
railway open
```

### Configuration Checker
```bash
./check-railway-config.sh
```

### Read Full Guide
```bash
cat RAILWAY_DEPLOYMENT_STEPS.md
```

---

## ✅ Quick Checklist

**Pre-Deployment:**
- [x] Railway CLI installed ✓
- [x] Logged in to Railway ✓
- [x] Project created ✓
- [x] Code uploaded ✓
- [x] APP_KEY set ✓
- [ ] PostgreSQL service added ← **DO THIS NOW**
- [ ] Redis service added ← **DO THIS NOW**
- [ ] AWS S3 credentials set ← **DO THIS NOW**

**Post-Service-Setup:**
- [ ] Run `./check-railway-config.sh` to verify
- [ ] Deploy with `railway up --detach`
- [ ] Monitor deployment in dashboard
- [ ] Get domain with `railway domain`
- [ ] Test health endpoint
- [ ] Access Filament admin
- [ ] Create first tenant

---

## 🚨 TLDR - Do This Right Now

```bash
# 1. Open Railway Dashboard
open https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172

# 2. Add PostgreSQL: Click "+ New" → Database → PostgreSQL
# 3. Add Redis: Click "+ New" → Database → Redis
# 4. Add AWS Variables: Click "api" → Variables → Add AWS keys

# 5. Verify configuration
./check-railway-config.sh

# 6. Deploy
cd api && railway up --detach

# 7. Monitor
railway open
```

---

**Created:** October 2025  
**Project:** MAP-HMS Demo  
**Environment:** Production (UAT)  
**Railway Project ID:** `1261b56c-6770-4095-a730-7955cde07172`

**Status:** 🟡 Ready for database setup → ⏳ Deploy → ✅ Live

---
