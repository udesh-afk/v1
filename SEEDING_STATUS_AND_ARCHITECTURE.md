# Data Seeding Status & Multi-Tenant Architecture

## 🔴 CRITICAL DISCOVERY: Multi-Tenant Database Architecture

### Architecture Understanding

The MAP HMS uses **database-per-tenant** architecture (Stancl/Tenancy):

#### Central Database (PostgreSQL on AWS)
Stores:
- `tenants` - Institution records
- `users` - ALL users (with `tenant_id` for scoping)
- `roles` & `permissions` (Spatie, central)
- `domains` - Tenant subdomains

#### Tenant Databases (One per institution, PostgreSQL on AWS)
Each tenant has their OWN isolated database storing:
- `campuses` - NO `tenant_id` column (automatic isolation)
- `hostels` - NO `tenant_id` column (automatic isolation)
- `rooms` - NO `tenant_id` column (automatic isolation)
- `students` - NO `tenant_id` column (automatic isolation)
- ALL operational data (tickets, notices, gate entries, etc.)

### Impact on Seeders

**WRONG APPROACH** (Initial attempt):
```php
Campus::create(['tenant_id' => $tenant->id, ...]); // ❌ FAILS - column doesn't exist
```

**CORRECT APPROACH**:
```php
$tenant->run(function() {
    Campus::create([...]); // ✅ WORKS - runs in tenant database context
});
```

---

## ✅ Completed Work

### 1. Admin Panel Testing
- Tested all 10 pages
- **8/10 working correctly**
- **2/10 with 500 errors**:
  - Students page (likely empty table)
  - Onboarding Wizard (likely missing data)

### 2. Fixed Database Connection Issues
- Fixed View models (StudentView, CampusView, HostelView, StaffView)
- Changed from hardcoded `'sqlite'` to `null` (uses default connection)
- Deployed to AWS

### 3. Created Phase 1 Seeders
✅ `DemoTenantsSeeder.php` - Creates 5 sample institutions
✅ `DemoCampusesSeeder.php` - Creates campuses per tenant (FIXED for multi-tenancy)
✅ `DemoHostelsSeeder.php` - Creates hostels (NEEDS FIX for multi-tenancy)
✅ `DemoRoomsSeeder.php` - Creates rooms (NEEDS FIX for multi-tenancy)
✅ `ComprehensiveDemoSeeder.php` - Master orchestrator

### 4. Initial Deployment & Testing
- Deployed Phase 1 seeders to AWS
- Ran seeder - discovered multi-tenancy issue
- Fixed `DemoCampusesSeeder` to use `$tenant->run()` pattern

---

## 🔄 In Progress

### Immediate Tasks
1. ⏳ Fix `DemoHostelsSeeder` for multi-tenancy
2. ⏳ Fix `DemoRoomsSeeder` for multi-tenancy
3. ⏳ Redeploy fixed seeders to AWS
4. ⏳ Run Phase 1 seeder successfully
5. ⏳ Verify 500 errors are resolved

### Phase 2 Tasks (Next)
- Create `DemoStaffUsersSeeder` (users in CENTRAL db, roles need tenant context)
- Create `DemoStudentsSeeder` (users in CENTRAL db, student records in TENANT db)
- Handle multi-database complexity properly

---

## 🎯 Seeder Patterns to Follow

### Pattern 1: Central Database Models
```php
// For models in central database (User, Tenant, etc.)
User::create([
    'tenant_id' => $tenant->id, // Include tenant_id
    'name' => 'John Doe',
    ...
]);
```

### Pattern 2: Tenant Database Models
```php
// For models in tenant database (Campus, Hostel, Room, Student record, etc.)
$tenant->run(function() use ($data) {
    Campus::create([
        // NO tenant_id - automatic isolation
        'code' => 'MC',
        'name' => 'Main Campus',
        ...
    ]);
});
```

