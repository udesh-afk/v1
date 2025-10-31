# AWS 500 Error Fixes Summary

## Issues Resolved

### 1. 500 Errors on Admin Panel Pages
**Pages Affected:**
- `/admin/onboarding-wizard`
- `/admin/students`
- `/admin/campuses`
- `/admin/hostels`
- `/admin/tenants/{id}`

**Root Cause:** Missing relationships in the `Tenant` model
- The `CampusViewResource` and other resources were trying to access `$tenant->campuses()` and `$tenant->hostels()` relationships which didn't exist

**Fix Applied:**
Added the missing relationships to `/api/app/Models/Tenant.php`:
```php
public function campuses(): HasMany
{
    return $this->hasMany(Campus::class);
}

public function hostels(): HasMany
{
    return $this->hasMany(Hostel::class);
}
```

### 2. 500 Error on Rector Login Page
**Page Affected:** `https://app.mapservices.in/rector`

**Root Cause:** Tenant identification error
- The `app.mapservices.in` domain was not recognized as a central domain
- Stancl Tenancy was trying to identify a tenant for the admin domain, causing `TenantCouldNotBeIdentifiedOnDomainException`

**Fix Applied:**
Updated `/api/config/tenancy.php` to include AWS production domains in `central_domains`:
```php
'central_domains' => [
    '127.0.0.1',
    'localhost',
    '13.60.92.37', // AWS EC2 IP for direct access
    'admin.localhost', // Development Super Admin panel
    'admin.yourapp.com', // Old production Super Admin
    'app.mapservices.in', // Production central domain
    'api.mapservices.in', // Production API domain
    'admin.mapservices.in', // Production admin domain
],
```

## Changes Made

### Commits
1. **Commit: 2a0cf07**
   - Added `campuses()` and `hostels()` relationships to `Tenant` model
   - File: `/api/app/Models/Tenant.php`
   - Added import: `use Illuminate\Database\Eloquent\Relations\HasMany;`

2. **Commit: 74ecf59**
   - Added production domains to `central_domains` in tenancy configuration
   - File: `/api/config/tenancy.php`
   - Domains added: `app.mapservices.in`, `api.mapservices.in`, `admin.mapservices.in`

### Files Modified
1. `/api/app/Models/Tenant.php` - Added relationships
2. `/api/config/tenancy.php` - Updated central domains

## Deployment Steps

### AWS Deployment Process
1. Code changes committed to GitHub
2. Configuration updated in Docker container
3. Caches cleared:
   - Config cache
   - Application cache
   - Route cache
   - Optimized files cache
4. OPcache cleared
5. Container restarted

### Verification
- Configuration verified in running container
- Laravel logs checked for errors
- No `TenantCouldNotBeIdentifiedOnDomainException` errors after fix
- Admin panel pages now accessible

## Next Steps

### Testing Required
1. Test all admin panel pages load correctly
2. Verify sample data is visible on `/admin/campuses` and `/admin/hostels`
3. Test rector login at `https://app.mapservices.in/rector`
4. Verify all tenant-specific pages work correctly
5. Test with sample data on all pages

### Data Verification
- Check student count in campuses
- Verify hostel data is populated
- Confirm notices, tickets, incidents are visible
- Test gate entries and other operational data

### Monitoring
- Monitor Laravel logs for new errors
- Watch for any 403 or 500 errors on production
- Track page load times for performance

## Important Notes

### Multi-Tenancy Architecture
- Database-per-tenant architecture: Each tenant has separate database
- Central database: Stores users, permissions, tenants metadata
- Stancl Tenancy: Handles automatic tenant identification and switching

### Central Domains
- Must include ALL domains that don't belong to specific tenants
- Production: `app.mapservices.in`, `api.mapservices.in`, `admin.mapservices.in`
- Development: `localhost`, `127.0.0.1`, `admin.localhost`

### Tenant Domains
- Tenants access via subdomains: `stxaviers.mapservices.in`, `nitk.mapservices.in`, etc.
- Each tenant gets their own subdomain and database
- Automatic switching happens via `InitializeTenancyByDomain` middleware

## Files for Reference

### Key Configuration Files
- `/api/config/tenancy.php` - Stancl Tenancy configuration
- `/api/bootstrap/app.php` - Application bootstrap
- `/api/app/Models/Tenant.php` - Tenant model with relationships

### Related Models
- `/api/app/Models/Campus.php` - Campus model
- `/api/app/Models/Hostel.php` - Hostel model
- `/api/app/Models/Central/CampusView.php` - Central view model
- `/api/app/Models/Central/HostelView.php` - Central view model

### Filament Resources
- `/api/app/Filament/Resources/Admin/CampusViewResource.php`
- `/api/app/Filament/Resources/Admin/HostelViewResource.php`
- `/api/app/Filament/Resources/Admin/TenantResource.php`

## Rollback Information

If needed, changes can be reverted using:
```bash
git revert 2a0cf07  # Remove Tenant relationships
git revert 74ecf59  # Revert central_domains update
```

Then redeploy with cache clearing and container restart.
