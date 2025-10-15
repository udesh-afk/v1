# Connect PostgreSQL and Redis to Your API Service

## Current Situation

✅ PostgreSQL exists in project  
✅ Redis exists in project  
❌ **Not connected to api service** (missing DATABASE_URL, REDIS_URL)

This is why the app returns 404 - it can't find the database connections.

---

## How to Connect Them (1 minute)

### Step 1: Open Railway Dashboard

https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172

### Step 2: Click on PostgreSQL Service

1. Click on the **PostgreSQL** box/service
2. Go to the **"Variables"** tab
3. Look for variables like:
   - `PGHOST`
   - `PGUSER`
   - `PGPASSWORD`
   - `PGDATABASE`
   - `DATABASE_URL`

4. **Copy the `DATABASE_URL`** value

### Step 3: Add DATABASE_URL to API Service

1. Click on your **"api"** service
2. Go to **"Variables"** tab
3. Click **"New Variable"**
4. Add:
   ```
   Name: DATABASE_URL
   Value: [paste the DATABASE_URL you copied]
   ```
5. Click "Add"

### Step 4: Do the Same for Redis

1. Click on **Redis** service
2. Go to **"Variables"** tab
3. Copy the **`REDIS_URL`** value

4. Go back to **"api"** service → **"Variables"**
5. Click **"New Variable"**
6. Add:
   ```
   Name: REDIS_URL
   Value: [paste the REDIS_URL you copied]
   ```

### Step 5: Redeploy

The deployment should restart automatically after adding variables.

If not, in your terminal run:
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway up --detach
```

---

## Alternative: Use Service References (Easier!)

Railway can auto-connect services:

1. Click on **"api"** service
2. Go to **"Settings"** tab
3. Scroll to **"Service Variables"** or **"Connected Services"**
4. Click **"Add Reference"** or **"Connect Service"**
5. Select **PostgreSQL**
6. Repeat for **Redis**

This automatically creates DATABASE_URL and REDIS_URL references.

---

## Verify Connection

After connecting, run:
```bash
cd /Users/paragmasteh/Downloads/MAP/api
railway variables | grep -E "DATABASE_URL|REDIS_URL"
```

You should see both URLs.

---

## After Connection

Wait 5-8 minutes for build, then test:
```bash
curl https://api-production-1e5e.up.railway.app/api/health
```

Should return:
```json
{"status":"ok","timestamp":"..."}
```

---


