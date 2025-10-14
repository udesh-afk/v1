# ✅ Ready to Deploy - Files Now on GitHub!

**Issue Fixed:** Railway deployment files are now committed and pushed to GitHub!

**Your branch:** `feat/student-staff-app-split`  
**Repository:** https://github.com/paragmasteh/mapmars

---

## 🚀 Deploy Now (3 Steps - 5 Minutes)

### **Step 1: Open Railway Dashboard**

Click here: 🔗 **https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172**

You should see:
- ✅ PostgreSQL (database)
- ✅ Redis (cache)

---

### **Step 2: Add GitHub Repo Service**

1. Click the **"+ New"** button (top right)

2. Select **"GitHub Repo"**

3. **Important Settings:**
   - **Repository:** `paragmasteh/mapmars`
   - **Branch:** `feat/student-staff-app-split` ⬅ **Use this branch!**
   - **Root Directory:** `api` ⬅ **CRITICAL!**
   - **Build Method:** Auto-detect (will use Dockerfile)

4. Click **"Deploy"**

Railway will now:
- ✅ Pull your code from GitHub
- ✅ Detect the `Dockerfile` I created
- ✅ Build the Docker image
- ✅ Connect to PostgreSQL and Redis automatically
- ✅ Start your application

**Build time:** ~5-7 minutes

---

### **Step 3: Set Environment Variables**

**IMPORTANT:** While it's building, set these variables:

1. Click on your new **API service** in Railway dashboard

2. Go to **"Variables"** tab

3. Click **"Raw Editor"**

4. **Paste ALL of these:**

```bash
# Application (CRITICAL - Already generated)
APP_NAME=MAP-HMS
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:fAeBz1853U3BOlXL7KV9qdJz/ou0WT0E9klfxMl57MQ=

# Database (Railway auto-injects, but set these too)
DB_CONNECTION=pgsql

# Redis (Railway auto-injects)
REDIS_CLIENT=phpredis
CACHE_DRIVER=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis

# File Storage (AWS S3) - REPLACE WITH YOUR VALUES
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=YOUR_AWS_KEY_HERE
AWS_SECRET_ACCESS_KEY=YOUR_AWS_SECRET_HERE
AWS_DEFAULT_REGION=ap-south-1
AWS_BUCKET=map-hms-demo
AWS_USE_PATH_STYLE_ENDPOINT=false
S3_PRESIGNED_URL_EXPIRY=3600

# Email (SendGrid) - REPLACE WITH YOUR KEY
MAIL_MAILER=sendgrid
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME=MAP-HMS
SENDGRID_API_KEY=YOUR_SENDGRID_KEY_HERE
SENDGRID_WEBHOOK_VERIFICATION_KEY=

# SMS (MSG91) - REPLACE WITH YOUR KEY
MSG91_AUTH_KEY=YOUR_MSG91_KEY_HERE
MSG91_SENDER_ID=MAPHST
MSG91_ROUTE=4

# Push Notifications (FCM) - REPLACE WITH YOUR KEY
FCM_SERVER_KEY=YOUR_FCM_KEY_HERE
FCM_SENDER_ID=

# Payments (Razorpay) - REPLACE WITH YOUR KEYS
RAZORPAY_KEY_ID=YOUR_RAZORPAY_KEY_HERE
RAZORPAY_KEY_SECRET=YOUR_RAZORPAY_SECRET_HERE
RAZORPAY_WEBHOOK_SECRET=YOUR_WEBHOOK_SECRET_HERE

# Monitoring (Optional)
SENTRY_LARAVEL_DSN=

# Security & Logging
OTP_EXPIRY_MINUTES=5
OTP_MAX_ATTEMPTS=3
SESSION_LIFETIME=120
LOG_CHANNEL=stack
LOG_LEVEL=info
LOG_STDERR_FORMATTER=Monolog\Formatter\JsonFormatter

# Tenancy
TENANCY_DATABASE_AUTO_DELETE=false

# Horizon
HORIZON_DOMAIN=${RAILWAY_PUBLIC_DOMAIN}
HORIZON_PATH=horizon

# Rate Limiting
API_RATE_LIMIT=60
LOGIN_RATE_LIMIT=5
```

5. **Save** (or it auto-saves)

6. Railway will **automatically redeploy** with these variables

---

## 📊 Monitor the Deployment

### Watch Build Progress

In Railway Dashboard → Your API service:

1. Click **"Deployments"** tab
2. Click the **active deployment** (building...)
3. Watch the logs in real-time

**What to expect:**

```
Building...
  → Step 1/15: FROM php:8.2-fpm-alpine
  → Step 2/15: Installing dependencies...
  → Step 3/15: Installing Composer...
  → Step 10/15: Copying application code...
  → Step 15/15: Creating startup script...
Build complete ✓

Deploying...
  → Starting container...
  → Running migrations...
  → Starting Nginx...
  → Starting Horizon...
Deployment successful ✓
```

**Timeline:**
- ⏱️ Build: 5-7 minutes (first time)
- ⏱️ Deploy: 1-2 minutes
- ⏱️ **Total: ~8 minutes**

---

## ✅ Verify Deployment

### 1. Check Deployment Status

In Railway Dashboard, you should see:
- ✅ Status: **"Success"** (green checkmark)
- ✅ Healthy: **Yes**
- ✅ Last deployed: Just now

### 2. Generate Public Domain

1. Click on **API service**
2. Go to **Settings** → **Networking**
3. Click **"Generate Domain"**
4. Copy your URL (e.g., `https://map-hms-demo-production.up.railway.app`)

### 3. Test Health Endpoint

```bash
# Replace with your actual domain
curl https://your-domain.railway.app/api/health
```

**Expected:** `OK` (HTTP 200)

### 4. Access Filament Admin

Open in browser:
```
https://your-domain.railway.app/admin
```

You should see the Filament login page! 🎉

### 5. Check Horizon Dashboard

```
https://your-domain.railway.app/horizon
```

Should show queue monitoring dashboard.

---

## 🐛 If It Still Fails

### Check Build Logs

1. Railway Dashboard → API service → Deployments
2. Click the failed deployment
3. Read error messages

### Common Issues & Fixes

**Error: "Root directory not found"**
- **Fix:** Verify root directory is set to `api` (not blank, not `/api`)

**Error: "No Dockerfile found"**
- **Fix:** You're on the wrong branch! Use `feat/student-staff-app-split`

**Error: "Database connection failed"**
- **Fix:** Wait 1-2 minutes for PostgreSQL to be ready
- **Fix:** Check PostgreSQL service is running (green status)

**Error: "Missing APP_KEY"**
- **Fix:** Copy APP_KEY from environment variables above

**Error: "Composer install failed"**
- **Fix:** This is a timeout - try "Redeploy" button

**Error: "npm install failed"**
- **Fix:** Railway free tier might have memory limits - upgrade if needed

---

## 🎯 After Successful Deployment

### CLI Commands Now Work!

Once deployed, run these from your terminal:

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Check status (should now show service)
railway status

# View logs
railway logs

# Get your domain
railway domain

# Run artisan commands
railway run php artisan tinker
railway run php artisan migrate:status
railway run php artisan horizon:status
```

### Update Mobile Apps

Edit: `/Users/paragmasteh/Downloads/MAP/mobile/app.config.ts`

```typescript
export default {
  extra: {
    apiUrl: 'https://your-actual-railway-domain.railway.app/api',
  }
}
```

### Create First Tenant

1. Go to Filament admin
2. Use **Onboarding Wizard**
3. Create: Tenant → Campus → Hostel → Rooms

### Import Test Data

1. Students section → Import
2. Upload students.csv
3. Upload room_allotments.csv
4. Activate students

---

## 📞 Quick Help Commands

```bash
# Check what's deployed
cd /Users/paragmasteh/Downloads/MAP/api
railway status

# Watch logs in real-time
railway logs

# Restart if needed
railway restart

# Open dashboard
open https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172
```

---

## ✅ Success Checklist

- [x] Files committed to git
- [x] Files pushed to GitHub
- [ ] Service created in Railway (⬅ DO THIS NOW)
- [ ] Branch set to `feat/student-staff-app-split`
- [ ] Root directory set to `api`
- [ ] Environment variables configured
- [ ] Deployment shows "Success"
- [ ] Health endpoint returns 200
- [ ] Admin panel accessible

---

## 🎉 Ready to Deploy!

**Next step:** 

👉 **Open Railway Dashboard:** https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172

👉 **Click "+ New"** → **"GitHub Repo"**

👉 **Select branch:** `feat/student-staff-app-split`

👉 **Set root directory:** `api`

👉 **Click "Deploy"** and watch it build!

---

**The files are ready. Everything is configured. Just deploy from the dashboard!** 🚀

