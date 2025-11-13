# Campus Manager Known Issues

**Last Updated**: 2025-11-10  
**Status**: Active Tracking

This document tracks known issues discovered during Campus Manager validation. Issues are prioritized by severity and impact on operations.

---

## Priority Definitions

- **P0 (Critical)**: Blocks core workflow, prevents daily operations
- **P1 (High)**: Degrades UX, workaround available
- **P2 (Medium)**: Minor inconvenience, cosmetic issue
- **P3 (Low)**: Nice-to-have, future enhancement

---

## Active Issues

### P0 - Critical Blockers

#### No Campus Manager User in Production
**Status**: 🚨 **BLOCKING ALL TESTS**  
**Discovered**: 2025-11-10 (Automated Smoke Test)  
**Affected**: All Campus Manager functionality  

**Symptoms**: 
- Login with `cm@test.com` / `test123` fails
- Cannot access Campus Manager panel
- Automated tests cannot proceed

**Root Cause**: 
- Production database does not have Campus Manager test user seeded
- Onboarding wizard has not been used to create a tenant with Campus Manager
- `ProductionIndiaSeeder` has not been run

**Impact**: 
- **Cannot validate Campus Manager functionality**
- **Cannot run automated tests**
- **Cannot demonstrate Campus Manager features to stakeholders**

**Resolution Options**:

**Option 1: Use Onboarding Wizard** (Recommended - validates wizard too)
1. Login as Super Admin: `admin@mapservices.in` / `Admin@1234`
2. Navigate to `/admin/onboarding-wizard`
3. Complete all 5 steps:
   - Step 1: Tenant Information (name, code, campus)
   - Step 2: Hostel Configuration (at least 1 hostel)
   - Step 3: Assign Staff (Campus Manager + other roles)
   - Step 4: College Representatives (Rector, College Mgmt contacts)
   - Step 5: Activate (pre-flight checks must pass)
4. Note Campus Manager credentials for testing

**Option 2: Run Production Seeder** (Fastest - comprehensive data)
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
cd /var/www/map-hms
sudo docker exec map-hms-app php artisan db:seed --class=ProductionIndiaSeeder
```
This creates:
- 4 tenants (IITD, NITK, JNU, DU)
- Campus Managers for each tenant
- Complete operational data (students, rooms, outpasses, etc.)

**Option 3: Manual Creation via Tinker** (Not recommended - bypasses validation)
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
cd /var/www/map-hms
sudo docker exec map-hms-app php artisan tinker

# In Tinker:
$tenant = \App\Models\Tenant::where('code', 'STXAV')->first();
if (!$tenant) {
    $tenant = \App\Models\Tenant::create([
        'id' => \Illuminate\Support\Str::uuid(),
        'code' => 'TESTCOL',
        'name' => 'Test College',
        'status' => 'active',
    ]);
}
$cm = \App\Models\User::create([
    'tenant_id' => $tenant->id,
    'name' => 'Campus Manager Test',
    'email' => 'cm@test.com',
    'phone' => '+919900000099',
    'kind' => 'campusmanager',
    'password' => \Illuminate\Support\Facades\Hash::make('test123'),
]);
$cm->assignRole('Campus Manager');
```

**Assigned**: Immediate action required  
**ETA**: 30 minutes (Option 1) or 5 minutes (Option 2)  
**Priority**: Must be resolved before any Campus Manager validation can proceed

---

### P1 - High Priority

*None discovered yet - will be populated during smoke test*

---

### P2 - Medium Priority

#### Schema Mismatches (From PHPUnit Tests)
**Status**: Under Investigation  
**Affected**: AttendanceSession resource  
**Symptoms**: 
- Error: `column "scheduled_at" does not exist`
- Error: `column "name" does not exist`

**Root Cause**: 
- `AttendanceSessionResource` queries columns that don't exist in `attendance_sessions` table
- Possible mismatch between model attributes and database schema

**Workaround**: None yet  
**Fix Plan**: 
1. Audit `attendance_sessions` table schema
2. Update `AttendanceSession` model to match actual columns
3. Update `AttendanceSessionResource` to use correct fields

**Assigned**: Pending  
**ETA**: TBD

---

#### OutPass Hostel ID Validation
**Status**: Under Investigation  
**Affected**: OutPass creation  
**Symptoms**: 
- Error: `null value in column "hostel_id" violates not-null constraint`

**Root Cause**: 
- `OutPassFactory` or form validation not enforcing `hostel_id` requirement

**Workaround**: Manually select hostel when creating outpass  
**Fix Plan**: 
1. Update `OutPassFactory` to always include `hostel_id`
2. Add form validation to require hostel selection
3. Add database-level default if applicable

**Assigned**: Pending  
**ETA**: TBD

---

### P3 - Low Priority

#### PHPUnit Test Suite Compatibility
**Status**: Deferred  
**Affected**: `CampusManagerResourcesTest.php`  
**Symptoms**: 
- Tests use Filament v2 APIs (`getTableQuery()`, `getFlatSchema()`)
- Current installation is Filament v3

**Root Cause**: 
- Test suite not updated for Filament v3 breaking changes

**Workaround**: Use Playwright for UI validation instead  
**Fix Plan**: 
1. Research Filament v3 testing APIs
2. Rewrite test helpers to use new patterns
3. Update all resource tests

**Assigned**: Future sprint  
**ETA**: Post-launch

---

## Resolved Issues

*None yet*

---

## Test Results

### Smoke Test Run: [Pending]
**Date**: 2025-11-10  
**Environment**: Production (https://admin.mapservices.in)  
**Tester**: Automated (Playwright)

**Results**: Pending execution

---

## Notes

- This document will be updated in real-time during smoke test execution
- All P0 issues must be resolved before production launch
- P1 issues should be resolved within 48 hours
- P2/P3 issues can be tracked in backlog

