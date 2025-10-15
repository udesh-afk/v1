# 🚀 Railway Deployment - Quick Start Card

> **TL;DR:** Add PostgreSQL + Redis + AWS S3 credentials in Railway Dashboard, then deploy.

---

## ⚡ 3-Step Quick Start (5 minutes)

### 1️⃣  Open Railway Dashboard
```
https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172
```

### 2️⃣  Add Services (2 clicks)
- Click **"+ New"** → **Database** → **PostgreSQL**
- Click **"+ New"** → **Database** → **Redis**

### 3️⃣  Add AWS Variables (4 variables)
- Click **"api"** service → **"Variables"** → **"New Variable"**
- Add:
  ```
  AWS_ACCESS_KEY_ID=your_key
  AWS_SECRET_ACCESS_KEY=your_secret
  AWS_BUCKET=map-hms-demo
  AWS_DEFAULT_REGION=ap-south-1
  ```

### 🚀 Deploy
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway up --detach
```

**Done!** Monitor at: https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172

---

## 📋 Helper Commands

```bash
# Check configuration before deploying
./check-railway-config.sh

# Deploy to Railway
cd api && railway up --detach

# Get your app URL
cd api && railway domain

# Test deployment
./test-railway-deployment.sh

# View logs
cd api && railway open
```

---

## 🔗 Important Links

- **Railway Project:** https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172
- **After Deploy:** `https://YOUR-DOMAIN.railway.app/admin`

---

## 📖 Documentation

| File | Purpose |
|------|---------|
| `RAILWAY_DEPLOYMENT_SUMMARY.md` | Complete overview & status |
| `RAILWAY_DEPLOYMENT_STEPS.md` | Detailed step-by-step guide |
| `AWS_S3_QUICK_SETUP.md` | AWS S3 setup guide |
| `check-railway-config.sh` | Verify configuration |
| `test-railway-deployment.sh` | Test deployed app |
| `deploy-to-railway.sh` | Guided deployment |

---

## ⏱️ What to Expect

- **Add services:** 2 minutes
- **Add AWS vars:** 2 minutes  
- **Deploy:** 8-10 minutes
- **Total:** ~15 minutes from now to live app

---

## ✅ Current Status

- [x] Railway CLI installed
- [x] Authenticated
- [x] Project created
- [x] Code uploaded
- [ ] **← Add PostgreSQL (do this now)**
- [ ] **← Add Redis (do this now)**
- [ ] **← Add AWS credentials (do this now)**
- [ ] Deploy
- [ ] Test

---

## 🆘 Quick Troubleshooting

**"No deployments found"**  
→ Add PostgreSQL and Redis first

**"Database connection failed"**  
→ Wait 30 seconds, then click "Redeploy"

**"S3 connection failed"**  
→ Check AWS variables are correct

**More help:**  
→ Read `RAILWAY_DEPLOYMENT_STEPS.md`

---

## 🎯 After Deployment

1. Get URL: `railway domain`
2. Open admin: `https://YOUR-DOMAIN.railway.app/admin`
3. Run Onboarding Wizard
4. Create first tenant
5. Test mobile apps

---

**Ready? Start here:** https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172


