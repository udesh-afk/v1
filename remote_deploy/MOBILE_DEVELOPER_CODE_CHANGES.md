# Mobile App Code Changes - For Developer

## 🔴 Issue
401 Unauthorized error when accessing `/auth/me` endpoint after OTP verification.

## ✅ Required Changes

---

### **Change 1: Fix Response Structure Check**

**File:** `mobile/src/store/auth.store.ts`

**Find this code (around line 179):**
```typescript
      if (response.success && response.data) {
        const { token, user } = response.data;
```

**Replace with:**
```typescript
      // Backend returns { data: { token, user } } not { success: true, data: { token, user } }
      if (response.data) {
        const { token, user } = response.data;
```

**Also find this code (around line 211):**
```typescript
      } else {
        throw new Error(response.message || 'Invalid OTP');
      }
```

**Replace with:**
```typescript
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

### **Change 2: Remove X-Tenant-Code Header**

**File:** `mobile/src/services/api.service.ts`

**Find this code (around line 19-32):**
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

**Replace with:**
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

### **Change 3: Update PROFILE Endpoint**

**File:** `mobile/src/config/app.config.ts`

**Find this code (around line 49):**
```typescript
    PROFILE: '/profile',
```

**Replace with:**
```typescript
    PROFILE: '/auth/me',  // Use /auth/me endpoint (also available as /profile alias)
```

---

### **Change 4: Update Type Definition**

**File:** `mobile/src/types/index.ts`

**Find this code (around line 29-36):**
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

**Replace with:**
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

## 📋 Quick Reference Table

| File | Line | Change | Description |
|------|------|--------|-------------|
| `store/auth.store.ts` | ~179 | Fix | Change `response.success && response.data` → `response.data` |
| `store/auth.store.ts` | ~211 | Fix | Update error handling to use `errors` array |
| `services/api.service.ts` | ~27-30 | Remove | Delete `X-Tenant-Code` header code |
| `config/app.config.ts` | ~49 | Update | Change `'/profile'` → `'/auth/me'` |
| `types/index.ts` | ~29-36 | Update | Make `success`/`message` optional, add `errors` |

---

## 🧪 Testing Steps

1. **Clear app storage** (or reinstall app)
2. **Send OTP** to: `+919900111001`
3. **Verify OTP** with: `123456`
4. **Check console** - should see token stored
5. **Access Profile** - should work without 401 error

---

## 📝 Expected Backend Response

**Success Response:**
```json
{
  "data": {
    "token": "1|xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "user": {
      "id": "123",
      "name": "Student Name",
      "phone": "+919900111001",
      "kind": "student"
    }
  }
}
```

**Error Response:**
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

## ✅ Verification Checklist

After making changes:

- [ ] Token is stored after OTP verification
- [ ] `Authorization: Bearer {token}` header is in all requests
- [ ] `X-Tenant-Code` header is NOT in requests
- [ ] `/auth/me` endpoint works without 401 error
- [ ] Error messages display correctly

---

**All changes are in the files listed above. No other files need modification.**

