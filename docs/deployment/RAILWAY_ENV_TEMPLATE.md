# Railway Environment Variables Template

Copy these environment variables to your Railway project dashboard.

## Quick Setup

1. **Auto-injected by Railway** (when you add services):
   - `DATABASE_URL` (PostgreSQL)
   - `REDIS_URL` (Redis)
   - `RAILWAY_PUBLIC_DOMAIN`
   - `PORT`

2. **Copy all variables below** to Railway dashboard → Project → Variables

---

## Required Environment Variables

```bash
# ============================================
# APPLICATION
# ============================================
APP_NAME=MAP-HMS
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:GENERATE_THIS_LOCALLY
APP_URL=https://${RAILWAY_PUBLIC_DOMAIN}

# ============================================
# DATABASE (PostgreSQL) - Auto-configured
# ============================================
DB_CONNECTION=pgsql
# Railway auto-injects: PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD

# ============================================
# REDIS - Auto-configured
# ============================================
REDIS_CLIENT=phpredis
CACHE_DRIVER=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis
# Railway auto-injects: REDIS_HOST, REDIS_PORT, REDIS_PASSWORD

# ============================================
# FILE STORAGE (AWS S3)
# ============================================
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=your_aws_access_key_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_key_here
AWS_DEFAULT_REGION=ap-south-1
AWS_BUCKET=map-hms-demo
AWS_USE_PATH_STYLE_ENDPOINT=false
S3_PRESIGNED_URL_EXPIRY=3600

# ============================================
# MAIL (SendGrid)
# ============================================
MAIL_MAILER=sendgrid
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME=MAP-HMS
SENDGRID_API_KEY=SG.your_key_here
SENDGRID_WEBHOOK_VERIFICATION_KEY=your_public_key_here

# ============================================
# SMS (MSG91)
# ============================================
MSG91_AUTH_KEY=your_msg91_key_here
MSG91_SENDER_ID=MAPHST
MSG91_ROUTE=4

# ============================================
# PUSH NOTIFICATIONS (FCM)
# ============================================
FCM_SERVER_KEY=your_fcm_key_here
FCM_SENDER_ID=your_sender_id_here

# ============================================
# PAYMENTS (Razorpay)
# ============================================
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_secret_here
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here

# ============================================
# MONITORING (Optional but Recommended)
# ============================================
SENTRY_LARAVEL_DSN=https://xxx@sentry.io/xxx
SENTRY_TRACES_SAMPLE_RATE=0.2
SENTRY_ENVIRONMENT=railway

# ============================================
# SECURITY
# ============================================
OTP_EXPIRY_MINUTES=5
OTP_MAX_ATTEMPTS=3
SESSION_LIFETIME=120

# ============================================
# LOGS
# ============================================
LOG_CHANNEL=stack
LOG_LEVEL=info
LOG_STDERR_FORMATTER=Monolog\Formatter\JsonFormatter
```

---

## How to Generate APP_KEY

Run this locally:

```bash
cd api
php artisan key:generate --show
```

Copy the output (including `base64:` prefix) to Railway.

---

## Service-Specific Setup

### PostgreSQL
1. Add PostgreSQL service in Railway
2. Railway auto-injects `DATABASE_URL` and related variables
3. No manual configuration needed

### Redis
1. Add Redis service in Railway
2. Railway auto-injects `REDIS_URL` and related variables
3. No manual configuration needed

### AWS S3
1. Create S3 bucket: `map-hms-demo` (or your preferred name)
2. Create IAM user with S3 permissions
3. Generate access keys
4. Update `AWS_*` variables above

---

## Optional Variables

```bash
# Horizon Dashboard
HORIZON_DOMAIN=${RAILWAY_PUBLIC_DOMAIN}
HORIZON_PATH=horizon

# Rate Limiting
API_RATE_LIMIT=60
LOGIN_RATE_LIMIT=5

# Telescope (Development only)
TELESCOPE_ENABLED=false

# Tenancy
TENANCY_DATABASE_AUTO_DELETE=false
```

---

## Validation Checklist

After setting variables, verify:

- [ ] APP_KEY is set (not empty)
- [ ] DATABASE_URL exists (auto-injected)
- [ ] REDIS_URL exists (auto-injected)
- [ ] AWS_ACCESS_KEY_ID is set
- [ ] SENDGRID_API_KEY is set
- [ ] MSG91_AUTH_KEY is set
- [ ] RAZORPAY_KEY_ID is set
- [ ] All webhook secrets are set

---

## Next Steps

After configuring environment variables:

1. Deploy to Railway
2. Run migrations (automatic on first deploy)
3. Access Filament admin at: `https://your-domain.railway.app/admin`
4. Create first tenant via Onboarding Wizard

---

**Related Documents:**
- [Railway Deployment Guide](./RAILWAY_DEPLOYMENT.md)
- [AWS Migration Guide](./RAILWAY_TO_AWS_MIGRATION.md)

