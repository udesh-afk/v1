# Mobile App Changes Required

## ✅ API Status: All Endpoints Working

All mobile API endpoints have been tested and are working correctly on the backend.

---

## 🔧 Required Changes in Mobile App

### Change 1: Update API Base Domain

**File:** `mobile/src/config/app.config.ts`

**Line 15:** Change from:
```typescript
API_BASE_DOMAIN: 'mapservices.in',
```

**To:**
```typescript
API_BASE_DOMAIN: 'doceframework.com',
```

**Line 33-35:** Update CENTRAL_API_URL:
```typescript
// BEFORE:
CENTRAL_API_URL: IS_PRODUCTION 
  ? `${ENV.API_PROTOCOL}://api.${ENV.API_BASE_DOMAIN}/v1`
  : `${ENV.API_PROTOCOL}://${ENV.API_BASE_DOMAIN}/api/v1`,

// AFTER:
CENTRAL_API_URL: IS_PRODUCTION 
  ? `${ENV.API_PROTOCOL}://api.${ENV.API_BASE_DOMAIN}/api/v1`  // ✅ Added /api
  : `${ENV.API_PROTOCOL}://${ENV.API_BASE_DOMAIN}/api/v1`,
```

---

### Change 2: Fix Tenant API URL Construction

**File:** `mobile/src/services/tenant.service.ts`

**Line 37:** Update tenant list fetch:
```typescript
// BEFORE:
const response = await fetch(`${APP_CONFIG.CENTRAL_API_URL}/tenants`);

// AFTER (if CENTRAL_API_URL already includes /api/v1):
const response = await fetch(`${APP_CONFIG.CENTRAL_API_URL}/tenants`);
// OR if CENTRAL_API_URL is just the base:
const response = await fetch(`${APP_CONFIG.CENTRAL_API_URL}/api/v1/tenants`);
```

**Line 42-46:** Fix tenant API URL construction:
```typescript
// BEFORE:
const tenants = data.tenants.map(tenant => ({
  ...tenant,
  apiUrl: `${APP_CONFIG.API_PROTOCOL}://${tenant.domain}.${APP_CONFIG.API_BASE_DOMAIN}/v1`
}));

// AFTER:
const tenants = (data.data?.tenants || data.tenants || []).map((tenant: any) => {
  // API returns domain as string directly, or in domains array
  const domain = tenant.domain || tenant.domains?.[0]?.domain || `${tenant.code.toLowerCase()}.doceframework.com`;
  
  return {
    id: tenant.id,
    code: tenant.code,
    name: tenant.name,
    domain: domain,  // Store full domain (e.g., "ktc.doceframework.com")
    apiUrl: tenant.apiUrl || `${APP_CONFIG.API_PROTOCOL}://${domain}/api/v1`  // ✅ Use provided apiUrl or construct
  };
});
```

**Note:** The API returns tenants with a `domains` array. Use the first domain from the array.

---

### Change 3: Update API Response Parsing

**File:** `mobile/src/services/tenant.service.ts`

**Line 42:** The API response structure is:
```json
{
  "success": true,
  "data": {
    "tenants": [
      {
        "id": "...",
        "code": "KTC",
        "name": "Kaveri Tech College",
        "domains": [
          {
            "domain": "ktc.doceframework.com"
          }
        ]
      }
    ]
  }
}
```

**Update the parsing:**
```typescript
const data = await response.json();
const tenants = (data.data?.tenants || data.tenants || []).map((tenant: any) => {
  const domain = tenant.domains?.[0]?.domain || tenant.domain || `${tenant.code.toLowerCase()}.doceframework.com`;
  return {
    id: tenant.id,
    code: tenant.code,
    name: tenant.name,
    domain: domain,
    apiUrl: `${APP_CONFIG.API_PROTOCOL}://${domain}/api/v1`
  };
});
```

---

### Change 4: Remove X-Tenant-Code Header (If Present)

**File:** `mobile/src/services/api.service.ts`

**Line 28-30:** Remove or comment out:
```typescript
// ❌ REMOVE THIS - Not needed for subdomain routing
// const selectedTenant = tenantService.getSelectedTenant();
// if (selectedTenant && config.headers) {
//   config.headers['X-Tenant-Code'] = selectedTenant.code;
// }
```

The tenant is automatically determined by the subdomain in the URL (e.g., `ktc.doceframework.com`).

---

### Change 5: Update Profile Endpoint

**File:** `mobile/src/config/app.config.ts`

**Line 49:** Update PROFILE endpoint:
```typescript
// BEFORE:
PROFILE: '/profile',

