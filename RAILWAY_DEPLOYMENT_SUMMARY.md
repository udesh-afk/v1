# Railway Deployment - Quick Summary

**Status:** ✅ Ready to Deploy  
**Target:** Demo/UAT Environment  
**Next Step:** Production Migration to AWS

---

## 🎉 What's Been Created

All Railway deployment files have been created and configured:

### 1. **Deployment Configuration**
- ✅ `api/Dockerfile` - Docker container for Laravel + Nginx + PHP-FPM
- ✅ `api/railway.json` - Railway deployment settings
- ✅ `api/nixpacks.toml` - Alternative build configuration
- ✅ `api/docker/nginx/` - Nginx web server config
- ✅ `api/docker/supervisor/` - Process manager (Horizon + Scheduler)

### 2. **Deployment Scripts**
- ✅ `api/scripts/railway-deploy.sh` - Pre-deployment automation
- ✅ `api/scripts/railway-health-check.sh` - Post-deployment validation

### 3. **Documentation**
- ✅ `docs/deployment/RAILWAY_DEPLOYMENT.md` - Complete deployment guide
- ✅ `docs/deployment/RAILWAY_ENV_TEMPLATE.md` - Environment variables
- ✅ `docs/deployment/RAILWAY_TO_AWS_MIGRATION.md` - AWS migration plan

---

## ⚡ Quick Start (5 Steps)

### Step 1: Install Railway CLI

```bash
npm install -g @railway/cli
```

### Step 2: Login and Initialize

```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway login
railway init
```

### Step 3: Add Services

```bash
railway add --service postgresql
railway add --service redis
```

### Step 4: Set Environment Variables

```bash
# Generate APP_KEY
php artisan key:generate --show

# Copy output and set in Railway dashboard
# See: docs/deployment/RAILWAY_ENV_TEMPLATE.md for full list
```

### Step 5: Deploy

```bash
railway up
```

**That's it!** 🎉

Your application will be live at: `https://your-project.up.railway.app`

---

## 🔑 Key Features

### ✅ Fully Automated
- Auto-deploys on `git push`
- Runs migrations automatically
- Configures database connections
- Starts queue workers (Horizon)
- Runs scheduled tasks (cron)

### ✅ Multi-Tenant Ready
- Database-per-tenant architecture works out-of-box
- No additional configuration needed
- Stancl tenancy fully supported

### ✅ Production-Grade
- Nginx + PHP-FPM
- Laravel Horizon (queue monitoring)
- Redis caching
- PostgreSQL (multi-AZ)
- Health checks
- Automatic restarts

### ✅ Cost-Effective
- **Free tier:** $5/month credit
- **Estimated cost:** $12-20/month for demo/UAT
- No upfront costs
- Pay-as-you-go

---

## 📂 File Structure

```
api/
├── Dockerfile                          # Main container definition
├── railway.json                        # Railway configuration
├── nixpacks.toml                      # Alternative build config
├── docker/
│   ├── nginx/
│   │   ├── nginx.conf                 # Nginx main config
│   │   └── default.conf               # Site configuration
│   └── supervisor/
│       └── supervisord.conf           # Process manager config
└── scripts/
    ├── railway-deploy.sh              # Deployment automation
    └── railway-health-check.sh        # Health verification

docs/deployment/
├── RAILWAY_DEPLOYMENT.md              # Complete guide (30 min setup)
├── RAILWAY_ENV_TEMPLATE.md            # Environment variables
└── RAILWAY_TO_AWS_MIGRATION.md        # Post-UAT migration plan
```

---

## 🎯 What Runs on Railway

### Web Server
- **Nginx** - Handles HTTP requests
- **PHP-FPM** - Executes Laravel code
- **Port:** 8080 (exposed)

### Background Workers
- **Horizon** - Queue job processor
  - Processes: Payment webhooks, SMS sending, file exports
  - Dashboard: `https://your-domain/horizon`
  
- **Scheduler** - Cron job runner
  - Expire out-passes (daily midnight)
  - Attendance sessions (every 15 min)
  - Payment reminders (hourly)
  - Data retention (weekly)

### Services
- **PostgreSQL** - Multi-tenant databases (auto-provisioned)
- **Redis** - Cache + Queue backend (auto-provisioned)
- **AWS S3** - File storage (external, you configure)

---

## 🔐 Security Checklist

Before deploying:

