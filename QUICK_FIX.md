# 🔧 Quick Fix - Deploy Your API Service

**Issue:** Project exists with databases, but API service not yet created  
**Solution:** Create service via Railway Dashboard (2 minutes)

---

## ✅ What's Working

- ✅ Railway project: `map-hms-demo` 
- ✅ PostgreSQL database added
- ✅ Redis cache added
- ✅ All deployment files ready (`Dockerfile`, `railway.json`, configs)

---

## 🎯 What You Need to Do (2 Minutes)

### Option 1: Railway Dashboard (Easiest - Recommended)

**Step 1:** Open your Railway project:

🔗 **https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172**

**Step 2:** You should see:
- ✅ PostgreSQL (database)
- ✅ Redis (cache)
- ❌ **Missing: Your API service** ← We need to add this!

**Step 3:** Click the **"+ New"** button (top right)

**Step 4:** Select **"GitHub Repo"**

**Step 5:** Connect your GitHub account (if not already connected)

**Step 6:** Select your **MAP repository**

**Step 7:** Configure deployment:
- **Service name:** `api` (or leave default)
- **Root Directory:** `api` ⬅ **IMPORTANT!**
- **Branch:** `main` (or your current branch)

**Step 8:** Click **"Deploy"**

Railway will automatically:
- Detect your `Dockerfile`
- Build the Docker image
- Connect to PostgreSQL and Redis
- Start your application

---

### Option 2: Using Railway CLI (Alternative)

If the dashboard doesn't work, try this command sequence:

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Create a new service from current directory
railway add --service api

# This will prompt you - select "GitHub Repo" option
# Then follow on-screen prompts
```

If you get "interactive mode" errors, you **must use the Dashboard** (Option 1).

---

## ⚙️ Set Environment Variables (Critical!)

After the service is created:

**Step 1:** In Railway Dashboard → Click on your **API service**

**Step 2:** Go to **"Variables"** tab

**Step 3:** Click **"Raw Editor"**

**Step 4:** Paste these variables:

```bash
APP_NAME=MAP-HMS
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:fAeBz1853U3BOlXL7KV9qdJz/ou0WT0E9klfxMl57MQ=

DB_CONNECTION=pgsql
REDIS_CLIENT=phpredis
CACHE_DRIVER=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis

# REPLACE THESE WITH YOUR ACTUAL CREDENTIALS:
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=your_actual_aws_key
AWS_SECRET_ACCESS_KEY=your_actual_aws_secret
AWS_DEFAULT_REGION=ap-south-1
AWS_BUCKET=map-hms-demo
AWS_USE_PATH_STYLE_ENDPOINT=false

MAIL_MAILER=sendgrid
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME=MAP-HMS
SENDGRID_API_KEY=your_actual_sendgrid_key

MSG91_AUTH_KEY=your_actual_msg91_key
MSG91_SENDER_ID=MAPHST
MSG91_ROUTE=4

FCM_SERVER_KEY=your_actual_fcm_key

RAZORPAY_KEY_ID=your_actual_razorpay_id
RAZORPAY_KEY_SECRET=your_actual_razorpay_secret
RAZORPAY_WEBHOOK_SECRET=your_actual_webhook_secret

SESSION_LIFETIME=120
LOG_CHANNEL=stack
LOG_LEVEL=info
```

**Step 5:** Click **"Save"** or it saves automatically

**Step 6:** Railway will automatically redeploy with new variables

---

## 📊 Monitor Deployment

**Watch the build:**
1. In Railway Dashboard → Your API service
2. Click **"Deployments"** tab
3. Click the active deployment
4. Watch logs in real-time

**Expected timeline:**
- ⏱️ Build: 3-5 minutes (first time)
- ⏱️ Deploy: 1-2 minutes
- ⏱️ Total: ~5-7 minutes

**Success indicators:**
- ✅ Status: "Success" (green)
- ✅ Health check passing
- ✅ Logs show: "Horizon started"
- ✅ Logs show: "Migrations completed"

---

## 🏥 Verify Deployment

### 1. Get Your URL

In Railway Dashboard → API service → **Settings** → **Networking** → Click **"Generate Domain"**

Copy your URL, e.g.: `https://map-hms-demo-production.up.railway.app`

### 2. Test Health Endpoint

```bash
# Replace with your actual domain
curl https://your-domain.railway.app/api/health
```

**Expected:** `OK` (HTTP 200)

### 3. Access Filament Admin

Open in browser:
```
https://your-domain.railway.app/admin
```

### 4. Check Horizon

```
https://your-domain.railway.app/horizon
```

---

## 🐛 If Deployment Fails

### Check Build Logs

1. Railway Dashboard → API service
2. Click **"Deployments"**
3. Click failed deployment
4. Read error messages

### Common Issues:

**Issue:** "No Dockerfile found"
- **Fix:** Verify root directory is set to `api`

**Issue:** "Database connection failed"
- **Fix:** Check PostgreSQL service is running
- **Fix:** Verify `DATABASE_URL` variable exists

**Issue:** "Redis connection failed"
- **Fix:** Check Redis service is running
- **Fix:** Verify `REDIS_URL` variable exists

**Issue:** "APP_KEY not set"
- **Fix:** Copy the APP_KEY from environment variables section above

**Issue:** "Build timeout"
- **Fix:** Railway free tier has limits; upgrade plan if needed

---

## ✅ Success Checklist

- [ ] API service created in Railway
- [ ] Root directory set to `api`
- [ ] All environment variables configured
- [ ] Deployment shows "Success" status
- [ ] Health endpoint returns 200 OK
- [ ] Filament admin page loads
- [ ] Horizon dashboard accessible
- [ ] No errors in deployment logs

---

## 🚀 After Successful Deployment

### 1. Update Mobile Apps

Edit: `/Users/paragmasteh/Downloads/MAP/mobile/app.config.ts`

```typescript
export default {
  extra: {
    apiUrl: 'https://your-actual-domain.railway.app/api',
    // ... rest
  }
}
```

### 2. Create First Tenant

1. Go to: `https://your-domain.railway.app/admin`
2. Login as Super Admin
3. Use Onboarding Wizard
4. Create: Tenant → Campus → Hostel

### 3. Test Everything

- Import students
- Test QR codes
- Test mobile apps
- Check notifications

---

## 📞 Need Help?

**Check deployment status:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway status
```

**View logs:**
```bash
railway logs
```

**Redeploy:**
```bash
railway up
```

---

## 🎯 Summary

**What failed:** No API service created yet (only databases exist)

**Quick fix:** 
1. Open: https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172
2. Click "+ New" → "GitHub Repo"
3. Select your MAP repo
4. Set root directory to `api`
5. Deploy!

**Time needed:** 2-3 minutes + 5-7 minutes deployment

---

**Ready?** Open the Railway dashboard now! 🚀

