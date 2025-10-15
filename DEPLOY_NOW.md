# 🚀 Complete Railway Deployment - Final Steps

**Status:** ✅ Railway CLI installed and logged in  
**Status:** ✅ Project created: `map-hms-demo`  
**Status:** ✅ PostgreSQL and Redis services added  
**Next:** Complete deployment via Railway Dashboard

---

## 📋 What's Already Done

- ✅ Railway CLI installed
- ✅ Logged in as: **Parag Masteh (parag@rorko.com)**
- ✅ Project created: **map-hms-demo**
- ✅ PostgreSQL database added
- ✅ Redis cache added
- ✅ APP_KEY generated: `base64:fAeBz1853U3BOlXL7KV9qdJz/ou0WT0E9klfxMl57MQ=`

**Project URL:** https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172

---

## 🎯 Complete These Steps (10 minutes)

### Step 1: Open Railway Dashboard (1 minute)

Click this link or run command:

**Link:** https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172

**Or command:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway open
```

---

### Step 2: Deploy Your API Service (3 minutes)

In the Railway dashboard:

1. Click **"+ New Service"** button
2. Select **"GitHub Repo"**
3. Choose your MAP repository
4. **Set these deployment settings:**
   - **Root Directory:** `api`
   - **Build Command:** (leave default - Docker will be used automatically)
   - **Start Command:** (leave default - Dockerfile CMD will be used)

Railway will automatically detect the `Dockerfile` and `railway.json` I created for you!

---

### Step 3: Configure Environment Variables (5 minutes)

In Railway Dashboard → Select your API service → **Variables** tab

**Click "Raw Editor"** and paste ALL of these:

```bash
# Application (REQUIRED - Already generated for you!)
APP_NAME=MAP-HMS
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:fAeBz1853U3BOlXL7KV9qdJz/ou0WT0E9klfxMl57MQ=

# Database (Railway auto-configures - just verify these exist)
DB_CONNECTION=pgsql

# Redis (Railway auto-configures)
REDIS_CLIENT=phpredis
CACHE_DRIVER=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis

# ==================================================
# IMPORTANT: REPLACE THESE WITH YOUR REAL VALUES
# ==================================================

# AWS S3 Storage (REQUIRED)
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=REPLACE_WITH_YOUR_AWS_KEY
AWS_SECRET_ACCESS_KEY=REPLACE_WITH_YOUR_AWS_SECRET
AWS_DEFAULT_REGION=ap-south-1
AWS_BUCKET=map-hms-demo
AWS_USE_PATH_STYLE_ENDPOINT=false
S3_PRESIGNED_URL_EXPIRY=3600

# SendGrid Email (REQUIRED)
MAIL_MAILER=sendgrid
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME=MAP-HMS
SENDGRID_API_KEY=REPLACE_WITH_YOUR_SENDGRID_KEY

# MSG91 SMS (REQUIRED)
MSG91_AUTH_KEY=REPLACE_WITH_YOUR_MSG91_KEY
MSG91_SENDER_ID=MAPHST
MSG91_ROUTE=4

# Firebase Push Notifications (REQUIRED)
FCM_SERVER_KEY=REPLACE_WITH_YOUR_FCM_KEY

# Razorpay Payments (REQUIRED)
RAZORPAY_KEY_ID=REPLACE_WITH_YOUR_RAZORPAY_KEY_ID
RAZORPAY_KEY_SECRET=REPLACE_WITH_YOUR_RAZORPAY_SECRET
RAZORPAY_WEBHOOK_SECRET=REPLACE_WITH_YOUR_WEBHOOK_SECRET

# Monitoring (Optional but recommended)
SENTRY_LARAVEL_DSN=

# Security & Logging
SESSION_LIFETIME=120
LOG_CHANNEL=stack
LOG_LEVEL=info
LOG_STDERR_FORMATTER=Monolog\Formatter\JsonFormatter

# Horizon
HORIZON_DOMAIN=${RAILWAY_PUBLIC_DOMAIN}
```

**Important Notes:**
- Railway automatically provides: `DATABASE_URL`, `REDIS_URL`, `RAILWAY_PUBLIC_DOMAIN`
- You MUST replace the `REPLACE_WITH_YOUR_*` values with your actual credentials
- The `APP_KEY` is already set with the generated key

---

### Step 4: Deploy! (2 minutes)

After setting variables:

1. Railway will **automatically deploy** your application
2. Watch the deployment in the **Deployments** tab
3. Wait for "✓ Success" status (~5 minutes for first deployment)

**Or trigger manually:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway up
```

---

### Step 5: Get Your URL (1 minute)

**In Railway Dashboard:**
- Go to your API service
- Click **Settings** → **Networking**
- Click **"Generate Domain"**
- Copy the URL (e.g., `https://map-hms-demo-production.up.railway.app`)

**Or via CLI:**
```bash
railway domain
```

---

## ✅ Verification Steps

### 1. Check Health Endpoint

```bash
# Replace with your actual Railway domain
curl https://your-domain.railway.app/api/health
```

