# Super Admin Access Guide - Localhost

## 🔐 Super Admin Credentials

**Phone:** `+910000000000`  
**Email:** `admin@map.dev`  
**Name:** MAP Super Admin  
**Role:** Super Admin  
**User ID:** 1

---

## 🚀 Quick Login (2-Step Process)

### Step 1: Request OTP

```bash
curl -X POST http://localhost:8000/api/v1/auth/send-otp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "phone": "+910000000000",
    "device_name": "SuperAdmin-Localhost"
  }'
```

**Response (Local Development):**
```json
{
  "data": {
    "message": "OTP sent successfully",
    "expires_in": 300,
    "otp": "123456"  ← YOUR OTP (only visible in local)
  }
}
```

### Step 2: Verify OTP and Get Token

```bash
# Replace 123456 with the OTP from Step 1
curl -X POST http://localhost:8000/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "phone": "+910000000000",
    "otp": "123456",
    "device_name": "SuperAdmin-Localhost"
  }'
```

**Response:**
```json
{
  "data": {
    "token": "1|aBcDeFgHiJkLmNoPqRsTuVwXyZ...",  ← YOUR ACCESS TOKEN
    "user": {
      "id": 1,
      "name": "MAP Super Admin",
      "email": "admin@map.dev",
      "phone": "+910000000000",
      "kind": "SuperAdmin",
      "tenant": {...}
    }
  }
}
```

### Step 3: Use the Token

```bash
# Use the token from Step 2 for authenticated requests
curl -X GET http://localhost:8000/api/v1/me \
  -H "Authorization: Bearer 1|aBcDeFgHiJkLmNoPqRsTuVwXyZ..." \
  -H "Accept: application/json"
```

---

## 🌐 Access Filament Admin Panel

### Option 1: Direct Browser Login

1. **Visit:** http://localhost:8000/admin
2. **Login with Filament credentials** (if configured)

### Option 2: Create Filament Password

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Set password for super admin
php artisan tinker
```

In Tinker:
```php
$admin = \App\Models\User::find(1);
$admin->password = bcrypt('SuperAdmin123!');
$admin->save();
echo "Super Admin password set to: SuperAdmin123!";
exit
```

Now login at http://localhost:8000/admin:
- **Email:** `admin@map.dev`
- **Password:** `SuperAdmin123!`

---

## 📱 Mobile App Testing

### For Student App (won't work - SuperAdmin not allowed)
SuperAdmin cannot use the student app (LoginPolicy blocks it).

### For Staff App

1. **Start API:** `php artisan serve --port=8000`
2. **Configure Mobile App:**
   - Edit `mobile/app.config.ts`
   - Set `API_URL` to your local IP (e.g., `http://192.168.1.100:8000`)
3. **Login with:**
   - Phone: `+910000000000`
   - OTP: Will be shown in API response

---

## 🔍 Verify Super Admin Access

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Check user details
php artisan tinker --execute="
\$admin = \App\Models\User::with(['roles', 'permissions', 'tenant'])->find(1);
echo 'Name: ' . \$admin->name . PHP_EOL;
echo 'Phone: ' . \$admin->phone . PHP_EOL;
echo 'Email: ' . \$admin->email . PHP_EOL;
echo 'Kind: ' . \$admin->kind . PHP_EOL;
echo 'Roles: ' . \$admin->roles->pluck('name')->join(', ') . PHP_EOL;
echo 'Tenant: ' . \$admin->tenant->name . PHP_EOL;
"
```

---

## 🛠️ API Endpoints Super Admin Can Access

### Core Endpoints
- `GET /api/v1/me` - Get current user
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/tenants` - List tenants (Super Admin only)

### Management Endpoints
- `GET /api/v1/users` - List all users
- `POST /api/v1/users` - Create users
- `GET /api/v1/campuses` - List campuses
- `GET /api/v1/hostels` - List hostels
- `GET /api/v1/audit-logs` - View audit logs

### Feature Flag Endpoints
- `GET /api/v1/feature-flags` - Check feature flags
- `PUT /api/v1/feature-flags` - Update flags (Super Admin only)

---

## 📋 Quick Testing Script

Save as `test_super_admin.sh`:

```bash
#!/bin/bash
API_URL="http://localhost:8000"
PHONE="+910000000000"

echo "🔐 Step 1: Requesting OTP..."
OTP_RESPONSE=$(curl -s -X POST "$API_URL/api/v1/auth/send-otp" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{\"phone\":\"$PHONE\",\"device_name\":\"Test\"}")

echo "$OTP_RESPONSE" | jq .

OTP=$(echo "$OTP_RESPONSE" | jq -r '.data.otp')
echo ""
echo "📱 OTP: $OTP"

echo ""
echo "🔓 Step 2: Verifying OTP..."
TOKEN_RESPONSE=$(curl -s -X POST "$API_URL/api/v1/auth/verify-otp" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{\"phone\":\"$PHONE\",\"otp\":\"$OTP\",\"device_name\":\"Test\"}")

echo "$TOKEN_RESPONSE" | jq .

TOKEN=$(echo "$TOKEN_RESPONSE" | jq -r '.data.token')
echo ""
echo "🎫 Token: $TOKEN"

echo ""
echo "✅ Step 3: Testing authenticated request..."
curl -s -X GET "$API_URL/api/v1/me" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | jq .

echo ""
echo "✨ Super Admin login successful!"
```

Run it:
```bash
chmod +x test_super_admin.sh
./test_super_admin.sh
```

---

## 🚨 Troubleshooting

### "User not found"
```bash
# Re-seed the database
cd api
php artisan db:seed --class=DatabaseSeeder
```

### "OTP not showing in response"
```bash
# Check environment
cat api/.env | grep APP_ENV
# Should be: APP_ENV=local

# If not local, OTP is in logs:
tail -f api/storage/logs/laravel.log | grep "OTP Login"
```

### "Invalid OTP"
- OTP expires in 5 minutes
- Request a new OTP if expired
- Check the OTP from the response (local) or logs

### "Token invalid"
- Tokens don't expire by default
- Check if user still exists
- Request a new token by logging in again

---

## 🎯 What You Can Do as Super Admin

1. ✅ **Access Filament Admin Panel** - Full access to all resources
2. ✅ **Manage All Tenants** - Create, update, view all tenants
3. ✅ **Manage Users** - Create staff, wardens, students across all tenants
4. ✅ **View Audit Logs** - See all system activity
5. ✅ **Configure Feature Flags** - Enable/disable features globally
6. ✅ **Access All Data** - No tenant restrictions
7. ✅ **System Configuration** - Update system settings
8. ✅ **Reports & Analytics** - View system-wide analytics

---

## 📞 Need Help?

- Check logs: `tail -f api/storage/logs/laravel.log`
- Test API: Use the quick testing script above
- Verify user: Use the tinker verification command

**Happy Testing! 🚀**