- [ ] Generate unique `APP_KEY` (don't use default)
- [ ] Set `APP_DEBUG=false`
- [ ] Configure all webhook secrets
- [ ] Use strong database password (Railway auto-generates)
- [ ] Make S3 bucket private (no public access)
- [ ] Enable HTTPS (automatic on Railway)
- [ ] Configure Sentry for error tracking
- [ ] Set up rate limiting (already configured)

---

## 📱 Mobile App Configuration

After Railway deployment, update mobile apps:

**File:** `mobile/app.config.ts`

```typescript
export default {
  extra: {
    apiUrl: 'https://your-project.up.railway.app/api',
    // ... rest of config
  }
}
```

**Test with Expo:**
```bash
cd mobile
npx expo start
```

---

## 🔄 Deployment Workflow

### Automatic Deployments

Every `git push` to `main` triggers:

1. **Build Phase** (2-3 minutes)
   - Pull code from GitHub
   - Install Composer dependencies
   - Install NPM dependencies
   - Build frontend assets
   - Create Docker image

2. **Deploy Phase** (1-2 minutes)
   - Start new container
   - Run health checks
   - Route traffic to new container
   - Terminate old container

3. **Post-Deploy** (automatic)
   - Run migrations
   - Clear/rebuild caches
   - Restart queue workers

**Total time:** ~5 minutes per deployment

### Manual Deployment

```bash
railway up
```

---

## 📊 Monitoring

### Railway Dashboard
Access metrics at: `https://railway.app/project/<your-project>`

**Available metrics:**
- CPU usage
- Memory usage
- Network traffic
- Request count
- Response times

### Laravel Horizon
Access at: `https://your-domain.railway.app/horizon`

**Monitor:**
- Queue jobs (pending/processing/completed)
- Failed jobs
- Job throughput
- Average wait time

### Application Logs

```bash
# Real-time logs
railway logs --follow

# Last 100 lines
railway logs --tail 100

# Filter by service
railway logs --service web
```

---

## 🆘 Troubleshooting

### Deployment Fails

```bash
# Check build logs
railway logs --build

# Common fixes:
# - Composer timeout: Increase timeout in composer.json
# - Missing dependencies: Check composer.json/package.json
# - PHP version: Verify Dockerfile uses PHP 8.2
```

### Database Connection Error

```bash
# Verify PostgreSQL service exists
railway services

# Check environment variables
railway variables | grep DB

# Test connection
railway run php artisan tinker --execute="DB::connection()->getPdo();"
```

### Queue Jobs Not Processing

```bash
# Check Horizon status
railway run php artisan horizon:status

# View failed jobs
railway run php artisan queue:failed

# Retry failed jobs
railway run php artisan queue:retry all

# Restart service (restarts Horizon)
railway restart
```

### 500 Internal Server Error

```bash
# Check application logs
railway logs --tail 500

# Common causes:
# - Missing APP_KEY
# - Database connection failed
# - Redis connection failed
# - Invalid environment variables
```

---

## 💰 Cost Breakdown

### Development/Demo (Small Scale)
- **Compute:** $5-8/month (512MB RAM)
- **PostgreSQL:** $5/month (1GB storage)
- **Redis:** $2-5/month (256MB RAM)
- **Total:** **$12-18/month**

### UAT (Medium Scale)
- **Compute:** $10-15/month (1GB RAM)
- **PostgreSQL:** $8-10/month (5GB storage)
- **Redis:** $5/month (512MB RAM)
- **Total:** **$23-30/month**

**Free Tier:**
Railway gives $5/month credit, so small demos can be **FREE**!

---

## 🚀 Next Steps

### Phase 1: Deploy to Railway (Now)
**Duration:** 30-45 minutes

1. Follow [RAILWAY_DEPLOYMENT.md](./docs/deployment/RAILWAY_DEPLOYMENT.md)
2. Configure environment variables
3. Deploy application
4. Run health checks
5. Test with mobile apps

### Phase 2: User Acceptance Testing (2-4 weeks)
**Activities:**
- Invite test users
- Import real data
- Test all workflows
- Collect feedback
- Monitor performance
- Fix bugs

### Phase 3: Migrate to AWS (Post-UAT)
**Duration:** 4-8 hours

1. Follow [RAILWAY_TO_AWS_MIGRATION.md](./docs/deployment/RAILWAY_TO_AWS_MIGRATION.md)
2. Provision AWS infrastructure
3. Migrate data
4. Test thoroughly
5. Cut over DNS
6. Monitor for 48 hours
7. Decommission Railway

---

## 📋 Deployment Checklist

### Before Deployment
- [ ] Railway account created
- [ ] Railway CLI installed
- [ ] AWS S3 bucket created (for file storage)
- [ ] SendGrid API key obtained
- [ ] MSG91 API key obtained
- [ ] Razorpay credentials obtained
- [ ] FCM server key obtained

### During Deployment
- [ ] Railway project initialized
- [ ] PostgreSQL service added
- [ ] Redis service added
- [ ] Environment variables configured
- [ ] APP_KEY generated and set
- [ ] Initial deployment successful

### After Deployment
- [ ] Health checks passing
- [ ] Filament admin accessible
- [ ] Horizon dashboard working
- [ ] Mobile apps connected
- [ ] Test login successful
- [ ] Test QR generation working
- [ ] Test file upload working
- [ ] Monitoring configured

---

## 📚 Documentation Links

- **Setup Guide:** [docs/deployment/RAILWAY_DEPLOYMENT.md](./docs/deployment/RAILWAY_DEPLOYMENT.md)
- **Environment Config:** [docs/deployment/RAILWAY_ENV_TEMPLATE.md](./docs/deployment/RAILWAY_ENV_TEMPLATE.md)
- **AWS Migration:** [docs/deployment/RAILWAY_TO_AWS_MIGRATION.md](./docs/deployment/RAILWAY_TO_AWS_MIGRATION.md)
- **API Specification:** [api_spec_v_1_1.md](./api_spec_v_1_1.md)
- **Architecture:** [docs/ARCHITECTURE_Overview.md](./docs/ARCHITECTURE_Overview.md)

---

## ✅ Summary

**Railway is ready to use!** You have:

✅ Complete deployment configuration  
✅ Automated build and deploy pipeline  
✅ Multi-tenant support out-of-box  
✅ Background workers configured  
✅ Health monitoring setup  
✅ Migration path to AWS documented  

**Estimated Time to First Deploy:** 30-45 minutes

**Next Action:** Run `railway login` and follow [RAILWAY_DEPLOYMENT.md](./docs/deployment/RAILWAY_DEPLOYMENT.md)

---

**Questions?** Check the troubleshooting section in [RAILWAY_DEPLOYMENT.md](./docs/deployment/RAILWAY_DEPLOYMENT.md)

**Need Help?** Review deployment logs with `railway logs --follow`

---

**Version:** 1.0  
**Created:** October 2025  
**Maintained By:** MAP Development Team

