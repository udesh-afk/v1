# Mobile App Integration - Complete Summary

## ✅ Backend API Status: ALL WORKING

All mobile API endpoints have been tested and are fully functional on the backend.

**Base URLs:**
- Central API: `https://api.doceframework.com/api/v1/`
- KTC Tenant: `https://ktc.doceframework.com/api/v1/`

---

## 🔧 Required Mobile App Changes

### 1. Update `mobile/src/config/app.config.ts`

**Change Line 15:**
```typescript
// FROM:
API_BASE_DOMAIN: 'mapservices.in',

// TO:
API_BASE_DOMAIN: 'doceframework.com',
```

**Change Lines 33-35:**
```typescript
// FROM:
CENTRAL_API_URL: IS_PRODUCTION 
  ? `${ENV.API_PROTOCOL}://api.${ENV.API_BASE_DOMAIN}/v1`
  : `${ENV.API_PROTOCOL}://${ENV.API_BASE_DOMAIN}/api/v1`,

// TO:
CENTRAL_API_URL: IS_PRODUCTION 
  ? `${ENV.API_PROTOCOL}://api.${ENV.API_BASE_DOMAIN}/api/v1`  // Added /api
  : `${ENV.API_PROTOCOL}://${ENV.API_BASE_DOMAIN}/api/v1`,
```

**Change Line 49:**
```typescript
// FROM:
PROFILE: '/profile',

// TO:
PROFILE: '/auth/me',
```

---

### 2. Update `mobile/src/services/tenant.service.ts`

**Replace the `getTenantList()` method (lines 24-66):**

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

    // Fetch from central API
    const response = await fetch(`${APP_CONFIG.CENTRAL_API_URL}/tenants`);
    if (!response.ok) {
      throw new Error('Failed to fetch tenants');
    }

    const data = await response.json();
    
    // ✅ Parse response - API returns { success: true, data: { tenants: [...] } }
    const tenantsList = data.data?.tenants || data.tenants || [];
    
    const tenants = tenantsList.map((tenant: any) => {
      // API provides domain directly or in domains array, and includes apiUrl
      const domain = tenant.domain || tenant.domains?.[0]?.domain || `${tenant.code.toLowerCase()}.doceframework.com`;
      
      return {
        id: tenant.id,
        code: tenant.code,
        name: tenant.name,
        domain: domain,
        // ✅ Use apiUrl from API if provided, otherwise construct it
        apiUrl: tenant.apiUrl || `https://${domain}/api/v1`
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

---

### 3. Update `mobile/src/services/api.service.ts`

**Remove X-Tenant-Code header (lines 27-31):**

```typescript
// ❌ REMOVE OR COMMENT OUT:
// const selectedTenant = tenantService.getSelectedTenant();
// if (selectedTenant && config.headers) {
//   config.headers['X-Tenant-Code'] = selectedTenant.code;
// }

// ✅ Tenant is automatically determined by subdomain in URL
// No header needed!
```

---

## 📋 API Response Formats

### Tenant List Response
```json
{
  "success": true,
  "data": {
    "tenants": [
      {
        "id": "fe85ad63-e325-4413-a7fd-597b16f02e4e",
        "code": "KTC",
        "name": "Kaveri Tech College",
        "domain": "ktc.doceframework.com",
        "domains": [
          {
            "domain": "ktc.doceframework.com"
          }
        ],
        "apiUrl": "https://ktc.doceframework.com/api/v1"
      }
    ]
  }
}
```

### Auth Verify OTP Response
```json
{
  "token": "1|xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "user": {
    "id": 1,
    "name": "Rajesh Kumar",
    "phone": "+919876543210",
    "email": "rajesh.kumar@ktc.local",
    "kind": "student"
  },
  "student": {
    "id": 1,
    "student_uid": "KTC-2025-0001",
    "roll_no": "KTC2024001"
  }
}
```

---

## 🧪 Testing Checklist

