# 🔍 Verify Specific Routes We Added

## ⚠️ Important Note

Your colleague verified that `/api/v1/mobile/dashboard` works, but **the mobile app needs `/api/v1/dashboard`** (without `/mobile/`).

## 📋 Routes to Verify

The routes we added should be accessible at:
- `/api/v1/dashboard` (NOT `/api/v1/mobile/dashboard`)
- `/api/v1/gate-passes`
- `/api/v1/attendance`
- `/api/v1/notices`
- `/api/v1/auth/me`
- `/api/v1/profile`

## 🧪 Test Commands for Colleague

Run these on AWS server:

### Test 1: Check if Routes Are Registered

```bash
sudo docker exec map-hms-app php artisan route:list --path=api/v1 | grep -E "(dashboard|gate-passes|attendance|notices)"
```

**Should show**:
```
GET|HEAD  api/v1/dashboard
GET|HEAD  api/v1/gate-passes
GET|HEAD  api/v1/attendance
GET|HEAD  api/v1/notices
```

**If empty**, routes aren't registered!

### Test 2: Verify Routes File Has Our Changes

```bash
sudo docker exec map-hms-app grep -A 5 "Tenant-specific routes accessible via central domain" routes/api.php
```

**Should show**: The comment and routes we added

### Test 3: Test Endpoints Directly

```bash
# Test dashboard (should return 401, NOT 404)
curl -X GET "https://admin.mapservices.in/api/v1/dashboard" \
  -H "X-Tenant-Code: STXAV" \
  -H "Accept: application/json"
```

**Expected**: Status 401 (Unauthorized) or 400
**NOT**: Status 404 (Not Found)

### Test 4: Check Route Cache

```bash
# Clear route cache
sudo docker exec map-hms-app php artisan route:clear

# Rebuild route cache
sudo docker exec map-hms-app php artisan route:cache

# Check routes again
sudo docker exec map-hms-app php artisan route:list --path=api/v1 | grep dashboard
```

## 🐛 If Routes Still Not Showing

**Check if routes file was updated**:
```bash
sudo docker exec map-hms-app cat routes/api.php | tail -250 | head -50
```

**Should show**: Our routes section starting around line 227-230

**Check for syntax errors**:
```bash
sudo docker exec map-hms-app php -l routes/api.php
```

**Should show**: No syntax errors

**Check Laravel logs**:
```bash
sudo docker exec map-hms-app tail -50 storage/logs/laravel.log | grep -i "route\|error"
```

## ✅ Expected Result

After verification, these endpoints should work:
- ✅ `/api/v1/dashboard` → 401 (needs auth) or 200 (with token)
- ✅ `/api/v1/gate-passes` → 401 or 200
- ✅ `/api/v1/attendance` → 401 or 200
- ✅ `/api/v1/notices` → 401 or 200

**NOT** 404!

---

**Key Point**: Mobile app uses `/api/v1/dashboard`, NOT `/api/v1/mobile/dashboard`







