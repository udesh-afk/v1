# Rector Panel Access Guide

## Important: Rector Panel is Tenant-Scoped

The Rector panel is **NOT** accessed from the central domain (`app.mapservices.in`).
Instead, it's accessed from **each tenant's subdomain**.

### Correct Access URLs

**Rector Login URLs by Tenant:**
- `https://stxaviers.mapservices.in/rector` - ST. Xavier's Institute
- `https://nitk.mapservices.in/rector` - NITK
- `https://christ.mapservices.in/rector` - CHRIST
- `https://annauni.mapservices.in/rector` - Anna University
- `https://dca.mapservices.in/rector` - DCA

### Why?

The rector panel is **tenant-scoped** because:
1. **Multi-tenancy Architecture**: Each tenant (university/institution) has their own database
2. **Data Isolation**: Rector can only see and manage data for their specific tenant
3. **Separate Authentication**: Each tenant has their own rector login credentials
4. **Role-Based Access**: Rector role is defined per tenant, not globally

### Architecture

```
Central Domain (Admin/Super Admin):
  └─ https://app.mapservices.in/admin
     └─ Manages all tenants
     └─ Super Admin only access

Tenant Domains (Campus Manager, Rector, Student):
  ├─ https://stxaviers.mapservices.in/rector
  │  └─ Rector for St. Xavier's
  ├─ https://stxaviers.mapservices.in/campus-manager
  │  └─ Campus Manager for St. Xavier's
  └─ https://stxaviers.mapservices.in/api/v1
     └─ Mobile app and student API
```

### Panel Hierarchy

1. **Super Admin Panel** (`/admin`)
   - Access: Central domain only
   - Manages all tenants, campuses, hostels
   - Controls system-wide features

2. **Rector Panel** (`/rector`)
   - Access: Tenant subdomain
   - Views campus-wide data
   - Approves out-passes, oversees policies

3. **Campus Manager Panel** (`/campus-manager`)
   - Access: Tenant subdomain
   - Manages specific hostels
   - Handles day-to-day operations

4. **Student App** (Mobile API at `/api/v1`)
   - Access: Tenant subdomain
   - Mobile app endpoints
   - Individual student data access

## Testing Rector Panel

### Step 1: Verify Tenant Exists
Tenants should exist with their own subdomains:
```bash
# Check tenants on AWS
ssh -i map-hms-key.pem ec2-user@13.60.92.37
sudo docker exec map-hms-app php artisan tinker
>>> \App\Models\Tenant::all()->pluck('code', 'subdomain')
```

### Step 2: Access Rector Login
Navigate to: `https://{tenant-subdomain}.mapservices.in/rector`

### Step 3: Authenticate
Use rector credentials for that specific tenant.

## Troubleshooting

### Error: "Tenant could not be identified"
**Cause**: Trying to access rector on central domain
**Solution**: Use tenant subdomain instead of app.mapservices.in

### Error: "Unauthorized" or "Page not found"
**Cause**: Subdomain doesn't exist in database
**Solution**: Verify tenant exists and has proper domain configured

### Error: "Invalid credentials"
**Cause**: Wrong rector credentials for this tenant
**Solution**: Verify rector was created for this tenant in onboarding

## Environment Configuration

### Central Domains (No Tenant Required)
These domains trigger the admin/super admin panel:
- `app.mapservices.in` - Main admin access
- `api.mapservices.in` - API admin endpoints
- `admin.mapservices.in` - Admin dashboard
- `127.0.0.1` - Local development
- `localhost` - Local development

### Tenant Domains (Requires Subdomain)
Format: `{subdomain}.mapservices.in`
Examples:
- `stxaviers.mapservices.in`
- `nitk.mapservices.in`
- `christ.mapservices.in`
- etc.

## FAQ

**Q: Why can't I access /rector from app.mapservices.in?**
A: The rector panel is tenant-scoped. You must use the specific tenant's subdomain.

**Q: How do I know which subdomains exist?**
A: Check the tenants table or test each known tenant's subdomain.

**Q: Can rector access other tenants' data?**
A: No. Rector only has access to their own tenant's data.

**Q: Is there a global rector panel?**
A: No. Super Admin manages all tenants. Rectors manage individual tenants.

## Related Configuration

**Stancl Tenancy Configuration**: `/api/config/tenancy.php`
- `central_domains`: Domains for super admin panel
- `domain_model`: How tenants are identified by domain

**Filament Providers**:
- `/api/app/Providers/Filament/RectorPanelProvider.php` - Rector panel config
- `/api/app/Providers/Filament/AdminPanelProvider.php` - Super admin panel config

