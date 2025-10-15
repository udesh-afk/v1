# Railway Deployment - Final Steps

## Current Status

✅ Railway CLI authenticated  
✅ R2 Storage configured  
✅ Project created  
✅ Code uploaded  
❌ **Database connections missing**

---

## The Issue

Your Railway project has PostgreSQL and Redis services, but they're not connected to your `api` service. The `api` service needs these environment variables:

- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string

---

## Solution: Connect Databases (2 minutes)

### Step 1: Open Railway Dashboard

**Direct link:** https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172

### Step 2: Connect PostgreSQL to API

1. Click on your **"api"** service (the main service)
2. Click the **"Variables"** tab
3. Look for a button like **"Reference"** or **"Add Reference"** or **"+ New Variable"**
4. If you see **"Add Reference"**:
   - Click it
   - Select **"PostgreSQL"** from the dropdown
   - Select the variable **"DATABASE_URL"**
   - Click "Add"

5. If you don't see "Add Reference", manually add:
   - Click **"+ New Variable"**
   - Go to your PostgreSQL service → Variables tab
   - Copy the **DATABASE_URL** value
   - Paste it in your api service as a new variable

### Step 3: Connect Redis to API

Repeat the same process for Redis:

1. Still in **"api"** service → **"Variables"** tab
2. Click **"Add Reference"** (or **"+ New Variable"**)
3. Select **"Redis"** → **"REDIS_URL"**
4. Click "Add"

OR manually:
- Go to Redis service → Variables → Copy REDIS_URL
- Go back to api service → Add new variable → Paste

### Step 4: Verify Variables

After adding both, your api service should have these in Variables tab:
```
DATABASE_URL = postgresql://...
REDIS_URL = redis://...
```

### Step 5: Redeploy

Railway should automatically redeploy. If not:

```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway up --detach
```

---

## Alternative: Manual Connection via CLI

If Railway dashboard is difficult, you can do this:

1. **Get database credentials from Railway Dashboard:**
   - Click PostgreSQL → Variables → Copy all values
   - Click Redis → Variables → Copy all values

2. **Share them with me, and I'll add them via CLI**

Example format:
```
PostgreSQL DATABASE_URL: postgresql://postgres:password@host:port/railway
Redis REDIS_URL: redis://default:password@host:port
```

---

## What Happens After Connection

1. ✅ Railway detects new variables
2. ✅ Triggers automatic redeploy
3. ✅ Build takes 5-8 minutes
4. ✅ Application goes live
5. ✅ Health endpoint responds: `{"status":"ok"}`

---

## Visual Guide

Your Railway dashboard should show:

```
┌─────────────────────────────────────────────────────┐
│  map-hms-demo Project                               │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ┌────────────┐    ┌──────────────┐  ┌───────────┐ │
│  │    api     │◄───│  PostgreSQL  │  │   Redis   │ │
│  │            │    │              │  │           │ │
│  │ Variables: │    │ Variables:   │  │Variables: │ │
│  │ DATABASE   │    │ DATABASE_URL │  │REDIS_URL  │ │
│  │ _URL ✓     │    │              │  │           │ │
│  │ REDIS_URL✓ │    │              │  │           │ │
│  └────────────┘    └──────────────┘  └───────────┘ │
│       ↑                   ↑                ↑        │
│       └───────────────────┴────────────────┘        │
│             (Connected via references)              │
└─────────────────────────────────────────────────────┘
```

---

## Test After Deployment

```bash
# Wait for build (8-10 minutes)
# Then test:
curl https://api-production-1e5e.up.railway.app/api/health

# Expected response:
{"status":"ok","timestamp":"2025-10-15T..."}
```

---

## If You're Still Stuck

Share a screenshot of your Railway dashboard showing:
1. The services (api, PostgreSQL, Redis)
2. The Variables tab of your api service

Or, share the DATABASE_URL and REDIS_URL values and I'll add them via CLI!

---

**Your app URL (will work after connection):**
```
https://api-production-1e5e.up.railway.app
```

**Admin panel:**
```
https://api-production-1e5e.up.railway.app/admin
```

**Horizon:**
```
https://api-production-1e5e.up.railway.app/horizon
```

---


