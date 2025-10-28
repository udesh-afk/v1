# Verify 403 Fix - Manual Testing Guide

## 🎯 Quick Verification (30 seconds)

Run this automated test script:

```bash
cd /Users/paragmasteh/Downloads/MAP
./test-admin-simple.sh
```

**Expected Output:**
```
✅ PASS: Got 302 redirect (expected)
✅ User: admin@mapservices.in
✅ Connection: pgsql
✅ Has Super Admin: YES
✅ Roles: Super Admin
✅ canAccessPanel: YES
✅ Panel guard: web
```

---

## 🌐 Browser Testing

### Step 1: Open Admin Panel
Navigate to: **https://admin.mapservices.in/admin**

**Expected**: Login page appears (not 403 error)

### Step 2: Login
- **Email**: `admin@mapservices.in`
- **Password**: `Admin@123`

**Expected**: Login succeeds and redirects to dashboard

### Step 3: Verify Dashboard Access
After login, you should see:
- ✅ Filament admin dashboard
- ✅ Navigation menu with resources
- ✅ Dashboard widgets
- ❌ **NO** "403 Forbidden" error

---

## 🔍 What Was Fixed

### The Problem:
```php
// User.php - BEFORE
protected $connection = 'sqlite';  // ❌ Wrong database!
```

**Result**: 
- User found ✅
- Roles NOT found ❌ (looking in wrong database)
- `hasRole('Super Admin')` = `false`
- 403 Forbidden error

### The Solution:
```php
// User.php - AFTER
protected $connection = null;  // ✅ Uses default (pgsql)
```

**Result**:
- User found ✅
- Roles found ✅ (correct database)
- `hasRole('Super Admin')` = `true`
- Access granted ✅

---

## 🧪 Technical Verification

### Check Database Connection:
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker exec map-hms-app php artisan tinker --execute=\"
    \\\$u = \\App\\Models\\User::first();
    echo \\\$u->getConnectionName();
  \""
```

**Expected**: `pgsql` (not `sqlite`)

### Check Role Loading:
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker exec map-hms-app php artisan tinker --execute=\"
    \\\$u = \\App\\Models\\User::where('email','admin@mapservices.in')->first();
    var_dump(\\\$u->hasRole('Super Admin'));
  \""
```

**Expected**: `bool(true)`

### Check Panel Access:
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker exec map-hms-app php artisan tinker --execute=\"
    \\\$u = \\App\\Models\\User::where('email','admin@mapservices.in')->first();
    \\\$panel = \\Filament\\Facades\\Filament::getPanel('admin');
    var_dump(\\\$u->canAccessPanel(\\\$panel));
  \""
```

**Expected**: `bool(true)`

---

## 📊 Checklist

Use this checklist to verify the fix:

- [ ] Automated test script passes all checks
- [ ] Admin panel login page loads (no 403)
- [ ] Login with admin credentials succeeds
- [ ] Dashboard is accessible after login
- [ ] Database connection is `pgsql` (not `sqlite`)
- [ ] `hasRole('Super Admin')` returns `true`
- [ ] `canAccessPanel()` returns `true`
- [ ] No "403 Forbidden" errors in browser
- [ ] No authorization errors in logs

---

## 🚨 Troubleshooting

### If 403 Still Appears:

1. **Check role assignment:**
   ```bash
   sudo docker exec map-hms-app php artisan tinker --execute="
     \$u = \App\Models\User::where('email','admin@mapservices.in')->first();
     echo \$u->roles->pluck('name')->join(', ');
   "
   ```
   Should show: `Super Admin`

2. **Check role guard_name:**
   ```bash
   sudo docker exec map-hms-app php artisan tinker --execute="
     \$role = \Spatie\Permission\Models\Role::where('name','Super Admin')->first();
     echo \$role->guard_name;
   "
   ```
   Should show: `web`

3. **Clear all caches again:**
   ```bash
   sudo docker exec map-hms-app php artisan optimize:clear
   sudo docker restart map-hms-app
   ```

4. **Check debug logs:**
   ```bash
   sudo docker exec map-hms-app tail -50 /var/www/html/storage/logs/laravel.log
   ```
   Look for: `SuperAdminAccess check` entries

### If Role is Missing:

Assign the role:
```bash
sudo docker exec map-hms-app php artisan tinker --execute="
  \$u = \App\Models\User::where('email','admin@mapservices.in')->first();
  \$u->assignRole('Super Admin');
  echo 'Role assigned';
"
```

### If Guard Name is Wrong:

Fix the guard:
```bash
sudo docker exec map-hms-app php artisan roles:fix-guards
```

---

## ✅ Success Criteria

The fix is **successful** when:

1. ✅ All automated tests pass
2. ✅ Login works without errors
3. ✅ Dashboard loads without 403
4. ✅ Database connection is `pgsql`
5. ✅ Role checks return `true`

---

## 📝 Notes

- **Local vs Production**: Local uses SQLite, production uses PostgreSQL
- **Connection Property**: Setting to `null` makes it environment-aware
- **Guard Alignment**: Filament and Spatie both use `web` guard
- **Debug Mode**: `DEBUG_403=true` enables detailed logging

---

## 🎉 Expected Result

After applying the fix, you should be able to:

1. Navigate to `https://admin.mapservices.in/admin`
2. Login with Super Admin credentials
3. Access the full admin dashboard
4. Use all admin features without 403 errors

**The 403 error should be completely resolved!**


