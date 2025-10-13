# Railway Deployment Guide for MAP-HMS

**Version:** 1.0  
**Target:** Demo/UAT Environment  
**Estimated Setup Time:** 30-45 minutes  
**Cost:** $0-20/month (during demo/UAT)

---

## 📋 Overview

Railway is the recommended platform for MAP-HMS demo and UAT phases because:

✅ **Native PHP/Laravel support** (Nixpacks auto-detection)  
✅ **Managed PostgreSQL + Redis** (auto-configured)  
✅ **Background workers support** (Horizon + Cron)  
✅ **Zero DevOps overhead** (automatic deployments)  
✅ **Easy AWS migration** (similar architecture)  
✅ **Free $5/month credit** (sufficient for small demos)

---

## 🎯 Architecture on Railway

```
┌─────────────────────────────────────────────┐
│           Railway Project                    │
├─────────────────────────────────────────────┤
│                                              │
│  ┌────────────────────────────────────┐    │
│  │  Laravel API Service                │    │
│  │  - Nginx + PHP-FPM                  │    │
│  │  - Horizon (Queue Workers)          │    │
│  │  - Scheduler (Cron Jobs)            │    │
│  │  Port: 8080                          │    │
│  └────────────────────────────────────┘    │
│              ↓                               │
│  ┌────────────────────────────────────┐    │
│  │  PostgreSQL Service                 │    │
│  │  - Multi-tenant databases           │    │
│  │  - Auto-backups                     │    │
│  └────────────────────────────────────┘    │
│              ↓                               │
│  ┌────────────────────────────────────┐    │
│  │  Redis Service                      │    │
│  │  - Cache + Sessions                 │    │
│  │  - Queue Backend                    │    │
│  └────────────────────────────────────┘    │
│                                              │
└─────────────────────────────────────────────┘
             ↓
    ┌─────────────────┐
    │   AWS S3        │  (External)
    │   File Storage  │
    └─────────────────┘
```

---

## 🚀 Quick Start (30 Minutes)

### Step 1: Prerequisites