After making changes, test these in order:

1. **Tenant Discovery**
   ```typescript
   const tenants = await tenantService.getTenantList();
   console.log('Tenants:', tenants);
   // Should show KTC tenant with domain: "ktc.doceframework.com"
   ```

2. **Select Tenant**
   ```typescript
   const ktcTenant = tenants.find(t => t.code === 'KTC');
   await tenantService.setSelectedTenant(ktcTenant);
   console.log('API URL:', tenantService.getCurrentApiUrl());
   // Should be: "https://ktc.doceframework.com/api/v1"
   ```

3. **Send OTP**
   ```typescript
   const response = await apiService.post('/auth/send-otp', {
     phone: '+919876543210'
   });
   ```

4. **Verify OTP & Get Token**
   ```typescript
   const response = await apiService.post('/auth/verify-otp', {
     phone: '+919876543210',
     otp: '123456'
   });
   // Store token: StorageService.set('auth_token', response.token);
   ```

5. **Test Authenticated Endpoints**
   ```typescript
   // Profile
   const profile = await apiService.get('/auth/me');
   
   // Dashboard
   const dashboard = await apiService.get('/dashboard');
   
   // Notifications
   const notifications = await apiService.get('/notifications');
   
   // Gate Passes
   const gatePasses = await apiService.get('/gate-passes');
   ```

---

## 📱 All Available Endpoints

### Authentication
- ✅ `POST /auth/send-otp`
- ✅ `POST /auth/verify-otp`
- ✅ `POST /auth/logout`
- ✅ `GET /auth/me`
- ✅ `GET /student/me`

### Dashboard & Common
- ✅ `GET /dashboard`
- ✅ `GET /notifications`
- ✅ `GET /notifications/unread`
- ✅ `POST /notifications/{id}/read`
- ✅ `POST /notifications/read-all`

### Gate Passes
- ✅ `GET /gate-passes`
- ✅ `POST /gate-passes`
- ✅ `GET /gate-passes/{id}`

### Attendance
- ✅ `GET /attendance`
- ✅ `GET /attendance/stats`

### Notices
- ✅ `GET /notices`
- ✅ `GET /notices/{id}`

### Tickets
- ✅ `GET /tickets`
- ✅ `POST /tickets`
- ✅ `GET /tickets/{id}`
- ✅ `GET /tickets/{id}/comments`
- ✅ `POST /tickets/{id}/comments`

### Leaves
- ✅ `GET /leaves`
- ✅ `POST /leaves`
- ✅ `GET /leaves/{id}`

### Sick Leaves
- ✅ `GET /sick-leaves`
- ✅ `POST /sick-leaves`
- ✅ `GET /sick-leaves/{id}`

### Guest Entries
- ✅ `GET /guest-entries`
- ✅ `POST /guest-entries`
- ✅ `GET /guest-entries/{id}`

### Room Changes
- ✅ `GET /room-changes`
- ✅ `POST /room-changes`
- ✅ `GET /room-changes/{id}`

### Utility
- ✅ `POST /devices/register`
- ✅ `POST /attachments/presign`
- ✅ `POST /otp/start`
- ✅ `POST /otp/verify`

---

## 🚀 Quick Implementation Steps

1. **Update Config** - Change domain to `doceframework.com`
2. **Fix Tenant Service** - Update URL construction to use `/api/v1`
3. **Remove Header** - Remove `X-Tenant-Code` from API service
4. **Update Profile** - Change to `/auth/me`
5. **Test** - Run through testing checklist

---

## 📞 Support

All backend APIs are live and tested. If you encounter any issues:

1. Check the API URL is correct: `https://ktc.doceframework.com/api/v1/...`
2. Verify token is being sent in `Authorization: Bearer {token}` header
3. Check network logs for actual request/response
4. Verify tenant is selected before making tenant-specific API calls

**All endpoints are ready for mobile app integration!** 🎉

