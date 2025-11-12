# Direct Login Test

## Issue
Getting 401 error when trying to login from mobile app.

## Test from Computer (Working ✅)
```bash
curl -X POST http://192.168.29.90:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"email":"student@example.com","password":"password123","device_name":"test-device"}'

# Response: 200 OK
{
  "data": {
    "token": "2|xxx",
    "user": {
      "id": "3",
      "name": "Test Student",
      "email": "student@example.com",
      "kind": "Student"
    }
  }
}
```

## Possible Issues

### 1. Old Token in AsyncStorage
The app might have a cached expired token. Clear app data in Expo Go:
- Shake phone → "Clear AsyncStorage"
- OR Delete and reinstall the app in Expo Go

### 2. Incorrect API Base URL
Check if the app is still using localhost instead of network IP.

In terminal logs, verify the config shows:
```
"API_BASE":"http://192.168.29.90:8000/api/v1"
```

### 3. Laravel Sanctum CORS
The backend might be rejecting requests from the mobile device due to CORS.

Check `/Users/paragmasteh/Downloads/MAP/api/config/cors.php`

## Quick Fix: Clear App Cache

**On your phone:**
1. Open the app in Expo Go
2. Shake your device
3. Tap "Clear AsyncStorage" or "Clear Data"
4. Reload the app
5. Try logging in again with:
   - Email: `student@example.com`
   - Password: `password123`

This will clear any cached expired tokens.

