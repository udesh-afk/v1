# Complete Mobile App Integration Guide

## ✅ Backend Status: ALL APIs WORKING

All mobile API endpoints have been tested and verified working on the backend.

**Production URLs:**
- Central API: `https://api.doceframework.com/api/v1/`
- KTC Tenant API: `https://ktc.doceframework.com/api/v1/`

---

## 🔧 Required Mobile App Changes

### **Change 1: Update API Base Domain**

**File:** `mobile/src/config/app.config.ts`

```typescript
// Line 15 - CHANGE THIS:
const ENV_CONFIG = {
  production: {
    API_BASE_DOMAIN: 'doceframework.com',  // ✅ Changed from 'mapservices.in'
    API_PROTOCOL: 'https' as const,
  },
  // ...
};

// Lines 33-35 - UPDATE THIS:
CENTRAL_API_URL: IS_PRODUCTION 
  ? `${ENV.API_PROTOCOL}://api.${ENV.API_BASE_DOMAIN}/api/v1`  // ✅ Added /api
  : `${ENV.API_PROTOCOL}://${ENV.API_BASE_DOMAIN}/api/v1`,

// Line 49 - UPDATE THIS:
PROFILE: '/auth/me',  // ✅ Changed from '/profile'
```

---

### **Change 2: Fix Tenant Service**

**File:** `mobile/src/services/tenant.service.ts`

**Replace the entire `getTenantList()` method:**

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

    // ✅ Fetch from central API
    const response = await fetch(`${APP_CONFIG.CENTRAL_API_URL}/tenants`);
    if (!response.ok) {
      throw new Error('Failed to fetch tenants');
    }

    const data = await response.json();
    
    // ✅ Parse response - API returns { success: true, data: { tenants: [...] } }
    const tenantsList = data.data?.tenants || data.tenants || [];
    
    const tenants = tenantsList.map((tenant: any) => {
      // API provides both 'domain' (string) and 'domains' (array), plus 'apiUrl'
      const domain = tenant.domain || tenant.domains?.[0]?.domain || `${tenant.code.toLowerCase()}.doceframework.com`;
      
      return {
        id: tenant.id,
        code: tenant.code,
        name: tenant.name,
        domain: domain,
        // ✅ Use apiUrl from API response (already includes https://domain/api/v1)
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

### **Change 3: Remove X-Tenant-Code Header**

**File:** `mobile/src/services/api.service.ts`

**In the request interceptor (around line 27-31), REMOVE or COMMENT OUT:**

```typescript
// ❌ REMOVE THIS:
// const selectedTenant = tenantService.getSelectedTenant();
// if (selectedTenant && config.headers) {
//   config.headers['X-Tenant-Code'] = selectedTenant.code;
// }

// ✅ Tenant is automatically determined by subdomain in URL
// No header needed!
```

---

## 📋 API Response Examples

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
    "roll_no": "KTC2024001",
    "program": "B.Tech",
    "branch": "Computer Science"
  }
}
```

---

## 🧪 Testing Steps

### Step 1: Test Tenant Discovery
```typescript
import { tenantService } from './services/tenant.service';

const tenants = await tenantService.getTenantList();
console.log('Tenants:', tenants);
// Expected: Array with KTC tenant
// KTC tenant should have:
// - domain: "ktc.doceframework.com"
// - apiUrl: "https://ktc.doceframework.com/api/v1"
```

### Step 2: Select Tenant
```typescript
const ktcTenant = tenants.find(t => t.code === 'KTC');
await tenantService.setSelectedTenant(ktcTenant);

const apiUrl = tenantService.getCurrentApiUrl();
console.log('Current API URL:', apiUrl);
// Expected: "https://ktc.doceframework.com/api/v1"
```

### Step 3: Test Authentication
```typescript
import { apiService } from './services/api.service';

// Send OTP
const sendResponse = await apiService.post('/auth/send-otp', {
  phone: '+919876543210'
});
console.log('Send OTP:', sendResponse);

// Verify OTP
const verifyResponse = await apiService.post('/auth/verify-otp', {
  phone: '+919876543210',
  otp: '123456'
});
console.log('Token:', verifyResponse.token);

// Store token
StorageService.set('auth_token', verifyResponse.token);
```

