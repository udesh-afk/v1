# Mobile App Authentication Troubleshooting

## 🔴 Error: 401 Unauthorized - Token expired or invalid

This error occurs when the mobile app tries to access protected endpoints without a valid authentication token.

---

## ✅ Solution: Proper Token Handling

### 1. **After OTP Verification, Store the Token**

When you call `/auth/verify-otp`, the response includes a token:

```json
{
  "data": {
    "token": "1|xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "user": { ... }
  }
}
```

**You MUST store this token securely** (e.g., using SecureStorage or AsyncStorage with encryption).

---

### 2. **Send Token in Authorization Header**

For **ALL authenticated API requests**, you must include the token in the `Authorization` header:

```typescript
// ✅ CORRECT - Include Bearer token
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json',
  'Accept': 'application/json',
}
```

**Format:** `Bearer {token}` (with a space between "Bearer" and the token)

---

### 3. **API Service Configuration**

**File:** `mobile/src/services/api.service.ts`

Make sure your API service includes the token in all requests:

```typescript
// In your request interceptor
axios.interceptors.request.use(
  (config) => {
    const token = await getStoredToken(); // Get token from secure storage
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // ✅ Add Bearer prefix
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

---

### 4. **Token Expiration Handling**

If you get a 401 error:

1. **Check if token exists** in storage
2. **Verify token format** - should be `Bearer {token}`
3. **If token is expired/invalid**, redirect user to login screen
4. **Clear stored token** and request new OTP

```typescript
// Handle 401 errors
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await clearStoredToken();
      // Redirect to login
      navigation.navigate('Login');
    }
    return Promise.reject(error);
  }
);
```

---

## 🔍 Testing Authentication

### Step 1: Verify OTP and Get Token

```bash
POST https://ktc.doceframework.com/api/v1/auth/verify-otp
Content-Type: application/json

{
  "phone": "+919900111001",
  "otp": "123456",
  "device_name": "My Mobile Device"
}
```

**Response:**
```json
{
  "data": {
    "token": "1|xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "user": { ... }
  }
}
```

**✅ Store this token!**

---

### Step 2: Use Token to Get Profile

```bash
GET https://ktc.doceframework.com/api/v1/auth/me
Authorization: Bearer 1|xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**OR**

```bash
GET https://ktc.doceframework.com/api/v1/profile
Authorization: Bearer 1|xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## ❌ Common Mistakes

### ❌ Wrong: Missing Bearer prefix
```typescript
headers: {
  'Authorization': token,  // ❌ Missing "Bearer "
}
```

### ❌ Wrong: Token not included
```typescript
headers: {
  'Content-Type': 'application/json',
  // ❌ Missing Authorization header
}
```

### ❌ Wrong: Token stored incorrectly
```typescript
// ❌ Don't store just the token part
Storage.setItem('token', token);

// ✅ Store full token (without Bearer prefix)
Storage.setItem('token', token); // token = "1|xxxxx"
// Then add Bearer when using:
headers: {
  'Authorization': `Bearer ${token}`
}
```

---

## ✅ Correct Implementation Example

```typescript
// 1. After OTP verification
const verifyOtp = async (phone: string, otp: string) => {
  const response = await axios.post(
    `${API_URL}/auth/verify-otp`,
    { phone, otp, device_name: 'Mobile App' }
  );
  
  const token = response.data.data.token;
  
  // ✅ Store token securely
  await SecureStorage.setItem('auth_token', token);
  
  return response.data;
};

// 2. In API service interceptor
axios.interceptors.request.use(
  async (config) => {
    // ✅ Get token from secure storage
    const token = await SecureStorage.getItem('auth_token');
    
    if (token) {
      // ✅ Add Bearer prefix
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  }
);

// 3. Handle 401 errors
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // ✅ Clear token and redirect to login
      await SecureStorage.removeItem('auth_token');
      // Navigate to login screen
    }
    return Promise.reject(error);
  }
);
```

---

## 🧪 Test Credentials

**Phone:** `+919900111001`  
**OTP:** `123456` (development mode)

**API Endpoints:**
- Send OTP: `POST /api/v1/auth/send-otp`
- Verify OTP: `POST /api/v1/auth/verify-otp`
- Get Profile: `GET /api/v1/auth/me` (requires token)
- Get Profile (alias): `GET /api/v1/profile` (requires token)

---

## 📝 Summary

1. ✅ Store token after OTP verification
2. ✅ Include `Authorization: Bearer {token}` header in all authenticated requests
3. ✅ Handle 401 errors by clearing token and redirecting to login
4. ✅ Use secure storage for token (not plain AsyncStorage)

---

**Last Updated:** 2025-11-12
