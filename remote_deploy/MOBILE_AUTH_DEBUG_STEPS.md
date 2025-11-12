# Mobile App Authentication Debugging Steps

## Current Error
```
401 Unauthorized
GET /auth/me
Message: "Unauthenticated."
```

## ✅ Fixes Applied

### 1. Response Structure Fix
**File:** `mobile/src/store/auth.store.ts` (line 179)
- Changed from: `if (response.success && response.data)`
- Changed to: `if (response.data)`

### 2. Removed X-Tenant-Code Header
**File:** `mobile/src/services/api.service.ts` (line 27-30)
- Removed the `X-Tenant-Code` header assignment

### 3. Updated PROFILE Endpoint
**File:** `mobile/src/config/app.config.ts` (line 49)
- Changed from: `PROFILE: '/profile'`
- Changed to: `PROFILE: '/auth/me'`

### 4. Updated Type Definition
**File:** `mobile/src/types/index.ts` (line 29-41)
- Made `success` and `message` optional
- Added `errors` array support

## 🔍 Debugging Checklist

### Step 1: Verify Token Storage After OTP
Add this debug code in `auth.store.ts` after line 195:
```typescript
// Save to storage
StorageService.set(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
console.log('✅ Token stored:', token); // DEBUG
console.log('✅ Token key:', APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN); // DEBUG

// Verify it was stored
const storedToken = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
console.log('✅ Token retrieved:', storedToken); // DEBUG
```

### Step 2: Verify Token in API Interceptor
Add this debug code in `api.service.ts` after line 22:
```typescript
const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
console.log('🔑 Token in interceptor:', token); // DEBUG
if (token && config.headers) {
  config.headers.Authorization = `Bearer ${token}`;
  console.log('✅ Authorization header set:', config.headers.Authorization); // DEBUG
} else {
  console.warn('⚠️ No token found in storage!'); // DEBUG
}
```

### Step 3: Check Network Request
1. Open React Native Debugger
2. Go to Network tab
3. Find the `/auth/me` request
4. Check Headers section:
   - ✅ Should have: `Authorization: Bearer 1|xxxxx...`
   - ❌ Should NOT have: `X-Tenant-Code` header

### Step 4: Verify Backend Response Format
After OTP verification, check the response:
```json
// ✅ CORRECT (what backend returns):
{
  "data": {
    "token": "1|xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "user": { ... }
  }
}

// ❌ WRONG (what mobile app was expecting):
{
  "success": true,
  "data": {
    "token": "...",
    "user": { ... }
  }
}
```

## 🧪 Test Credentials

**Student Phone:** `+919900111001`  
**OTP:** `123456` (development mode)

**API Endpoints:**
- Send OTP: `POST https://ktc.doceframework.com/api/v1/auth/send-otp`
- Verify OTP: `POST https://ktc.doceframework.com/api/v1/auth/verify-otp`
- Get Profile: `GET https://ktc.doceframework.com/api/v1/auth/me` (requires token)

## 🔧 Common Issues

### Issue 1: Token Not Stored
**Symptom:** Token is null in API interceptor

**Solution:**
- Check if `StorageService.set()` is being called
- Verify `APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN` is correct
- Check if storage is being cleared somewhere

### Issue 2: Token Format Wrong
**Symptom:** Token exists but still getting 401

**Solution:**
- Verify token format: Should be `1|xxxxx...` (Sanctum format)
- Check if `Bearer ` prefix is added (with space)
- Verify token hasn't expired

### Issue 3: Response Structure Mismatch
**Symptom:** OTP verification fails silently

**Solution:**
- Check if `response.data` exists (not `response.success`)
- Verify token is extracted: `const { token, user } = response.data;`

## 📝 Files Changed

1. ✅ `mobile/src/services/api.service.ts` - Removed X-Tenant-Code header
2. ✅ `mobile/src/store/auth.store.ts` - Fixed response structure check
3. ✅ `mobile/src/config/app.config.ts` - Updated PROFILE endpoint
4. ✅ `mobile/src/types/index.ts` - Updated AuthResponse interface

## 🚀 Next Steps

1. **Rebuild the mobile app** with these changes
2. **Clear app storage** (or reinstall)
3. **Test OTP flow** with student credentials
4. **Check console logs** for token storage/retrieval
5. **Verify network requests** have correct headers

---

**If still getting 401 after these fixes:**
1. Check backend logs for authentication errors
2. Verify Sanctum token is valid
3. Check if token is being cleared by 401 interceptor (line 44 in api.service.ts)

**Last Updated:** 2025-11-12
