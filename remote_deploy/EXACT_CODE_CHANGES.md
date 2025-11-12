# Exact Code Changes for Mobile App Developer

## File 1: `mobile/src/store/auth.store.ts`

### Change 1.1: Fix Response Structure (Line ~179)

**BEFORE:**
```typescript
      if (response.success && response.data) {
        const { token, user } = response.data;
```

**AFTER:**
```typescript
      // Backend returns { data: { token, user } } not { success: true, data: { token, user } }
      if (response.data) {
        const { token, user } = response.data;
```

### Change 1.2: Fix Error Handling (Line ~211)

**BEFORE:**
```typescript
      } else {
        throw new Error(response.message || 'Invalid OTP');
      }
```

**AFTER:**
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

## File 2: `mobile/src/services/api.service.ts`

### Change 2.1: Remove X-Tenant-Code Header (Line ~19-32)

**BEFORE:**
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

**AFTER:**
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

## File 3: `mobile/src/config/app.config.ts`

### Change 3.1: Update PROFILE Endpoint (Line ~49)

**BEFORE:**
```typescript
    PROFILE: '/profile',
```

**AFTER:**
```typescript
    PROFILE: '/auth/me',  // Use /auth/me endpoint (also available as /profile alias)
```

---

## File 4: `mobile/src/types/index.ts`

### Change 4.1: Update AuthResponse Interface (Line ~29-36)

**BEFORE:**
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

**AFTER:**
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

## Summary

**Total Files to Modify:** 4
**Total Changes:** 4

1. ✅ `store/auth.store.ts` - Fix response structure check (2 changes)
2. ✅ `services/api.service.ts` - Remove X-Tenant-Code header (1 change)
3. ✅ `config/app.config.ts` - Update PROFILE endpoint (1 change)
4. ✅ `types/index.ts` - Update AuthResponse interface (1 change)

---

## Testing

After making these changes:
1. Rebuild the app
2. Clear storage/reinstall
3. Test OTP flow with `+919900111001` / `123456`
4. Verify `/auth/me` works without 401 error

---

**That's it! These 4 changes will fix the authentication issue.**