**Expected:** `OK` response (200)

### 2. Access Filament Admin

Open in browser:
```
https://your-domain.railway.app/admin
```

### 3. Check Horizon Dashboard

```
https://your-domain.railway.app/horizon
```

### 4. View Logs

```bash
railway logs --follow
```

### 5. Run Health Check Script

```bash
cd /Users/paragmasteh/Downloads/MAP/api
./scripts/railway-health-check.sh
```

---

## 📱 Update Mobile Apps

After deployment, update your mobile app configuration:

**File:** `/Users/paragmasteh/Downloads/MAP/mobile/app.config.ts`

```typescript
export default {
  name: 'MAP HMS',
  extra: {
    // REPLACE with your actual Railway domain
    apiUrl: 'https://your-actual-domain.railway.app/api',
    // ... rest of config
  }
}
```

**Test:**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
npx expo start
```

---

## 🐛 Troubleshooting

### Deployment Fails

```bash
# Check build logs
railway logs --build

# Check runtime logs
railway logs --tail 100
```

### Database Connection Error

**In Railway Dashboard:**
1. Go to PostgreSQL service
2. Copy the **Variables** tab
3. Verify they're also available in your API service

### 500 Error

```bash
# Check if migrations ran
railway run php artisan migrate:status

# Run migrations manually if needed
railway run php artisan migrate --force
```

### Environment Variables Not Loading

1. Go to API service → **Variables** tab
2. Verify all variables are set
3. Click **Redeploy** after changing variables

---

## 📊 Monitor Your Deployment

### Railway Dashboard
```bash
railway open
```

View:
- CPU/Memory usage
- Request count
- Deployment history
- Logs

### Application Logs
```bash
# Real-time
railway logs --follow

# Last 500 lines
railway logs --tail 500
```

### Horizon (Queue Jobs)
```
https://your-domain.railway.app/horizon
```

---

## 🎯 Next Steps After Successful Deployment

### 1. Create First Tenant (5 minutes)

1. Access: `https://your-domain.railway.app/admin`
2. Login as Super Admin
3. Go to **Onboarding Wizard**
4. Create:
   - Tenant (university/organization)
   - Campus
   - Hostel
   - Rooms

### 2. Import Test Data (10 minutes)

1. Go to **Students** section
2. Click **Import**
3. Upload `students.csv` (dry-run first)
4. Upload `room_allotments.csv`
5. **Activate** students (triggers welcome SMS)

### 3. Test Mobile Apps (15 minutes)

```bash
cd /Users/paragmasteh/Downloads/MAP/mobile

# Update API URL in app.config.ts first!

# Run Expo
npx expo start

# Test:
# - Login (student)
# - View dashboard
# - Request out-pass
# - Check QR code
```

### 4. Invite UAT Users

- Import real student data
- Assign staff roles (Rector, Warden, Guards)
- Send activation notifications
- Share app builds via Expo

---

## 💰 Monitor Your Usage

Railway charges based on:
- **Compute:** CPU + Memory usage
- **Egress:** Outbound data transfer
- **Storage:** Database + Redis

**Check usage:**
```bash
railway open
```
→ Go to **Usage** tab

**Estimated costs for demo/UAT:** $15-30/month

---

## 🆘 Quick Commands

```bash
# Check status
railway status

# View logs
railway logs --follow

# Open dashboard
railway open

# Get domain
railway domain

# Run artisan commands
railway run php artisan tinker
railway run php artisan migrate
railway run php artisan horizon:status

# Restart service
railway restart

# Redeploy
railway up

# SSH into container
railway shell
```

---

## 📚 Full Documentation

For complete guides, see:

- **Setup Guide:** `docs/deployment/RAILWAY_DEPLOYMENT.md`
- **Environment Variables:** `docs/deployment/RAILWAY_ENV_TEMPLATE.md`
- **AWS Migration:** `docs/deployment/RAILWAY_TO_AWS_MIGRATION.md`

---

## ✅ Deployment Checklist

### Before Deployment
- [x] Railway account created
- [x] Railway CLI installed
- [x] Logged in successfully
- [x] Project initialized
- [x] PostgreSQL added
- [x] Redis added
- [ ] API service deployed (⬅ YOU ARE HERE)
- [ ] Environment variables set
- [ ] Deployment successful

### After Deployment
- [ ] Health check passing
- [ ] Filament admin accessible
- [ ] Horizon working
- [ ] First tenant created
- [ ] Mobile apps updated
- [ ] Test data imported

---

## 🎉 Summary

**What's Done:**
✅ Railway setup complete  
✅ Databases added  
✅ Configuration files ready  
✅ APP_KEY generated  

**What's Next:**
1. Open Railway Dashboard: https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172
2. Deploy API service from GitHub
3. Set environment variables (copy from above)
4. Wait for deployment (~5 minutes)
5. Test your application!

---

**Questions?** Check logs with `railway logs --follow`

**Need help?** See `docs/deployment/RAILWAY_DEPLOYMENT.md`

**Ready?** Open the Railway dashboard and complete Step 2! 🚀

