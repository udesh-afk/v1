# 🔧 Fix "Dockerfile Does Not Exist" Error

**Error:** `Dockerfile 'Dockerfile' does not exist`

**Cause:** Railway is looking in the wrong directory. The Dockerfile is at `api/Dockerfile` but Railway is looking at the root.

---

## ✅ **Solution 1: Fix Root Directory** (If you want to use Docker)

### Step-by-Step:

1. **Open Railway:** https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172

2. **Click your API service** (the one that's failing)

3. **Click "Settings"** (tab at top)

4. **Scroll to "Build" section**

5. **Find "Root Directory"**
   - It's probably empty or wrong
   - Change it to: `api` (lowercase, no slashes)

6. **Verify "Build Method":**
   - Should say: `Dockerfile`
   - If not, select it from dropdown

7. **Click "Redeploy"** button (top right)

Railway will now look inside the `api` folder and find the Dockerfile!

---

## ✅ **Solution 2: Use Nixpacks Instead** (RECOMMENDED - Easier!)

Nixpacks auto-detects Laravel - no Dockerfile needed!

### Step-by-Step:

1. **Open Railway:** https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172

2. **Click your API service**

3. **Click "Settings"**

4. **In "Build" section, set these:**

   **Builder:** `Nixpacks` ⬅️ Change from Dockerfile to this

   **Root Directory:** `api`

   **Install Command:** (leave blank - auto-detected)

   **Build Command:** (leave blank - auto-detected)

   **Start Command:** 
   ```
   php artisan serve --host=0.0.0.0 --port=$PORT
   ```

5. **Click "Redeploy"**

### Why This Is Better:

- ✅ No Dockerfile needed
- ✅ Auto-detects PHP/Laravel
- ✅ Faster builds
- ✅ Less configuration
- ✅ Works great for Laravel

---

## 📊 Expected Results

### After fixing, you'll see:

**Build logs will show:**
```
Using Nixpacks...
Detected PHP application
Installing PHP 8.2
Installing Composer dependencies...
✓ composer install successful
Installing Node dependencies...
✓ npm install successful
Building assets...
✓ npm run build successful
Starting application...
✓ php artisan serve running on port 8080
```

**Deployment status:** ✅ Success (green)

---

## 🐛 If It Still Fails

### Check These:

1. **Root Directory is set:** Must be `api` (lowercase)

2. **Branch is correct:** `feat/student-staff-app-split`

3. **Required variables are set:**
   ```
   APP_KEY=base64:fAeBz1853U3BOlXL7KV9qdJz/ou0WT0E9klfxMl57MQ=
   APP_ENV=production
   APP_DEBUG=false
   ```

4. **PostgreSQL and Redis are running** (check their status in dashboard)

---

## ⚡ Quick Commands to Verify

After deploying, test these:

```bash
# Check status
cd /Users/paragmasteh/Downloads/MAP/api
railway status

# Should now show a service!

# View logs
railway logs

# Get URL
railway domain
```

---

## 🎯 My Recommendation

**Use Nixpacks (Solution 2)!**

Why?
- Simpler
- No Dockerfile issues
- Auto-detects everything
- Faster
- Less things to configure

The Dockerfile I created is great for advanced setups with Nginx + Horizon, but for getting started quickly, Nixpacks is perfect.

---

## 📝 Settings Summary (Nixpacks Approach)

Copy these exact settings:

```
Builder: Nixpacks
Root Directory: api
Branch: feat/student-staff-app-split
Start Command: php artisan serve --host=0.0.0.0 --port=$PORT
```

Then add variables:
```
APP_KEY=base64:fAeBz1853U3BOlXL7KV9qdJz/ou0WT0E9klfxMl57MQ=
APP_ENV=production
APP_DEBUG=false
DB_CONNECTION=pgsql
CACHE_DRIVER=redis
QUEUE_CONNECTION=redis
```

---

## ✅ Next Steps

1. Go to Railway dashboard
2. Settings → Build → Change to Nixpacks
3. Set root directory to `api`
4. Set start command as shown above
5. Click Redeploy
6. Wait 5 minutes
7. Test your app!

---

**This will work!** The Dockerfile exists, we just need Railway to look in the right place, or use Nixpacks which is easier. 🚀