### Step 4: Test Authenticated Endpoints
```typescript
// Profile
const profile = await apiService.get('/auth/me');
console.log('Profile:', profile);

// Dashboard
const dashboard = await apiService.get('/dashboard');
console.log('Dashboard:', dashboard);

// Notifications
const notifications = await apiService.get('/notifications');
console.log('Notifications:', notifications);

// Gate Passes
const gatePasses = await apiService.get('/gate-passes');
console.log('Gate Passes:', gatePasses);
```

---

## 📱 Complete Endpoint List

### ✅ All Endpoints Available

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/auth/send-otp` | POST | No | Send OTP for login |
| `/auth/verify-otp` | POST | No | Verify OTP and get token |
| `/auth/logout` | POST | Yes | Logout user |
| `/auth/me` | GET | Yes | Get current user profile |
| `/student/me` | GET | Yes | Get student profile (alias) |
| `/dashboard` | GET | Yes | Get dashboard data |
| `/notifications` | GET | Yes | Get notifications |
| `/notifications/unread` | GET | Yes | Get unread notifications |
| `/notifications/{id}/read` | POST | Yes | Mark notification as read |
| `/notifications/read-all` | POST | Yes | Mark all as read |
| `/gate-passes` | GET | Yes | List gate passes |
| `/gate-passes` | POST | Yes | Create gate pass |
| `/gate-passes/{id}` | GET | Yes | Get gate pass details |
| `/attendance` | GET | Yes | Get attendance records |
| `/attendance/stats` | GET | Yes | Get attendance statistics |
| `/notices` | GET | Yes | List notices |
| `/notices/{id}` | GET | Yes | Get notice details |
| `/tickets` | GET | Yes | List tickets |
| `/tickets` | POST | Yes | Create ticket |
| `/tickets/{id}` | GET | Yes | Get ticket details |
| `/tickets/{id}/comments` | GET | Yes | Get ticket comments |
| `/tickets/{id}/comments` | POST | Yes | Add comment |
| `/leaves` | GET | Yes | List leaves |
| `/leaves` | POST | Yes | Create leave request |
| `/leaves/{id}` | GET | Yes | Get leave details |
| `/sick-leaves` | GET | Yes | List sick leaves |
| `/sick-leaves` | POST | Yes | Create sick leave |
| `/sick-leaves/{id}` | GET | Yes | Get sick leave details |
| `/guest-entries` | GET | Yes | List guest entries |
| `/guest-entries` | POST | Yes | Create guest entry |
| `/guest-entries/{id}` | GET | Yes | Get guest entry details |
| `/room-changes` | GET | Yes | List room change requests |
| `/room-changes` | POST | Yes | Create room change request |
| `/room-changes/{id}` | GET | Yes | Get room change details |
| `/devices/register` | POST | No | Register device for push |
| `/attachments/presign` | POST | Yes | Get presigned URL |
| `/otp/start` | POST | No | Start OTP flow (alt) |
| `/otp/verify` | POST | No | Verify OTP (alt) |

---

## 🚀 Implementation Checklist

- [ ] Update `API_BASE_DOMAIN` to `doceframework.com`
- [ ] Update `CENTRAL_API_URL` to include `/api/v1`
- [ ] Fix `getTenantList()` to parse API response correctly
- [ ] Remove `X-Tenant-Code` header from API service
- [ ] Update `PROFILE` endpoint to `/auth/me`
- [ ] Test tenant discovery
- [ ] Test authentication flow
- [ ] Test all endpoints

---

## 📞 Quick Reference

**Central API:**
```
https://api.doceframework.com/api/v1/tenants
```

**KTC Tenant API:**
```
https://ktc.doceframework.com/api/v1/*
```

**Test Credentials:**
- Phone: `+919876543210`
- OTP: `123456` (development)

**All APIs are live and ready!** 🎉