### Pattern 3: Mixed (User + Student)
```php
// Step 1: Create user in CENTRAL database
$user = User::create([
    'tenant_id' => $tenant->id,
    'kind' => 'student',
    'name' => 'Jane Doe',
    ...
]);

// Step 2: Create student record in TENANT database
$tenant->run(function() use ($user) {
    Student::create([
        'user_id' => $user->id, // Reference to central user
        'registration_number' => 'STX2024001',
        'hostel_id' => $hostelId, // Tenant database hostel
        ...
    ]);
});
```

---

## 📋 Required Fixes

### DemoHostelsSeeder.php
**Current Issue**: Tries to create hostels with `tenant_id` in central database

**Required Fix**:
```php
public function run(): void
{
    $tenants = Tenant::all();
    
    foreach ($tenants as $tenant) {
        // Get campuses for THIS tenant (in tenant database)
        $tenant->run(function() use ($tenant) {
            $campuses = Campus::all();
            
            foreach ($campuses as $campus) {
                $hostelConfigs = $this->getHostelConfigsForCampus($campus, $tenant);
                
                foreach ($hostelConfigs as $config) {
                    Hostel::create([
                        'campus_id' => $campus->id,
                        'code' => $config['code'],
                        // ... NO tenant_id
                    ]);
                }
            }
        });
    }
}
```

### DemoRoomsSeeder.php
**Current Issue**: Tries to query hostels globally without tenant context

**Required Fix**:
```php
public function run(): void
{
    $tenants = Tenant::all();
    
    foreach ($tenants as $tenant) {
        $tenant->run(function() use ($tenant) {
            $hostels = Hostel::all(); // Now queries tenant database
            
            foreach ($hostels as $hostel) {
                // Create rooms in tenant database
                Room::create([
                    'hostel_id' => $hostel->id,
                    'room_number' => '101',
                    // ... NO tenant_id
                ]);
            }
        });
    }
}
```

---

## 🚀 Next Steps (Priority Order)

1. **Fix remaining Phase 1 seeders** (15 min)
   - Update DemoHostelsSeeder
   - Update DemoRoomsSeeder
   
2. **Deploy & Test Phase 1** (10 min)
   - Deploy fixed seeders
   - Run on AWS
   - Verify data created

3. **Test 500 Error Resolution** (5 min)
   - Rerun Playwright tests
   - Check if Students page now works (should have data)
   - Check if Onboarding Wizard works

4. **Create Phase 2 Seeders** (30-45 min)
   - DemoStaffUsersSeeder (handle roles correctly)
   - DemoStudentsSeeder (users + student records)

5. **Create Phase 3 Seeders** (45-60 min)
   - Operational data (all in tenant databases)
   - Notices, Tickets, Gate Entries, etc.

---

## 📊 Expected Final State

### Central Database
- 5 tenants
- 5 tenant domains
- ~80-90 users (15-18 per tenant: staff + students)
- Roles & permissions properly assigned

### Per Tenant Database (5 databases)
- 1-2 campuses
- 2-4 hostels
- 150-200 rooms
- 50 student records (linked to central users)
- 100+ operational records

### Total Records
- **Central DB**: ~100 records
- **Tenant DBs**: ~1500 records per tenant × 5 = ~7500 records
- **Grand Total**: ~7600 records

---

## ⚠️ Important Notes

1. **Always check model comments** - They indicate which database the model belongs to
2. **Use `$tenant->run()` for tenant database operations**
3. **Don't assume `tenant_id` exists** - Most models in tenant DB don't have it
4. **Test locally impossible** - Local uses SQLite (single DB), AWS uses PostgreSQL (multi-DB)
5. **Seeder testing must be done on AWS directly**

---

**Status**: Phase 1 partially complete, fixing multi-tenancy issues
**Next Action**: Fix DemoHostelsSeeder and DemoRoomsSeeder
**ETA to Phase 1 Complete**: 30 minutes
**ETA to Full Seeding Complete**: 2-3 hours

---

**Last Updated**: 2025-10-28 07:30 UTC
**Ready to Continue**: YES