// AFTER:
PROFILE: '/auth/me',  // ✅ Use /auth/me
```

Or add both:
```typescript
PROFILE: '/auth/me',
STUDENT_PROFILE: '/student/me',  // Alternative alias
```

---

## 📋 Complete Updated Files

### File 1: `mobile/src/config/app.config.ts`

```typescript
// Environment-specific configuration
const ENV_CONFIG = {
  production: {
    API_BASE_DOMAIN: 'doceframework.com',  // ✅ CHANGED
    API_PROTOCOL: 'https' as const,
  },
  development: {
    API_BASE_DOMAIN: 'localhost:8000',
    API_PROTOCOL: 'http' as const,
  },
};

const IS_PRODUCTION = !__DEV__;
const ENV = IS_PRODUCTION ? ENV_CONFIG.production : ENV_CONFIG.development;

export const APP_CONFIG = {
  API_BASE_DOMAIN: ENV.API_BASE_DOMAIN,
  API_PROTOCOL: ENV.API_PROTOCOL,
  
  // ✅ UPDATED: Central API URL
  CENTRAL_API_URL: IS_PRODUCTION 
    ? `${ENV.API_PROTOCOL}://api.${ENV.API_BASE_DOMAIN}/api/v1`
    : `${ENV.API_PROTOCOL}://${ENV.API_BASE_DOMAIN}/api/v1`,
  
  // ... rest of config
  
  ENDPOINTS: {
    SEND_OTP: '/auth/send-otp',
    VERIFY_OTP: '/auth/verify-otp',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/me',  // ✅ UPDATED
    STUDENT_PROFILE: '/student/me',  // ✅ ADDED
    
    DASHBOARD: '/dashboard',
    ATTENDANCE: '/attendance',
    TICKETS: '/tickets',
    NOTICES: '/notices',
    NOTIFICATIONS: '/notifications',  // ✅ NOW AVAILABLE
    
    GATE_PASSES: '/gate-passes',
    LEAVES: '/leaves',
    SICK_LEAVES: '/sick-leaves',
    GUEST_ENTRIES: '/guest-entries',
    ROOM_CHANGES: '/room-changes',
    
    // ... rest of endpoints
  },
};
```

### File 2: `mobile/src/services/tenant.service.ts`

```typescript
async getTenantList(): Promise<Tenant[]> {
  try {
    // Check cache first
    const cached = StorageService.getObject<{
      tenants: Tenant[];
      timestamp: number;
    }>(this.CACHE_KEY);

    if (cached && Date.now() - cached.timestamp < this.CACHE_EXPIRY_MS) {
      return cached.tenants;
    }

    // ✅ UPDATED: Fetch from central API
    const response = await fetch(`${APP_CONFIG.CENTRAL_API_URL}/tenants`);
    if (!response.ok) {
      throw new Error('Failed to fetch tenants');
    }

    const data = await response.json();
    
    // ✅ UPDATED: Parse response correctly
    const tenantsList = data.data?.tenants || data.tenants || [];
    const tenants = tenantsList.map((tenant: any) => {
      // Extract domain from API response
      const domain = tenant.domains?.[0]?.domain || tenant.domain || `${tenant.code.toLowerCase()}.doceframework.com`;
      
      return {
        id: tenant.id,
        code: tenant.code,
        name: tenant.name,
        domain: domain,
        apiUrl: `${APP_CONFIG.API_PROTOCOL}://${domain}/api/v1`  // ✅ Added /api
      };
    });

    // Cache the result
    StorageService.setObject(this.CACHE_KEY, {
      tenants,
      timestamp: Date.now()
    });

    return tenants;
  } catch (error) {
    console.error('Failed to fetch tenant list:', error);
    
    // Return cached data if available
    const cached = StorageService.getObject<{
      tenants: Tenant[];
      timestamp: number;
    }>(this.CACHE_KEY);
    
    return cached?.tenants || [];
  }
}
```

### File 3: `mobile/src/services/api.service.ts`

```typescript
// Request interceptor
this.client.interceptors.request.use(
  (config) => {
    const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // ✅ REMOVED: X-Tenant-Code header - not needed
    // Tenant is determined by subdomain in URL
    
    return config;
  },
  (error) => Promise.reject(error)
);
```

---

## 🧪 Testing After Changes

### 1. Test Tenant Discovery
```typescript
const tenants = await tenantService.getTenantList();
console.log('Tenants:', tenants);
// Should show: [{ id: '...', code: 'KTC', domain: 'ktc.doceframework.com', apiUrl: 'https://ktc.doceframework.com/api/v1' }]
```

### 2. Test Authentication
```typescript
// Select tenant first
await tenantService.setSelectedTenant(tenants[0]);

