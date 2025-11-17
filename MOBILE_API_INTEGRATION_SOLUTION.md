# Mobile API Integration Solution

## Problem Summary
The mobile app was encountering 404 errors when trying to connect to production APIs because:
1. Tenant-specific routes (like `/dashboard`, `/gate-passes`, `/attendance`) were only accessible via tenant subdomains (e.g., `jnu.mapservices.in/api/v1/...`)
2. The mobile app was configured to use the central domain (`admin.mapservices.in/api/v1`) for all API calls
3. There was a merge conflict in `TenantController.php` that needed resolution

## Solution Overview
We've implemented a mobile-compatible routing system that allows tenant-specific endpoints to be accessed via the central domain using the `X-Tenant-Code` header. This approach:
- Maintains backward compatibility with tenant subdomain routing
- Allows mobile apps to use a single API base URL
- Properly initializes tenancy context for each request
- Handles Row Level Security (RLS) correctly

## Changes Made

### 1. Fixed TenantController.php Merge Conflict
**File**: `api/app/Http/Controllers/Api/V1/TenantController.php`

**Change**: Resolved merge conflict and ensured production uses `admin.mapservices.in` as the API URL for all tenants.

```php
// For production, always use admin.mapservices.in (central domain)
// Mobile app uses X-Tenant-Code header to route to correct tenant
$isProduction = app()->environment('production');
$protocol = $isProduction ? 'https' : 'http';

if ($isProduction) {
    $apiUrl = "{$protocol}://admin.mapservices.in/api/v1";
} else {
    $apiUrl = "{$protocol}://localhost:8000/api/v1";
}
```

### 2. Added Mobile-Compatible Routes
**File**: `api/routes/api.php`

**Change**: Added tenant-specific routes accessible via central domain with `X-Tenant-Code` header.

**Routes Added**:
- `/api/v1/dashboard` - Dashboard data
- `/api/v1/auth/me` - User profile
- `/api/v1/auth/logout` - Logout
- `/api/v1/profile` - Profile alias
- `/api/v1/gate-passes` - Gate pass management (GET, POST, GET/{id})
- `/api/v1/attendance` - Attendance data (GET, GET/stats)
- `/api/v1/notices` - Notices (GET, GET/{id})
- `/api/v1/leaves` - Leave requests (GET, POST, GET/{id})
- `/api/v1/sick-leaves` - Sick leave requests (GET, POST, GET/{id})
- `/api/v1/guest-entries` - Guest entry requests (GET, POST, GET/{id})
- `/api/v1/room-changes` - Room change requests (GET, POST, GET/{id})
- `/api/v1/tickets` - Support tickets/complaints (GET, POST, GET/{id})

**How It Works**:
1. Mobile app sends request to `https://admin.mapservices.in/api/v1/{endpoint}` with `X-Tenant-Code` header
2. Backend validates tenant code and initializes tenancy context
3. Backend proxies request to appropriate tenant-specific controller
4. Response is returned with proper tenant context

## Mobile App Configuration

### Current Configuration
The mobile app is already correctly configured:

**File**: `mobile/src/config/app.config.ts`
- `IS_PRODUCTION = true`
- `API_BASE_DOMAIN = 'admin.mapservices.in'`
- `CENTRAL_API_URL = 'https://admin.mapservices.in/api/v1'`

**File**: `mobile/src/services/api.service.ts`
- Automatically adds `X-Tenant-Code` header to all requests
- Uses `tenantService.getSelectedTenant()` to get tenant code

**File**: `mobile/src/services/tenant.service.ts`
- Fetches tenant list from `/api/v1/tenants`
- Ensures all tenants use `admin.mapservices.in` as API URL

## API Request Flow

### Authentication Flow
1. **Send OTP**: `POST /api/v1/mobile/auth/send-otp`
   - Requires: `X-Tenant-Code` header
   - Body: `{ "phone": "9999999999" }`

2. **Verify OTP**: `POST /api/v1/mobile/auth/verify-otp`
   - Requires: `X-Tenant-Code` header
   - Body: `{ "phone": "9999999999", "otp": "123456" }`
   - Returns: `{ "success": true, "data": { "token": "...", "user": {...} } }`

### Authenticated Requests
After authentication, all requests include:
- `Authorization: Bearer {token}` header
- `X-Tenant-Code: {tenant_code}` header

Example:
```javascript
GET https://admin.mapservices.in/api/v1/dashboard
Headers:
  Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
  X-Tenant-Code: KTC
```

## Testing Checklist

### ✅ Completed
- [x] Fixed merge conflict in TenantController.php
- [x] Added mobile-compatible routes for all student endpoints
- [x] Verified mobile app endpoint configuration
- [x] Ensured X-Tenant-Code header is sent with all requests

### 🔄 To Test
- [ ] Test authentication flow (send OTP, verify OTP)
- [ ] Test dashboard endpoint
- [ ] Test gate passes (list, create, view)
- [ ] Test attendance endpoint
- [ ] Test notices endpoint
- [ ] Test leave requests
- [ ] Test tickets/complaints
- [ ] Verify error handling (missing tenant code, invalid tenant, etc.)

## Error Handling

The solution includes proper error handling for:

1. **Missing Tenant Code** (400):
   ```json
   {
     "errors": {
       "status": 400,
       "code": "MISSING_TENANT_CODE",
       "title": "Tenant Code Required",
       "detail": "X-Tenant-Code header is required for mobile API requests."
     }
   }
   ```

2. **Invalid Tenant** (404):
   ```json
   {
     "errors": {
       "status": 404,
       "code": "TENANT_NOT_FOUND",
       "title": "Invalid Tenant",
       "detail": "The specified tenant code does not exist."
     }
   }
   ```

3. **Tenant Suspended** (403):
   ```json
   {
     "errors": {
       "status": 403,
       "code": "TENANT_SUSPENDED",
       "title": "Access Suspended",
       "detail": "Your institution's access has been suspended. Please contact support.",
       "tenant_status": "suspended"
     }
   }
   ```

## Next Steps

1. **Deploy Backend Changes**: Deploy the updated `api/routes/api.php` and `TenantController.php` to production
2. **Test Authentication**: Verify OTP flow works correctly
3. **Test Endpoints**: Test all student endpoints to ensure they return correct data
4. **Monitor Logs**: Check backend logs for any errors or issues
5. **Update Documentation**: Update API documentation to reflect mobile routing approach

## Notes

- All routes maintain backward compatibility with tenant subdomain routing
- The mobile routing approach uses the same controllers as tenant subdomain routes
- Row Level Security (RLS) is properly initialized for each request
- Tenancy context is cleaned up after each request to prevent memory leaks

## Support

If you encounter any issues:
1. Check that `X-Tenant-Code` header is being sent with requests
2. Verify tenant code exists in database
3. Check backend logs for detailed error messages
4. Ensure authentication token is valid and not expired

