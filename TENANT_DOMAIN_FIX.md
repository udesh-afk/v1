# Tenant Domain Fix - Campus Manager Access

**Date:** October 15, 2025  
**Status:** ✅ FIXED

## Problem

Campus Manager panel was returning a 500 error when accessed at `http://localhost:8000/campus-manager` because:

1. The panel uses `InitializeTenancyByDomain` middleware which requires tenant subdomain routing
2. The `DemoTenantSeeder` was creating tenants but **not creating domains** for them
3. Without a domain, the middleware couldn't identify which tenant to load → 500 error

## Solution

### Changes Made

1. **TenantFactory.php** - Added `configure()` method with `afterCreating` hook
   - Automatically creates domain for any tenant created via factory
   - Format: `{tenant-code}.localhost` (local) or `{tenant-code}.yourapp.com` (production)

2. **Tenant.php** - Added `HasFactory` trait
   - Enables `Tenant::factory()->create()` usage

3. **DemoTenantSeeder.php** - Added domain creation safety check
   - Ensures domain exists after tenant creation
   - Domain: `demo-college.localhost`

4. **DatabaseSeeder.php** - Added domain for MAP-ROOT tenant
   - Domain: `map-root.localhost`

5. **ComprehensiveDummyDataSeeder.php** - Added domain creation
   - Creates domains for all test tenants

6. **StaffAssignmentTestSeeder.php** - Added domain creation
   - Creates domains: `mit.localhost`, `iit.localhost`, `ashoka.localhost`, `bits.localhost`

7. **Documentation Updates**
   - Updated `DemoCredentials_v1.2.md` with correct URLs
   - Updated `DemoGuide_v1.3.md` with subdomain URLs

## How to Access Campus Manager

### ✅ DEMO-COLLEGE Tenant
```
URL: http://demo-college.localhost:8000/campus-manager
Email: campus@demo.map.ac.in
Password: demo123
```

### ✅ MAP-ROOT Tenant (Alternative)
```
URL: http://map-root.localhost:8000/campus-manager
Email: campus.manager@map.dev
Password: (check database)
```

### Architecture

```
Multi-Tenant Access Pattern:
├── Central Domain (localhost:8000)
│   └── /admin → Super Admin Panel (no tenant context)
│
└── Tenant Subdomains
    ├── demo-college.localhost:8000
    │   └── /campus-manager → DEMO-COLLEGE tenant data
    ├── map-root.localhost:8000
    │   └── /campus-manager → MAP-ROOT tenant data
    └── {any-tenant}.localhost:8000
        └── /campus-manager → That tenant's data
```

## Verification

```bash
# 1. Check tenant exists
php artisan tinker --execute="\App\Models\Tenant::where('code', 'DEMO-COLLEGE')->first()"

# 2. Check domain exists
php artisan tinker --execute="\App\Models\Tenant::where('code', 'DEMO-COLLEGE')->first()->domains"

# Expected output:
# Domains: demo-college.localhost

# 3. Check user exists
php artisan tinker --execute="\App\Models\User::where('email', 'campus@demo.map.ac.in')->first()"
```

## Testing

1. **Start server** (if not running):
   ```bash
   cd api
   php artisan serve --host=0.0.0.0 --port=8000
   ```

2. **Access Campus Manager**:
   - Open browser: http://demo-college.localhost:8000/campus-manager
   - Login: `campus@demo.map.ac.in` / `demo123`
   - You should see the Campus Manager dashboard with DEMO-COLLEGE data

3. **Verify Tenant Isolation**:
   - Campus Manager can only see DEMO-COLLEGE data
   - Cannot access MAP-ROOT or other tenant data
   - This confirms proper tenant scoping via subdomain

## Known Issues

### Student Factory PostgreSQL Error
The demo seeder encounters an error when creating students due to encrypted JSON data format issue with PostgreSQL:

```
SQLSTATE[22P02]: Invalid text representation: 7 ERROR: invalid input syntax for type json
```

**Impact:** Students and subsequent demo data (outpasses, attendance, etc.) are not created.

**Workaround:** 
- The Campus Manager panel and domain access works correctly
- Staff users (including Campus Manager) are created successfully
- The tenant domain fix is complete and working

**Fix Required:** Update Student factory to use proper JSON format for PostgreSQL (separate issue)

## Files Modified

```
api/
├── app/
│   └── Models/
│       └── Tenant.php (added HasFactory trait)
├── database/
│   ├── factories/
│   │   └── TenantFactory.php (added afterCreating hook)
│   └── seeders/
│       ├── DemoTenantSeeder.php (added domain creation)
│       ├── DatabaseSeeder.php (added domain for MAP-ROOT)
│       ├── ComprehensiveDummyDataSeeder.php (added domain creation)
│       └── StaffAssignmentTestSeeder.php (added domain creation)
└── docs/
    └── demo/
        ├── DemoCredentials_v1.2.md (updated URLs)
        └── DemoGuide_v1.3.md (updated URLs)
```

## Future Considerations

1. **Onboarding Wizard**: Already creates domains correctly (see `OnboardingWizardService.php:219-225`)
2. **Production Domains**: Change from `.localhost` to actual domain in production
3. **DNS/Hosts**: For local testing, browsers handle `.localhost` automatically (no hosts file needed)
4. **SSL**: In production, use wildcard SSL cert for `*.yourapp.com`

## Summary

✅ **Tenant Domain Fix: COMPLETE**
- All tenant seeders now create domains automatically
- Campus Manager accessible via tenant subdomains
- Proper tenant isolation working
- Documentation updated

❌ **Student Factory Bug: SEPARATE ISSUE**
- Does not affect domain functionality
- Needs separate fix for PostgreSQL JSON format

---

**Ready for Campus Manager Testing! 🚀**

Access: http://demo-college.localhost:8000/campus-manager
Login: campus@demo.map.ac.in / demo123


