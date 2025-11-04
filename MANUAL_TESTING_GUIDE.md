# Manual Testing Guide - Single Database Migration

## Date: 2025-11-04
## Purpose: Verify tenant isolation after migration

---

## 🧪 Testing Overview

This guide provides step-by-step instructions for manually verifying that tenant isolation is working correctly after migrating from database-per-tenant to single shared database.

---

## ✅ Pre-Testing Checklist

Before starting manual testing, verify:

- [x] Application is running and healthy
- [x] RLS policies are enabled (11 policies)
- [x] Data consolidation complete (1,135 records)
- [x] Health check passing
- [x] All migrations run successfully

**Quick Verification:**
```bash
curl http://localhost/healthz
```

---

## 🧪 Test 1: Verify Tenant Isolation (Tenant User)

### **Objective:** Verify tenant users can only see their own tenant's data

### **Steps:**

1. **Login as Tenant User**
   - Navigate to tenant domain (e.g., `tenant1.example.com`)
   - Login with tenant user credentials
   - Verify you're logged in as tenant user

2. **Check Campus Data**
   - Navigate to Campuses page
   - Verify only campuses for your tenant are visible
   - Count should match tenant's campuses

3. **Check Hostel Data**
   - Navigate to Hostels page
   - Verify only hostels for your tenant are visible
   - Count should match tenant's hostels

4. **Check User Data**
   - Navigate to Users page
   - Verify only users for your tenant are visible
   - Count should match tenant's users

5. **Check Room Data**
   - Navigate to Rooms page
   - Verify only rooms for your tenant are visible
   - Count should match tenant's rooms

6. **Check Student Data**
   - Navigate to Students page
   - Verify only students for your tenant are visible
   - Count should match tenant's students

### **Expected Results:**
- ✅ Only data for the logged-in tenant is visible
- ✅ No data from other tenants is visible
- ✅ Counts match tenant's actual data

### **Test Data:**
- **IIT Mumbai:** 1 campus, 2 hostels, 16 users
- **St. Xavier's College:** 1 campus, 4 hostels, 67 users

---

## 🧪 Test 2: Verify Tenant Isolation (Super Admin)

### **Objective:** Verify Super Admin can see all tenants' data

### **Steps:**

1. **Login as Super Admin**
   - Navigate to central domain (e.g., `admin.example.com`)
   - Login with Super Admin credentials
   - Verify you're logged in as Super Admin

2. **Check All Tenants**
   - Navigate to Tenants page
   - Verify all tenants are visible
   - Count should match total tenants (10)

3. **Check All Campuses**
   - Navigate to Campuses page
   - Verify all campuses from all tenants are visible
   - Count should match total campuses (2)

4. **Check All Hostels**
   - Navigate to Hostels page
   - Verify all hostels from all tenants are visible
   - Count should match total hostels (8)

5. **Check All Users**
   - Navigate to Users page
   - Verify all users from all tenants are visible
   - Count should match total users (350+)

6. **Filter by Tenant**
   - Use tenant filter if available
   - Verify filtering works correctly
   - Verify data updates when filter changes

### **Expected Results:**
- ✅ All tenants' data is visible
- ✅ Super Admin can access all data
- ✅ Filtering by tenant works correctly
- ✅ Counts match total consolidated data

---

## 🧪 Test 3: Test Cross-Tenant Access Prevention

### **Objective:** Verify tenant users cannot access other tenants' data

### **Steps:**

1. **Login as Tenant User (Tenant A)**
   - Login to Tenant A's domain
   - Note the tenant ID and data counts

2. **Try to Access Tenant B's Data**
   - Attempt to access data by direct URL (if possible)
   - Try to modify tenant_id in requests
   - Check for error messages or access denied

3. **Verify Database Queries**
   - Check that queries are filtered by tenant_id
   - Verify RLS policies are enforcing isolation
   - Check application logs for any errors

### **Expected Results:**
- ✅ Access to other tenants' data is denied
- ✅ Error messages are clear and helpful
- ✅ No data leakage between tenants
- ✅ RLS policies are enforcing isolation

---

## 🧪 Test 4: Test Onboarding Flow

### **Objective:** Verify new tenant onboarding works correctly

### **Steps:**

1. **Login as Super Admin**
   - Navigate to Onboarding Wizard
   - Start new tenant onboarding

2. **Fill Onboarding Wizard**
   - Enter tenant details (name, code, domain)
   - Enter campus details
   - Enter hostel details
   - Configure floors and rooms
   - Add staff members
   - Assign amenities and modules

3. **Submit Onboarding**
   - Complete the wizard
   - Submit for provisioning
   - Wait for provisioning to complete

4. **Verify Tenant Created**
   - Check tenant is created in database
   - Verify tenant_id is set correctly
   - Verify status is 'active'

5. **Verify Data Created**
   - Check campus is created with tenant_id
   - Check hostel is created with tenant_id
   - Check rooms are created with tenant_id
   - Check staff users are created with tenant_id
   - Verify ready checks work

6. **Login as New Tenant**
   - Login to new tenant's domain
   - Verify tenant can login
   - Verify data is visible
   - Verify tenant isolation works

### **Expected Results:**
- ✅ Tenant created successfully
- ✅ All data created with correct tenant_id
- ✅ Ready checks pass
- ✅ Tenant can login
- ✅ Tenant isolation works

---

## 🧪 Test 5: Test Data Queries

### **Objective:** Verify queries are filtered by tenant_id

### **Steps:**

1. **Login as Tenant User**
   - Login to tenant domain
   - Perform various data queries