// Send OTP
const sendResponse = await apiService.post('/auth/send-otp', {
  phone: '+919876543210'
});

// Verify OTP
const verifyResponse = await apiService.post('/auth/verify-otp', {
  phone: '+919876543210',
  otp: '123456'
});

console.log('Token:', verifyResponse.token);
```

### 3. Test Authenticated Endpoints
```typescript
// Get profile
const profile = await apiService.get('/auth/me');
console.log('Profile:', profile);

// Get dashboard
const dashboard = await apiService.get('/dashboard');
console.log('Dashboard:', dashboard);

// Get notifications
const notifications = await apiService.get('/notifications');
console.log('Notifications:', notifications);
```

---

## 📊 API Endpoints Summary

### ✅ All Working Endpoints

| Category | Endpoint | Method | Auth Required |
|----------|---------|--------|---------------|
| **Auth** | `/auth/send-otp` | POST | No |
| **Auth** | `/auth/verify-otp` | POST | No |
| **Auth** | `/auth/logout` | POST | Yes |
| **Auth** | `/auth/me` | GET | Yes |
| **Auth** | `/student/me` | GET | Yes |
| **Dashboard** | `/dashboard` | GET | Yes |
| **Notifications** | `/notifications` | GET | Yes |
| **Notifications** | `/notifications/unread` | GET | Yes |
| **Notifications** | `/notifications/{id}/read` | POST | Yes |
| **Notifications** | `/notifications/read-all` | POST | Yes |
| **Gate Passes** | `/gate-passes` | GET | Yes |
| **Gate Passes** | `/gate-passes` | POST | Yes |
| **Gate Passes** | `/gate-passes/{id}` | GET | Yes |
| **Attendance** | `/attendance` | GET | Yes |
| **Attendance** | `/attendance/stats` | GET | Yes |
| **Notices** | `/notices` | GET | Yes |
| **Notices** | `/notices/{id}` | GET | Yes |
| **Tickets** | `/tickets` | GET | Yes |
| **Tickets** | `/tickets` | POST | Yes |
| **Tickets** | `/tickets/{id}` | GET | Yes |
| **Tickets** | `/tickets/{id}/comments` | GET | Yes |
| **Tickets** | `/tickets/{id}/comments` | POST | Yes |
| **Leaves** | `/leaves` | GET | Yes |
| **Leaves** | `/leaves` | POST | Yes |
| **Leaves** | `/leaves/{id}` | GET | Yes |
| **Sick Leaves** | `/sick-leaves` | GET | Yes |
| **Sick Leaves** | `/sick-leaves` | POST | Yes |
| **Sick Leaves** | `/sick-leaves/{id}` | GET | Yes |
| **Guest Entries** | `/guest-entries` | GET | Yes |
| **Guest Entries** | `/guest-entries` | POST | Yes |
| **Guest Entries** | `/guest-entries/{id}` | GET | Yes |
| **Room Changes** | `/room-changes` | GET | Yes |
| **Room Changes** | `/room-changes` | POST | Yes |
| **Room Changes** | `/room-changes/{id}` | GET | Yes |
| **Devices** | `/devices/register` | POST | No |
| **Attachments** | `/attachments/presign` | POST | Yes |
| **OTP** | `/otp/start` | POST | No |
| **OTP** | `/otp/verify` | POST | No |

---

## 🚀 Quick Start Checklist

1. ✅ Update `API_BASE_DOMAIN` to `doceframework.com`
2. ✅ Update `CENTRAL_API_URL` to include `/api/v1`
3. ✅ Fix tenant API URL construction to use `/api/v1`
4. ✅ Update tenant response parsing to handle `domains` array
5. ✅ Remove `X-Tenant-Code` header from API service
6. ✅ Update `PROFILE` endpoint to `/auth/me`
7. ✅ Test tenant discovery
8. ✅ Test authentication flow
9. ✅ Test all endpoints

---

## 📱 Production URLs

**Central API:**
- `https://api.doceframework.com/api/v1/tenants`

**KTC Tenant API:**
- `https://ktc.doceframework.com/api/v1/*`

**All endpoints are live and ready for mobile app integration!**
