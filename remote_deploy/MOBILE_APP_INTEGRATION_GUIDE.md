# Mobile App Integration Guide

## 🔧 Required Changes to Connect Mobile App to APIs

### 1. Update API Base Domain Configuration

**File:** `mobile/src/config/app.config.ts`

**Current Configuration:**
```typescript
production: {
  API_BASE_DOMAIN: 'mapservices.in',
  API_PROTOCOL: 'https' as const,
},
```

**Required Change:**
```typescript
production: {
  API_BASE_DOMAIN: 'doceframework.com',  // Changed from 'mapservices.in'
  API_PROTOCOL: 'https' as const,
},
```

**Complete Updated Configuration:**
```typescript
// Environment-specific configuration
const ENV_CONFIG = {
  production: {
    API_BASE_DOMAIN: 'doceframework.com',  // ✅ UPDATED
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
  // Environment configuration
  API_BASE_DOMAIN: ENV.API_BASE_DOMAIN,
  API_PROTOCOL: ENV.API_PROTOCOL,
  
  // ✅ UPDATED: Central API URL for tenant discovery
  CENTRAL_API_URL: IS_PRODUCTION 
    ? `${ENV.API_PROTOCOL}://api.${ENV.API_BASE_DOMAIN}/api/v1`  // ✅ Added /api/v1
    : `${ENV.API_PROTOCOL}://${ENV.API_BASE_DOMAIN}/api/v1`,
  
  // ... rest of config
};
```

### 2. Update Tenant Service API URL Construction

**File:** `mobile/src/services/tenant.service.ts`

**Check the `getCurrentApiUrl()` method** - it should construct tenant URLs as:
```
https://{tenant-domain}/api/v1
```

**Example for KTC tenant:**
```
https://ktc.doceframework.com/api/v1
```

**Verify the method looks like:**
```typescript
getCurrentApiUrl(): string {
  const tenant = this.getSelectedTenant();
  if (!tenant) {
    return APP_CONFIG.CENTRAL_API_URL;
  }
  
  // Construct tenant-specific API URL
  // tenant.domain should be like "ktc.doceframework.com"
  return `https://${tenant.domain}/api/v1`;
}
```

### 3. Update Endpoint Mappings (If Needed)

**File:** `mobile/src/config/app.config.ts`

**Verify these endpoints match backend routes:**

```typescript
ENDPOINTS: {
  // Authentication - ✅ All correct
  SEND_OTP: '/auth/send-otp',
  VERIFY_OTP: '/auth/verify-otp',
  LOGOUT: '/auth/logout',
  PROFILE: '/auth/me',  // ✅ Use /auth/me (not /profile)
  
  // Common endpoints - ✅ All correct
  DASHBOARD: '/dashboard',
  ATTENDANCE: '/attendance',
  TICKETS: '/tickets',
  NOTICES: '/notices',
  NOTIFICATIONS: '/notifications',  // ✅ Now available
  
  // Gate Passes - ✅ Correct
  GATE_PASSES: '/gate-passes',
  
  // New endpoints - ✅ All correct
  LEAVES: '/leaves',
  SICK_LEAVES: '/sick-leaves',
  GUEST_ENTRIES: '/guest-entries',
  ROOM_CHANGES: '/room-changes',
  
  // Student profile alias
  STUDENT_PROFILE: '/student/me',  // ✅ Alternative to /auth/me
}
```

### 4. Update API Service Interceptor

**File:** `mobile/src/services/api.service.ts`

**Ensure the base URL uses tenant-specific URLs:**

```typescript
constructor() {
  this.client = axios.create({
    baseURL: tenantService.getCurrentApiUrl(),  // ✅ Should return tenant URL
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  });

  // Request interceptor
  this.client.interceptors.request.use(
    (config) => {
      const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      // ✅ Remove X-Tenant-Code header - not needed for tenant subdomain routes
      // The tenant is determined by the subdomain in the URL
      
      return config;
    },
    (error) => Promise.reject(error)
  );
}
```

### 5. Update Authentication Flow

**File:** `mobile/src/store/auth.store.ts` or authentication service

**Ensure authentication uses tenant-specific API:**

```typescript
// Send OTP
const sendOtp = async (phone: string) => {
  const apiUrl = tenantService.getCurrentApiUrl();  // e.g., https://ktc.doceframework.com/api/v1
  const response = await apiService.post(`${apiUrl}/auth/send-otp`, {
    phone: phone
  });
  return response;
};

