# Mobile App Authentication Fix

## Issue
401 Unauthorized error when accessing `/auth/me` endpoint after OTP verification.

## Root Causes

### 1. Response Structure Mismatch
**Problem:** Mobile app expects `{ success: true, data: { token, user } }` but backend returns `{ data: { token, user } }`

**Fix Applied:**
- Updated `auth.store.ts` line 179: Changed `if (response.success && response.data)` to `if (response.data)`

### 2. X-Tenant-Code Header
**Problem:** Mobile app was sending `X-Tenant-Code` header which is no longer needed (tenant determined by subdomain)

**Fix Applied:**
- Removed `X-Tenant-Code` header from `api.service.ts` request interceptor

### 3. PROFILE Endpoint
**Problem:** Config had `/profile` but should use `/auth/me` for consistency

**Fix Applied:**
- Updated `app.config.ts`: Changed `PROFILE: '/profile'` to `PROFILE: '/auth/me'`

## Files Changed

1. **`mobile/src/services/api.service.ts`**
   - Removed `X-Tenant-Code` header from request interceptor

2. **`mobile/src/store/auth.store.ts`**
   - Fixed response structure check (line 179)
   - Updated error handling to use `errors` array format

3. **`mobile/src/config/app.config.ts`**
   - Updated PROFILE endpoint to `/auth/me`

## Testing Steps

1. **Clear app storage** (or reinstall app)
2. **Send OTP** to a student phone number
3. **Verify OTP** with the code
4. **Check if token is stored** - App should navigate to dashboard
5. **Access Profile** - Should load without 401 error

## Expected Behavior

After OTP verification:
- Token is stored in `StorageService` under key `auth_token`
- Token is automatically added to all API requests as `Authorization: Bearer {token}`
- `/auth/me` endpoint should return user profile successfully

## Debugging

If still getting 401:
1. Check if token is stored: `StorageService.get('auth_token')`
2. Check if token is being sent: Look at request headers in network tab
3. Verify token format: Should be `Bearer {token}` (with space)
4. Check backend logs for authentication errors

## Backend Response Format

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
      "role": "student",
      ...
    }
  }
}
```

**Profile Response (`/auth/me`):**
```json
{
  "data": {
    "id": "123",
    "name": "Student Name",
    "phone": "+919900111001",
    "email": "student@example.com",
    "kind": "student",
    "student": {
      "id": "456",
      "student_uid": "KTC-2025-001",
      ...
    }
  }
}
```

---

**Last Updated:** 2025-11-12