2. **Check Query Results**
   - Verify all queries return only tenant's data
   - Check that counts match tenant's data
   - Verify relationships work correctly

3. **Check Database Logs**
   - Check PostgreSQL logs for queries
   - Verify RLS policies are being applied
   - Check for any errors or warnings

### **Expected Results:**
- ✅ All queries filtered by tenant_id
- ✅ RLS policies are applied
- ✅ No cross-tenant data leakage
- ✅ Query performance is acceptable

---

## 🧪 Test 6: Test Application Performance

### **Objective:** Verify application performance after migration

### **Steps:**

1. **Monitor Application Performance**
   - Check response times
   - Monitor database query performance
   - Check for slow queries
   - Monitor memory usage

2. **Load Test**
   - Test with multiple concurrent users
   - Test with multiple tenants
   - Monitor performance under load
   - Check for any bottlenecks

3. **Check Database Performance**
   - Monitor connection pool usage
   - Check query execution times
   - Monitor RLS policy performance
   - Check for any performance issues

### **Expected Results:**
- ✅ Response times are acceptable
- ✅ No performance degradation
- ✅ Database queries are optimized
- ✅ RLS policies don't impact performance significantly

---

## 📊 Verification Queries

### **Check Tenant Data Distribution:**
```php
// In Tinker or Artisan
$tenant = App\Models\Tenant::first();
echo "Tenant: {$tenant->name}\n";
echo "Campuses: " . App\Models\Campus::where('tenant_id', $tenant->id)->count() . "\n";
echo "Hostels: " . App\Models\Hostel::where('tenant_id', $tenant->id)->count() . "\n";
echo "Users: " . App\Models\User::where('tenant_id', $tenant->id)->count() . "\n";
```

### **Check RLS Policies:**
```sql
SELECT tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public' 
AND policyname = 'tenant_isolation_policy' 
ORDER BY tablename;
```

### **Check Tenant Isolation:**
```php
// Without scope (should see all)
$allCampuses = App\Models\Campus::withoutGlobalScope(App\Models\Traits\TenantScope::class)->count();

// With scope (should see tenant-specific)
$tenantCampuses = App\Models\Campus::where('tenant_id', $tenant->id)->count();
```

---

## 🐛 Troubleshooting

### **Issue: Tenant user sees data from other tenants**

**Check:**
1. Verify TenantScope is active on models
2. Check RLS policies are enabled
3. Verify `current_tenant_id()` function is working
4. Check middleware is setting session variable

**Fix:**
```bash
# Re-enable RLS policies
sudo docker exec map-hms-app php artisan tinker --execute="
DB::statement('ALTER TABLE campuses ENABLE ROW LEVEL SECURITY');
DB::statement('CREATE POLICY tenant_isolation_policy ON campuses FOR ALL USING (tenant_id = public.current_tenant_id()::text OR public.current_tenant_id() IS NULL) WITH CHECK (tenant_id = public.current_tenant_id()::text OR public.current_tenant_id() IS NULL)');
"
```

### **Issue: Super Admin cannot see all tenants' data**

**Check:**
1. Verify Super Admin has correct role
2. Check TenantScope bypass logic
3. Verify RLS policy allows NULL tenant_id

**Fix:**
```bash
# Check Super Admin role
sudo docker exec map-hms-app php artisan tinker --execute="
\$admin = App\Models\User::where('kind', 'admin')->first();
echo \$admin->hasRole('Super Admin') ? 'YES' : 'NO';
"
```

### **Issue: Onboarding fails or creates data without tenant_id**

**Check:**
1. Verify OnboardingWizardService sets tenant_id
2. Check TenantScoped trait is working
3. Verify provisioning jobs set tenant_id

**Fix:**
```bash
# Check tenant_id on recently created records
sudo docker exec map-hms-app php artisan tinker --execute="
\$campus = App\Models\Campus::latest()->first();
echo 'Campus tenant_id: ' . \$campus->tenant_id . PHP_EOL;
"
```

---

## 📝 Test Results Template

### **Test 1: Tenant Isolation (Tenant User)**
- [ ] Test completed
- [ ] Results: PASS / FAIL
- [ ] Notes:

### **Test 2: Tenant Isolation (Super Admin)**
- [ ] Test completed
- [ ] Results: PASS / FAIL
- [ ] Notes:

### **Test 3: Cross-Tenant Access Prevention**
- [ ] Test completed
- [ ] Results: PASS / FAIL
- [ ] Notes:

### **Test 4: Onboarding Flow**
- [ ] Test completed
- [ ] Results: PASS / FAIL
- [ ] Notes:

### **Test 5: Data Queries**
- [ ] Test completed
- [ ] Results: PASS / FAIL
- [ ] Notes:

### **Test 6: Application Performance**
- [ ] Test completed
- [ ] Results: PASS / FAIL
- [ ] Notes:

---

## ✅ Success Criteria

All tests must pass for the migration to be considered successful:

1. ✅ Tenant users can only see their own tenant's data
2. ✅ Super Admin can see all tenants' data
3. ✅ Cross-tenant access is prevented
4. ✅ New tenant onboarding works correctly
5. ✅ Data queries are filtered by tenant_id
6. ✅ Application performance is acceptable

---

## 📞 Support

For issues:
- Check logs: `sudo docker logs map-hms-app --tail 100`
- Review migration guide: `SINGLE_DATABASE_MIGRATION_GUIDE.md`
- Check PostgreSQL logs: RDS CloudWatch logs
- Run diagnostic queries

---

**Last Updated:** 2025-11-04  
**Status:** Ready for Testing