// Verify OTP
const verifyOtp = async (phone: string, otp: string) => {
  const apiUrl = tenantService.getCurrentApiUrl();
  const response = await apiService.post(`${apiUrl}/auth/verify-otp`, {
    phone: phone,
    otp: otp
  });
  
  // Store token
  if (response.token) {
    StorageService.set(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN, response.token);
    StorageService.set(APP_CONFIG.STORAGE_KEYS.USER_DATA, response.user);
  }
  
  return response;
};
```

### 6. Update Tenant Discovery

**File:** `mobile/src/services/tenant.service.ts`

**Ensure tenant list fetches from central API:**

```typescript
async getTenantList(): Promise<Tenant[]> {
  try {
    // ✅ Use central API URL
    const centralApiUrl = APP_CONFIG.CENTRAL_API_URL;  // https://api.doceframework.com/api/v1
    
    const response = await axios.get(`${centralApiUrl}/tenants`, {
      headers: {
        'Accept': 'application/json',
      },
    });
    
    // Transform response to match Tenant interface
    const tenants: Tenant[] = response.data.data.tenants.map((t: any) => ({
      id: t.id,
      code: t.code,
      name: t.name,
      domain: t.domains?.[0]?.domain || `${t.code.toLowerCase()}.doceframework.com`,
      apiUrl: `https://${t.domains?.[0]?.domain || `${t.code.toLowerCase()}.doceframework.com`}/api/v1`,
    }));
    
    return tenants;
  } catch (error) {
    console.error('Failed to fetch tenants:', error);
    throw error;
  }
}
```

### 7. API Endpoint Usage Examples

**All endpoints are now available. Here are usage examples:**

```typescript
// Authentication
await apiService.post(APP_CONFIG.ENDPOINTS.SEND_OTP, { phone: '+919876543210' });
await apiService.post(APP_CONFIG.ENDPOINTS.VERIFY_OTP, { phone: '+919876543210', otp: '123456' });
await apiService.get(APP_CONFIG.ENDPOINTS.PROFILE);  // or use '/auth/me'
await apiService.post(APP_CONFIG.ENDPOINTS.LOGOUT);

// Dashboard
await apiService.get(APP_CONFIG.ENDPOINTS.DASHBOARD);

// Notifications
await apiService.get(APP_CONFIG.ENDPOINTS.NOTIFICATIONS);
await apiService.get('/notifications/unread');
await apiService.post(`/notifications/${id}/read`);
await apiService.post('/notifications/read-all');

// Gate Passes
await apiService.get(APP_CONFIG.ENDPOINTS.GATE_PASSES);
await apiService.post(APP_CONFIG.ENDPOINTS.GATE_PASSES, {
  purpose: 'Personal',
  out_time: '2025-11-12T10:00:00Z',
  in_time: '2025-11-12T18:00:00Z'
});
await apiService.get(`${APP_CONFIG.ENDPOINTS.GATE_PASSES}/${id}`);

// Attendance
await apiService.get(APP_CONFIG.ENDPOINTS.ATTENDANCE);
await apiService.get(`${APP_CONFIG.ENDPOINTS.ATTENDANCE}/stats`);

// Notices
await apiService.get(APP_CONFIG.ENDPOINTS.NOTICES);
await apiService.get(`${APP_CONFIG.ENDPOINTS.NOTICES}/${id}`);

// Tickets
await apiService.get(APP_CONFIG.ENDPOINTS.TICKETS);
await apiService.post(APP_CONFIG.ENDPOINTS.TICKETS, {
  subject: 'Issue',
  description: 'Description',
  category: 'maintenance'
});
await apiService.get(`${APP_CONFIG.ENDPOINTS.TICKETS}/${ticketId}/comments`);
await apiService.post(`${APP_CONFIG.ENDPOINTS.TICKETS}/${ticketId}/comments`, {
  comment: 'Comment text'
});

