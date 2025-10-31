# Deployment Documentation

This directory contains deployment guides for MAP-HMS at different stages.

---

## 📚 Documentation Overview

### For Demo/UAT Phase

1. **[RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md)** ⭐ **START HERE**
   - Complete step-by-step Railway deployment guide
   - 30-45 minute setup time
   - Cost: $12-30/month
   - **Perfect for demo and UAT testing**

2. **[RAILWAY_ENV_TEMPLATE.md](./RAILWAY_ENV_TEMPLATE.md)**
   - All required environment variables
   - Copy-paste ready configuration
   - Service-specific setup instructions

### For Production Phase

3. **[RAILWAY_TO_AWS_MIGRATION.md](./RAILWAY_TO_AWS_MIGRATION.md)**
   - Complete AWS infrastructure setup
   - Data migration procedures
   - Blue-green deployment strategy
   - Rollback procedures
   - **Use after successful UAT**

---

## 🚀 Quick Start

### Phase 1: Deploy to Railway (Now)

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login and initialize
cd api
railway login
railway init

# 3. Add services
railway add --service postgresql
railway add --service redis

# 4. Set environment variables
railway variables
# (See RAILWAY_ENV_TEMPLATE.md for full list)

# 5. Deploy
railway up

# 6. Get your URL
railway domain
```

**Done!** Your API is live at: `https://your-project.up.railway.app`

**Detailed instructions:** [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md)

---

### Phase 2: Migrate to AWS (After UAT)

```bash
# 1. Provision AWS infrastructure (Terraform)
cd infrastructure/terraform
terraform apply

# 2. Export data from Railway
railway run pg_dumpall > backup.sql

# 3. Import to AWS RDS
psql -h $RDS_ENDPOINT -f backup.sql

# 4. Deploy application to ECS/EC2

# 5. Update DNS to point to AWS

# 6. Update mobile apps
```

**Detailed instructions:** [RAILWAY_TO_AWS_MIGRATION.md](./RAILWAY_TO_AWS_MIGRATION.md)

---

## 📋 Which Guide Should I Use?

| Scenario | Use This Guide |
|----------|---------------|
| **First deployment** | [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md) |
| **Demo to client** | [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md) |
| **UAT testing** | [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md) |
| **Production launch** | [RAILWAY_TO_AWS_MIGRATION.md](./RAILWAY_TO_AWS_MIGRATION.md) |
| **Scaling to 100+ users** | [RAILWAY_TO_AWS_MIGRATION.md](./RAILWAY_TO_AWS_MIGRATION.md) |

---

## 🎯 Deployment Strategy

```
Development
    ↓
Local Testing
    ↓
Railway (Demo/UAT) ← YOU ARE HERE
    ↓
User Testing (2-4 weeks)
    ↓
AWS Production
    ↓
Scale & Optimize
```

---

## 💡 Why Railway First?

✅ **Faster setup** (30 min vs 4 hours)  
✅ **Lower cost** ($15/month vs $200/month)  
✅ **Zero DevOps** (automated everything)  
✅ **Perfect for testing** (easy to tear down)  
✅ **Easy migration to AWS** (same Docker setup)

---

## 🔧 What's Included

All deployment files are ready:

```
api/
├── Dockerfile                 # Container definition
├── railway.json              # Railway config
├── nixpacks.toml            # Alternative build
├── docker/
│   ├── nginx/               # Web server config
│   └── supervisor/          # Process manager
└── scripts/
    ├── railway-deploy.sh    # Deployment automation
    └── railway-health-check.sh  # Health checks
```

---

## 📞 Need Help?

1. **Setup issues:** See [RAILWAY_DEPLOYMENT.md § Troubleshooting](./RAILWAY_DEPLOYMENT.md#troubleshooting)
2. **Environment variables:** See [RAILWAY_ENV_TEMPLATE.md](./RAILWAY_ENV_TEMPLATE.md)
3. **Migration questions:** See [RAILWAY_TO_AWS_MIGRATION.md](./RAILWAY_TO_AWS_MIGRATION.md)

---

## ✅ Checklist

### Before First Deploy
- [ ] Railway account created
- [ ] AWS S3 bucket created (for files)
- [ ] SendGrid API key obtained
- [ ] MSG91 API key obtained
- [ ] Razorpay credentials obtained

### After Railway Deploy
- [ ] Health checks passing
- [ ] Filament admin accessible
- [ ] Mobile apps connected
- [ ] Test data imported
- [ ] UAT users invited

### Before AWS Migration
- [ ] UAT completed successfully
- [ ] All bugs fixed
- [ ] Performance benchmarks met
- [ ] Security audit passed
- [ ] Backup strategy defined

---

**Next Step:** Open [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md) and start deploying! 🚀