**Required:**
- [x] Railway account (sign up at [railway.app](https://railway.app))
- [x] GitHub account (for code deployment)
- [x] AWS account (for S3 storage)
- [x] Domain name (optional but recommended)

**Install Railway CLI:**

```bash
npm install -g @railway/cli

# Or with Homebrew
brew install railway
```

---

### Step 2: Prepare Your Repository

```bash
cd /Users/paragmasteh/Downloads/MAP

# Create .gitignore entries (if not already present)
echo ".env" >> .gitignore
echo ".env.local" >> .gitignore
echo "vendor/" >> api/.gitignore
echo "node_modules/" >> api/.gitignore

# Commit Railway configuration
git add api/Dockerfile api/railway.json api/nixpacks.toml
git add api/docker/ api/scripts/railway-*
git commit -m "feat(deploy): add Railway deployment configuration"
git push origin main
```

---

### Step 3: Create Railway Project

**Option A: Via Railway CLI (Recommended)**

```bash
# Login to Railway
railway login

# Initialize project in api directory
cd api
railway init

# Follow prompts:
# - Project name: map-hms-demo
# - Connect to GitHub: Yes
# - Repository: <your-repo>
# - Root directory: api

# Deploy
railway up
```

**Option B: Via Railway Dashboard**

1. Go to [railway.app/new](https://railway.app/new)
2. Click **"Deploy from GitHub repo"**
3. Select your MAP repository
4. Set **Root Directory:** `api`
5. Click **"Deploy"**

---

### Step 4: Add Database Services

**Add PostgreSQL:**

```bash
railway add --service postgresql

# Railway automatically injects these variables:
# - DATABASE_URL
# - PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD
```

**Add Redis:**

```bash
railway add --service redis

# Railway automatically injects:
# - REDIS_URL
# - REDIS_HOST, REDIS_PORT, REDIS_PASSWORD
```

**Via Dashboard:**
1. Go to your project
2. Click **"+ New"** → **"Database"**
3. Select **"PostgreSQL"**
4. Repeat for **"Redis"**

---

### Step 5: Configure Environment Variables

```bash
# Open Railway environment editor
railway variables

# Or use CLI to set variables
railway variables set APP_NAME="MAP-HMS"
railway variables set APP_ENV="production"
railway variables set APP_DEBUG="false"
```

**Required Variables** (copy from `docs/deployment/RAILWAY_ENV_TEMPLATE.md`):

```bash
# Generate APP_KEY locally
php artisan key:generate --show
# Copy output to Railway

# Set in Railway Dashboard → Variables
APP_KEY=base64:your_generated_key_here
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_BUCKET=map-hms-demo
SENDGRID_API_KEY=your_sendgrid_key
MSG91_AUTH_KEY=your_msg91_key
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
```

**Full list:** See [RAILWAY_ENV_TEMPLATE.md](./RAILWAY_ENV_TEMPLATE.md)

---

### Step 6: Deploy and Verify

```bash
# Trigger deployment
railway up

# Watch logs
railway logs

# Check deployment status
railway status

# Run health check
cd api
./scripts/railway-health-check.sh
```

**Expected Output:**
```
✅ HTTP health check passed
✅ Database connection successful
✅ Redis connection successful
✅ S3 storage accessible
✅ Horizon is running
```

---

### Step 7: Access Your Application

```bash
# Get your Railway URL
railway domain

# Example output:
# https://map-hms-demo-production.up.railway.app
```

**Access Points:**
- **API:** `https://your-domain.railway.app/api`
- **Filament Admin:** `https://your-domain.railway.app/admin`
- **Horizon Dashboard:** `https://your-domain.railway.app/horizon`

---

## 🔧 Configuration Details

### Multi-Tenancy Setup

Railway supports MAP-HMS's **database-per-tenant** architecture:

1. **Central Database** (auto-created by Railway)
   - Stores tenants, users, domains
   - Created automatically with PostgreSQL service

2. **Tenant Databases** (created dynamically)
   - Created via Onboarding Wizard
   - Managed by `stancl/tenancy` package
   - All use same PostgreSQL instance

**No additional configuration needed** - tenancy works out-of-box!

---

### Background Jobs & Scheduling

Railway runs these processes via Supervisor:

**Horizon (Queue Worker):**
```bash
php artisan horizon
```

**Laravel Scheduler (Cron Jobs):**
```bash
# Runs every minute (via Supervisor)
php artisan schedule:run
```

**Configured in:** `api/docker/supervisor/supervisord.conf`

**Verify it's running:**
```bash
railway run php artisan horizon:status
```

---

### File Storage (AWS S3)

Railway doesn't provide file storage, so we use AWS S3:

**Setup:**

1. Create S3 bucket:
```bash
aws s3 mb s3://map-hms-demo --region ap-south-1
```

2. Set CORS policy (for presigned URLs):
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"]
  }
]
```

3. Create IAM user with policy:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:*"],
      "Resource": [
        "arn:aws:s3:::map-hms-demo",
        "arn:aws:s3:::map-hms-demo/*"
      ]
    }
  ]
}
```

4. Set Railway variables:
```bash
railway variables set AWS_ACCESS_KEY_ID=your_key
railway variables set AWS_SECRET_ACCESS_KEY=your_secret
railway variables set AWS_BUCKET=map-hms-demo
```

---

## 🛠️ Common Operations

### Run Migrations

```bash
# Automatic on deployment
# Manual run:
railway run php artisan migrate --force
```

### Seed Database

```bash
railway run php artisan db:seed --class=ProductionSeeder
```

### Access Tinker

```bash
railway run php artisan tinker
```

### View Logs

```bash
# Real-time logs
railway logs --follow

# Filter by service
railway logs --service web

# Last 100 lines
railway logs --tail 100
```

### Restart Service

```bash
railway restart
```

### SSH into Container

```bash
railway shell
```

---

## 📊 Monitoring & Observability

### Built-in Railway Metrics

Railway provides:
- CPU usage
- Memory usage
- Network traffic
- Request count

**Access:** Project Dashboard → Metrics tab

### Laravel Horizon

Monitor queues at: `https://your-domain.railway.app/horizon`

- Failed jobs
- Job throughput
- Queue wait times

### Sentry (Recommended)

Add error tracking:

```bash
railway variables set SENTRY_LARAVEL_DSN=your_sentry_dsn
```

Configure in `config/sentry.php` (already done)

---

## 💰 Cost Estimation

### Railway Pricing

**Starter Plan (Hobby):**
- $5 credit/month (free)
- Includes: 500 GB-hours compute, 100 GB egress

**Developer Plan:**
- $20/month
- Includes: 10k GB-hours, 1TB egress

**Estimated Demo/UAT Costs:**

| Service | Resources | Monthly Cost |
|---------|-----------|--------------|
| Laravel API | 1 GB RAM, 1 vCPU | $5-10 |
| PostgreSQL | 1 GB RAM | $5-8 |
| Redis | 512 MB RAM | $2-5 |
| **Total** | | **$12-23/month** |

**Free tier sufficient for:**
- Up to 3 concurrent tenants
- Up to 50 active users
- Light testing/demo workload

---

## 🔒 Security Checklist

### Pre-Launch Security

- [ ] `APP_DEBUG=false` in production
- [ ] `APP_KEY` is unique and secure
- [ ] All webhook secrets configured
- [ ] S3 bucket is private (no public access)
- [ ] Database credentials auto-generated (secure)
- [ ] HTTPS enabled (automatic on Railway)
- [ ] Rate limiting configured
- [ ] Sentry DSN configured

### Post-Launch Security

- [ ] Change default admin password
- [ ] Enable 2FA for Super Admin
- [ ] Review audit logs regularly
- [ ] Monitor Sentry for errors
- [ ] Set up backup strategy

---

## 🐛 Troubleshooting

### Deployment Fails

**Check build logs:**
```bash
railway logs --build
```

**Common issues:**
- Missing Composer dependencies → Check `composer.json`
- Node build fails → Check `package.json`
- PHP version mismatch → Verify Dockerfile uses PHP 8.2

### Database Connection Fails

**Verify variables:**
```bash
railway variables | grep DB
railway variables | grep PG
```

**Test connection:**
```bash
railway run php artisan tinker --execute="DB::connection()->getPdo();"
```

### Queue Jobs Not Processing

**Check Horizon status:**
```bash
railway run php artisan horizon:status
```

**View failed jobs:**
```bash
railway run php artisan queue:failed
```

**Restart Horizon:**
```bash
railway restart
```

### S3 Upload Fails

**Test S3 connection:**
```bash
railway run php artisan tinker --execute="Storage::disk('s3')->put('test.txt', 'OK');"
```

**Check credentials:**
```bash
railway variables | grep AWS
```

---

## 🔄 Updates & Redeployment

### Automatic Deployments

Railway auto-deploys on every push to `main`:

```bash
git add .
git commit -m "feat: new feature"
git push origin main

# Railway automatically:
# 1. Pulls changes
# 2. Builds Docker image
# 3. Runs migrations
# 4. Deploys new version
# 5. Health checks
```

### Manual Deployment

```bash
railway up --detach
```

### Rollback

```bash
# View deployments
railway logs --deployments

# Rollback to specific deployment
railway rollback <deployment-id>
```

---

## 📱 Mobile App Configuration

Point your React Native apps to Railway API:

**Student App (`mobile/app.config.ts`):**
```typescript
export default {
  extra: {
    apiUrl: 'https://your-domain.railway.app/api',
    // ... other config
  }
}
```

**Staff App:** Same configuration

**Rebuild apps:**
```bash
cd mobile
npm run build:android
npm run build:ios
```

**Distribute via Expo:**
```bash
npx expo publish
```

---

## 🎯 Next Steps

### After Successful Deployment

1. **Create First Tenant**
   - Access Filament: `https://your-domain.railway.app/admin`
   - Run Onboarding Wizard
   - Create tenant + campus + hostel

2. **Test Mobile Apps**
   - Point apps to Railway API
   - Test login flow
   - Test QR scanning
   - Test offline sync

3. **Invite UAT Users**
   - Import students via CSV
   - Assign staff roles
   - Send activation SMS

4. **Monitor Performance**
   - Watch Horizon dashboard
   - Check Sentry for errors
   - Review Railway metrics

5. **Plan AWS Migration**
   - See [RAILWAY_TO_AWS_MIGRATION.md](./RAILWAY_TO_AWS_MIGRATION.md)
   - Schedule migration post-UAT
   - Export data for migration

---

## 📞 Support & Resources

### Railway Resources
- [Railway Docs](https://docs.railway.app)
- [Railway Discord](https://discord.gg/railway)
- [Railway Status](https://status.railway.app)

### MAP-HMS Resources
- [API Documentation](../../api_spec_v_1_1.md)
- [Architecture Overview](../ARCHITECTURE_Overview.md)
- [Security Practices](../SECURITY_Practices.md)

### Getting Help

**Railway CLI:**
```bash
railway help
railway status
railway logs
```

**Health Check:**
```bash
cd api
./scripts/railway-health-check.sh
```

---

## ✅ Deployment Checklist

### Pre-Deployment
- [ ] Railway account created
- [ ] GitHub repository connected
- [ ] AWS S3 bucket created
- [ ] All environment variables set
- [ ] APP_KEY generated
- [ ] Domain configured (optional)

### Deployment
- [ ] PostgreSQL service added
- [ ] Redis service added
- [ ] Initial deployment successful
- [ ] Migrations ran successfully
- [ ] Health checks passing

### Post-Deployment
- [ ] Filament admin accessible
- [ ] First tenant created
- [ ] Mobile apps configured
- [ ] Monitoring configured
- [ ] Security checklist completed
- [ ] UAT users invited

---

**Deployment Guide Version:** 1.0  
**Last Updated:** October 2025  
**Maintained By:** MAP Development Team

**Next:** [AWS Migration Guide →](./RAILWAY_TO_AWS_MIGRATION.md)