// Leaves
await apiService.get(APP_CONFIG.ENDPOINTS.LEAVES);
await apiService.post(APP_CONFIG.ENDPOINTS.LEAVES, {
  from_date: '2025-11-15',
  to_date: '2025-11-17',
  reason: 'Personal'
});

// Sick Leaves
await apiService.get(APP_CONFIG.ENDPOINTS.SICK_LEAVES);
await apiService.post(APP_CONFIG.ENDPOINTS.SICK_LEAVES, {
  from_date: '2025-11-15',
  to_date: '2025-11-17',
  symptoms: 'Fever'
});

// Guest Entries
await apiService.get(APP_CONFIG.ENDPOINTS.GUEST_ENTRIES);
await apiService.post(APP_CONFIG.ENDPOINTS.GUEST_ENTRIES, {
  guest_name: 'Guest Name',
  guest_phone: '+919999999999',
  purpose: 'Visit',
  expected_entry_time: '2025-11-12T14:00:00Z'
});

// Room Changes
await apiService.get(APP_CONFIG.ENDPOINTS.ROOM_CHANGES);
await apiService.post(APP_CONFIG.ENDPOINTS.ROOM_CHANGES, {
  reason: 'Reason',
  preferred_room_id: 1
});

// Utility APIs
await apiService.post('/devices/register', {
  device_id: 'device-id',
  platform: 'android',
  fcm_token: 'fcm-token'
});
await apiService.post('/attachments/presign', {
  filename: 'image.jpg',
  content_type: 'image/jpeg'
});
```

### 8. Error Handling

**Update error handling to match API response format:**

```typescript
// API responses follow this structure:
// Success: { data: {...}, message: "..." }
// Error: { message: "...", errors: {...} }

// Example error handler
apiService.client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired - clear and redirect to login
      StorageService.clear();
      // Navigate to login
    } else if (error.response?.status === 403) {
      // Access forbidden
      console.error('Access forbidden:', error.response.data);
    } else if (error.response?.status === 422) {
      // Validation errors
      const errors = error.response.data.errors;
      // Display validation errors to user
    }
    return Promise.reject(error);
  }
);
```

### 9. Testing Checklist

After making changes, test:

- [ ] Tenant discovery from central API
- [ ] OTP send/verify on tenant subdomain
- [ ] Token storage and usage
- [ ] Dashboard data fetch
- [ ] All CRUD operations (gate passes, tickets, leaves, etc.)
- [ ] Notifications endpoint
- [ ] Error handling (401, 403, 422, 404)

### 10. Production URLs Summary

**Central API (Tenant Discovery):**
```
https://api.doceframework.com/api/v1/tenants
```

**Tenant-Specific APIs (Example - KTC):**
```
https://ktc.doceframework.com/api/v1/auth/send-otp
https://ktc.doceframework.com/api/v1/auth/verify-otp
https://ktc.doceframework.com/api/v1/dashboard
https://ktc.doceframework.com/api/v1/gate-passes
... (all other endpoints)
```

### 11. Development vs Production

**Development:**
- Use `localhost:8000` for local testing
- Or use your computer's IP address for physical device testing

**Production:**
- Use `doceframework.com` domain
- All APIs use HTTPS
- Tenant subdomains automatically route to correct tenant

---

## 📝 Summary of Changes

1. ✅ Update `API_BASE_DOMAIN` from `mapservices.in` to `doceframework.com`
2. ✅ Update `CENTRAL_API_URL` to include `/api/v1` path
3. ✅ Verify tenant API URL construction includes `/api/v1`
4. ✅ Remove `X-Tenant-Code` header (not needed for subdomain routing)
5. ✅ Update endpoint mappings if any are missing
6. ✅ Test all endpoints after changes

All backend APIs are working and ready for mobile app integration!

