# Backend Integration Testing Guide

## 🔧 Start the Laravel Backend

### Step 1: Start the API Server

```bash
cd /Users/paragmasteh/Downloads/MAP/api
php artisan serve --host=0.0.0.0 --port=8000
```

### Step 2: Verify API is Running

```bash
curl http://localhost:8000/api/v1/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2025-10-07T18:00:00Z"
}
```

## 📱 Update Mobile App Configuration

### Configure API Base URL

The mobile app is configured to use `http://localhost:8000/api/v1` by default.

**For Testing on Physical Device**:
1. Find your computer's local IP address:
   ```bash
   # On macOS
   ipconfig getifaddr en0
   
   # On Linux
   hostname -I | awk '{print $1}'
   
   # On Windows
   ipconfig | findstr IPv4
   ```

2. Update `/Users/paragmasteh/Downloads/MAP/mobile/app.config.json`:
   ```json
   {
     "expo": {
       "extra": {
         "API_BASE": "http://YOUR_IP_ADDRESS:8000/api/v1"
       }
     }
   }
   ```
   
   Example: `"API_BASE": "http://192.168.1.100:8000/api/v1"`

3. Restart the Expo server:
   ```bash
   cd /Users/paragmasteh/Downloads/MAP/mobile
   pkill -f "expo start"
   npx expo start --port 8082 --clear
   ```

## 🧪 Test API Endpoints

### 1. Test Authentication

```bash
# Login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "password": "password123",
    "device_name": "test-device"
  }'
```

Expected response:
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "student@example.com",
      "name": "Test Student",
      "kind": "Student"
    },
    "token": "your-api-token"
  }
}
```

Save the token for subsequent requests.

### 2. Test Get Profile

```bash
curl -X GET http://localhost:8000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Test Out-Passes

```bash
# Get out-passes
curl -X GET http://localhost:8000/api/v1/outpasses?mine=true \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create out-pass
curl -X POST http://localhost:8000/api/v1/outpasses \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "normal",
    "overnight": false,
    "note": "Going home for the weekend"
  }'
```

### 4. Test Notices

```bash
curl -X GET http://localhost:8000/api/v1/notices?active_only=true \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 5. Test Payments

```bash
# Pending payments
curl -X GET http://localhost:8000/api/v1/payments?status=pending \
  -H "Authorization: Bearer YOUR_TOKEN"

# Payment history
curl -X GET http://localhost:8000/api/v1/payments?status=paid \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🔍 Common Issues & Solutions

### Issue: Connection Refused
**Solution**: 
- Ensure Laravel API is running on port 8000
- Check firewall settings
- Verify the API URL is correct

### Issue: 401 Unauthorized
**Solution**:
- Check if token is valid
- Ensure token is being sent in Authorization header
- Verify user session hasn't expired

### Issue: CORS Errors
**Solution**:
Add to Laravel `config/cors.php`:
```php
'allowed_origins' => ['*'],
'allowed_origins_patterns' => [],
'allowed_headers' => ['*'],
'allowed_methods' => ['*'],
```

### Issue: Can't Connect from Phone
**Solution**:
1. Use your computer's IP address instead of `localhost`
2. Ensure phone and computer are on the same WiFi network
3. Check firewall isn't blocking port 8000

## 📊 Seed Test Data

Run these commands to seed test data in Laravel:

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Seed all data
php artisan db:seed

# Or seed specific seeders
php artisan db:seed --class=UserSeeder
php artisan db:seed --class=StudentSeeder
php artisan db:seed --class=NoticeSeeder
php artisan db:seed --class=OutPassSeeder
```

## ✅ Integration Checklist

- [ ] Laravel API server running on port 8000
- [ ] Mobile app configured with correct API URL
- [ ] Test user credentials available
- [ ] Database seeded with test data
- [ ] All API endpoints tested and working
- [ ] Expo server running on port 8082
- [ ] Mobile app loads without errors
- [ ] Login works successfully
- [ ] Token stored after login
- [ ] All screens display data from API
- [ ] Create out-pass works
- [ ] Profile loads correctly

## 🎯 Expected Data Flow

### Login Flow
1. User enters email/password in mobile app
2. App sends `POST /api/v1/auth/login`
3. Laravel validates credentials
4. Laravel returns user data + token
5. App stores token in AsyncStorage
6. App navigates to main tabs

### Out-Pass Flow
1. User taps "Out-Pass" tab
2. App sends `GET /api/v1/outpasses?mine=true` with token
3. Laravel returns user's out-passes
4. App displays list
5. User taps "Request"
6. User fills form and submits
7. App sends `POST /api/v1/outpasses` with data
8. Laravel creates out-pass
9. App shows success message
10. List refreshes automatically

### Profile Flow
1. User taps "Profile" tab
2. App sends `GET /api/v1/me/profile` with token
3. Laravel returns full student profile
4. App displays all information

## 📱 Mobile App Testing Steps

1. **Start Expo Server**:
   ```bash
   cd /Users/paragmasteh/Downloads/MAP/mobile
   npx expo start --port 8082
   ```

2. **Open Expo Go**:
   - Scan QR code or enter: `exp://127.0.0.1:8082`

3. **Test Login**:
   - Enter test credentials
   - Verify successful login
   - Check token is stored

4. **Test Each Screen**:
   - **Home**: Verify notices load
   - **Out-Pass**: Create new request
   - **Payments**: View pending payments
   - **Profile**: View your information

5. **Test Interactions**:
   - Pull to refresh
   - Navigate between screens
   - Create out-pass
   - View details
   - Logout and login again

## 🐛 Debug Mode

### Enable Debug Logging in Mobile App

Add to `src/utils/http.ts`:

```typescript
// Request interceptor with logging
apiClient.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    console.log('Headers:', config.headers);
    return config;
  }
);

// Response interceptor with logging
apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    console.log('Data:', response.data);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.config?.url);
    console.error('Error Data:', error.response?.data);
    return Promise.reject(error);
  }
);
```

### View Logs in Expo

1. Shake device → "Debug Remote JS"
2. Open Chrome DevTools
3. View Console tab for logs

---

## 🎉 Success Criteria

Your integration is successful when:

✅ Mobile app connects to Laravel API
✅ Login works and token is stored
✅ All screens display real data
✅ Creating out-pass works
✅ Pull-to-refresh updates data
✅ Logout clears session
✅ No console errors
✅ Navigation works smoothly

---

**Ready to test!** 🚀

Make sure both servers are running:
1. Laravel API on `http://localhost:8000`
2. Expo on `http://localhost:8082`

