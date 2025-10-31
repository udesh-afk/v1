# MAP HMS - Quick Start Guide (403/500 Error Fixes)

## 🚀 Deploy in 5 Minutes

### Step 1: Deploy Fixes (3-5 minutes)
```bash
cd /Users/paragmasteh/Downloads/MAP
./fix-403-errors-deploy.sh
```

### Step 2: Verify (1-2 minutes)
```bash
./verify-403-fixes.sh
```

### Step 3: Test Login
1. Go to: https://admin.mapservices.in/admin/login
2. Check `ADMIN_CREDENTIALS.md` for login details
3. Login should work without 403 errors ✅

---

## 🔧 What Was Fixed

| Issue | File | Fix |
|-------|------|-----|
| Role model used SQLite on AWS | `Role.php` | Changed to use default connection |
| Permission model used SQLite | `Permission.php` | Changed to use default connection |
| Admin paths not recognized | `ValidateTenantAccess.php` | Removed leading slashes from paths |

---

## 📊 Architecture Summary

### Central Database (PostgreSQL)
- Users (all)
- Roles & Permissions
- Tenants
- Domains

### Tenant Databases (One per institution)
- Campuses
- Hostels
- Students
- Tickets
- Notices

**Key:** Users/Roles are shared (central), operational data is isolated (tenant).

---

## ✅ Success Checklist

- [ ] Deployment script completed without errors
- [ ] Verification script shows all tests passing
- [ ] Admin panel login works
- [ ] Dashboard loads without 403 errors
- [ ] All admin resources accessible

---

## 🆘 If Something Fails

**Check logs:**
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
sudo docker exec map-hms-app tail -100 /var/www/html/storage/logs/laravel.log
```

**Test database:**
```bash
sudo docker exec map-hms-app php artisan tinker
>>> config('database.default')  // Should be 'pgsql'
>>> \App\Models\Role::count()   // Should be > 0
```

**Re-seed data:**
```bash
sudo docker exec map-hms-app php artisan db:seed --class=RolesAndPermissionsSeeder
sudo docker exec map-hms-app php artisan db:seed --class=DemoTenantSeeder
```

---

## 📚 Full Documentation

See `CRITICAL_FIXES_APPLIED.md` for complete details.

