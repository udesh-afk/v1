# Mobile App Code Changes Required

## Overview
This document contains all the code changes needed to fix the 401 Unauthorized error and ensure proper authentication in the mobile app.

---

## Change 1: Fix Response Structure in Auth Store

**File:** `mobile/src/store/auth.store.ts`

**Location:** Around line 179

**Current Code:**
```typescript
if (response.success && response.data) {
  const { token, user } = response.data;
```

**Replace With:**
```typescript
// Backend returns { data: { token, user } } not { success: true, data: { token, user } }
if (response.data) {
  const { token, user } = response.data;
```

**Also Update Error Handling (around line 211):**
```typescript
// BEFORE:
} else {
  throw new Error(response.message || 'Invalid OTP');
}

// AFTER:
} else {
  // Backend returns errors in 'errors' array format, not 'message'
  const errorMessage = (response as any).errors?.[0]?.detail || 
                     (response as any).errors?.[0]?.title || 
                     (response as any).message || 
                     'Invalid OTP';
  throw new Error(errorMessage);
}
```

---

## Change 2: Remove X-Tenant-Code Header

**File:** `mobile/src/services/api.service.ts`

**Location:** Around line 19-32

**Current Code:**
```typescript
// Request interceptor to add auth token and tenant code
this.client.interceptors.request.use(
  (config) => {
    const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add tenant code header
    const selectedTenant = tenantService.getSelectedTenant();
    if (selectedTenant && config.headers) {
      config.headers['X-Tenant-Code'] = selectedTenant.code;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);
```

**Replace With:**
```typescript
// Request interceptor to add auth token
this.client.interceptors.request.use(
  (config) => {
    const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Note: X-Tenant-Code header removed - tenant is determined by subdomain in URL
    
    return config;
  },
  (error) => Promise.reject(error)
);
```

---

## Change 3: Update PROFILE Endpoint

**File:** `mobile/src/config/app.config.ts`

**Location:** Around line 49

**Current Code:**
```typescript
PROFILE: '/profile',
```

**Replace With:**
```typescript
PROFILE: '/auth/me',  // Use /auth/me endpoint (also available as /profile alias)
```

---

## Change 4: Update AuthResponse Type Definition

**File:** `mobile/src/types/index.ts`

**Location:** Around line 29-36

**Current Code:**
```typescript
export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    user: User;
  };
}
```

**Replace With:**
```typescript
export interface AuthResponse {
  success?: boolean;  // Optional - backend may not include this
  message?: string;   // Optional - backend uses 'errors' array instead
  data?: {
    token: string;
    user: User;
  };
  errors?: Array<{
    status: number;
    code: string;
    title: string;
    detail: string;
  }>;
}
```

---

## Summary of Changes

| File | Line | Change Type | Description |
|------|------|-------------|-------------|
| `store/auth.store.ts` | ~179 | Fix | Change `response.success && response.data` to `response.data` |
| `store/auth.store.ts` | ~211 | Fix | Update error handling to use `errors` array |
| `services/api.service.ts` | ~27-30 | Remove | Remove `X-Tenant-Code` header assignment |
| `config/app.config.ts` | ~49 | Update | Change `PROFILE: '/profile'` to `PROFILE: '/auth/me'` |
| `types/index.ts` | ~29-36 | Update | Make `success` and `message` optional, add `errors` array |

---

## Testing After Changes

1. **Clear app storage** (or reinstall app)
2. **Send OTP** to student phone: `+919900111001`
3. **Verify OTP** with code: `123456` (development mode)
4. **Check console logs** for:
   - ✅ Token stored message
   - ✅ Authorization header in requests
5. **Access Profile** - Should work without 401 error

---

## Expected Backend Response Format

**OTP Verification Response:**
```json
{
  "data": {
    "token": "1|xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "user": {
      "id": "123",
      "name": "Student Name",
      "phone": "+919900111001",
      "email": "student@example.com",
      "kind": "student",
      "role": "student"
    }
  }
}
```

**Error Response Format:**
```json
{
  "errors": [
    {
      "status": 401,
      "code": "INVALID_OTP",
      "title": "Invalid OTP",
      "detail": "The provided OTP is invalid or expired."
    }
  ]
}
```

---

## Verification Checklist

After making changes, verify:

- [ ] Token is stored after OTP verification
- [ ] `Authorization: Bearer {token}` header is present in all requests
- [ ] `X-Tenant-Code` header is NOT present in requests
- [ ] `/auth/me` endpoint returns profile without 401 error
- [ ] Error messages display correctly when OTP is invalid

---

**Last Updated:** 2025-11-12
