# 🔐 MAP-HMS Authentication Guide v1.0

## 📋 **Authentication Matrix**

| Role | Login Method | Interface | Email Required? | Password Required? | Phone Required? |
|------|-------------|-----------|----------------|-------------------|----------------|
| **Super Admin** | Email + Password | Filament Web Panel | ✅ Yes | ✅ Yes | ❌ No |
| **Campus Manager** | Phone + OTP | Mobile App (Staff) | ❌ No | ❌ No | ✅ Yes |
| **Rector** | Phone + OTP | Mobile App (Staff) | ❌ No | ❌ No | ✅ Yes |
| **Warden** | Phone + OTP | Mobile App (Staff) | ❌ No | ❌ No | ✅ Yes |
| **HK Supervisor** | Phone + OTP | Mobile App (Staff) | ❌ No | ❌ No | ✅ Yes |
| **R&M Supervisor** | Phone + OTP | Mobile App (Staff) | ❌ No | ❌ No | ✅ Yes |
| **Security Guard** | Phone + OTP | Mobile App (Staff) | ❌ No | ❌ No | ✅ Yes |
| **Laundry Manager** | Phone + OTP | Mobile App (Staff) | ❌ No | ❌ No | ✅ Yes |
| **Sports Manager** | Phone + OTP | Mobile App (Staff) | ❌ No | ❌ No | ✅ Yes |
| **Student** | Phone + OTP | Mobile App (Student) | ❌ No | ❌ No | ✅ Yes |

---

## 🏗️ **System Architecture**

```
┌─────────────────────────────────────────────────────────┐
│                    SUPER ADMIN ONLY                      │
│  ┌─────────────────────────────────────────────────┐   │
│  │     Filament Web Panel                           │   │
│  │     URL: http://localhost:8000/admin             │   │
│  │     Login: email + password                      │   │
│  │     User: Super Admin (no tenant_id)             │   │
│  │     Guard: web                                   │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│         ALL OTHER ROLES (Staff + Students)               │
│  ┌─────────────────────────────────────────────────┐   │
│  │       Mobile Apps                                │   │
│  │       - Student App (for Students)               │   │
│  │       - Staff App (for all staff roles)          │   │
│  │       Login: phone + OTP                         │   │
│  │       API: /v1/auth/send-otp                     │   │
│  │            /v1/auth/verify-otp                   │   │
│  │       Guard: sanctum (token-based)               │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 🔑 **Authentication Flows**

### **1. Super Admin Login (Web Panel)**

**Flow:**
```
1. Navigate to http://localhost:8000/admin
2. Enter email and password
3. Laravel validates credentials
4. Create web session
5. Redirect to dashboard
```

**Technical Details:**
- **Route:** `/admin/login`
- **Guard:** `web`
- **Middleware:** `Authenticate`
- **Session:** Database-based (sessions table)
- **Check:** User must have `Super Admin` role
- **Panel:** Filament Admin Panel

**Database:**
```sql
-- Super Admin users have:
email: 'admin@example.com'        -- REQUIRED
password: bcrypt hash              -- REQUIRED
phone: NULL or optional            -- OPTIONAL
tenant_id: NULL                    -- No tenant for Super Admin
role: 'Super Admin'                -- Via Spatie roles
```

---

### **2. Staff Login (Mobile App - OTP)**

**Flow:**
```
1. User opens Staff App
2. Enter phone number (+919900000999)
3. Tap "Send OTP"
4. API generates 6-digit OTP
5. OTP sent via SMS (MSG91)
6. User enters OTP
7. API validates OTP
8. Create Sanctum token
9. User authenticated
```

**Technical Details:**
- **API Endpoint:** `POST /v1/auth/send-otp`
  - Request: `{ phone, device_name }`
  - Response: `{ message, expires_in, otp (dev only) }`
  
- **API Endpoint:** `POST /v1/auth/verify-otp`
  - Request: `{ phone, otp, device_name }`
  - Response: `{ user, token }`

- **Guard:** `sanctum`
- **Token:** Personal access token (Laravel Sanctum)
- **Cache:** OTP stored in cache for 5 minutes
- **Policy:** `LoginPolicy::attempt()` checks role access

**Database:**
```sql
-- Staff users have:
phone: '+919900000999'             -- REQUIRED (unique)
name: 'John Doe'                   -- REQUIRED
email: NULL or optional            -- OPTIONAL (for notifications)
password: NULL or optional         -- OPTIONAL (OTP is auth method)
kind: 'guard' | 'warden' | etc.    -- REQUIRED
tenant_id: 1                       -- REQUIRED
role_hint: 'Guard' | 'Warden'      -- REQUIRED
```

---

### **3. Student Login (Mobile App - OTP)**

**Flow:**
```
Same as Staff Login (OTP-based)
```

**Technical Details:**
- Same endpoints as staff
- Different app variant (Student App)
- Role filtering ensures correct app access

**Database:**
```sql
-- Student users have:
phone: '+919900000999'             -- REQUIRED (unique)
name: 'Jane Student'               -- REQUIRED
email: NULL                        -- OPTIONAL
password: NULL                     -- OPTIONAL
kind: 'student'                    -- REQUIRED
tenant_id: 1                       -- REQUIRED
```

---

## 📱 **OTP System Details**

### **OTP Generation**
- **Format:** 6-digit numeric code
- **Algorithm:** `sprintf('%06d', mt_rand(0, 999999))`
- **Storage:** Redis/Cache with password_hash()
- **TTL:** 5 minutes (300 seconds)
- **Cache Key:** `otp:login:{user_id}`

### **OTP Delivery**
- **Channel:** SMS via MSG91
- **Template:** Configurable in config
- **Fallback:** Email (if configured)
- **Dev Mode:** OTP returned in API response for testing

### **OTP Verification**
- **Rate Limiting:** 5 attempts per OTP
- **Validation:** 6-digit numeric only
- **Security:** password_verify() for comparison
- **Cleanup:** OTP deleted after successful verification

### **Security Features**
- ✅ OTP hashed before storage
- ✅ Never logged (except in local dev)
- ✅ Single-use (deleted after verification)
- ✅ Time-bound (5 minutes)
- ✅ Rate-limited attempts

---

## 👤 **User Creation Workflows**

### **Creating Super Admin**
```bash
# Via Seeder or Tinker
php artisan tinker
>>> $user = User::create([
    'name' => 'Super Admin',
    'email' => 'admin@example.com',
    'password' => bcrypt('password'),
    'phone' => '+919900000001',
    'kind' => 'admin',
]);
>>> $user->assignRole('Super Admin');
```

### **Creating Staff User (via Filament)**
```
1. Login as Super Admin
2. Go to Staff Management → Staff Users
3. Click "Create"
4. Fill in:
   - Full Name: "John Warden"
   - Phone Number: "+919900000999" ✅ REQUIRED
   - Email Address: (optional)
   - Password: (optional - leave blank)
   - Role: "Warden"
   - Assigned Hostels: Select hostels
   - Tenant: Select tenant
5. Click "Create"
6. Staff can now login via mobile app using phone + OTP
```

### **Creating Student (via CSV Import)**
```
1. Prepare CSV with columns:
   - name
   - phone (REQUIRED)
   - email (optional)
   - enrollment_no
   - etc.
2. Upload via Filament Import
3. Students auto-created with phone as primary identifier
4. Students login via Student App using phone + OTP
```

---

## 🔒 **Security Considerations**

### **Password Policy**
- **Super Admin:** Strong password required (8+ chars, mixed case, numbers, symbols)
- **Staff/Students:** No password needed (OTP authentication)

### **Phone Number Validation**
- **Format:** E.164 international format preferred (+919900000999)
- **Uniqueness:** Enforced at database level (unique constraint)
- **Validation:** Regex: `/^\+?[1-9]\d{1,14}$/`

### **Session Security**
- **Super Admin:** Session-based (CSRF protection)
- **Mobile:** Token-based (Sanctum tokens)
- **Token Storage:** Secure storage on mobile (react-native-keychain)

### **Access Control**
- **LoginPolicy:** Validates role access to mobile API
- **Super Admin:** Cannot login via mobile API (blocked by policy)
- **Staff/Students:** Cannot access Filament panel (no web guard)

---

## 🧪 **Testing Authentication**

### **Test Super Admin Login (Web)**
```bash
# Visit in browser
open http://localhost:8000/admin

# Credentials
Email: admin@example.com
Password: password
```

### **Test Staff OTP Login (API)**
```bash
# 1. Send OTP
curl -X POST http://localhost:8000/api/v1/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+919900000999",
    "device_name": "TestDevice"
  }'

# Response (dev mode):
{
  "data": {
    "message": "OTP sent successfully",
    "expires_in": 300,
    "otp": "123456"
  }
}

# 2. Verify OTP
curl -X POST http://localhost:8000/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+919900000999",
    "otp": "123456",
    "device_name": "TestDevice"
  }'

# Response:
{
  "data": {
    "user": { ... },
    "token": "1|xyz..."
  }
}
```

---

## 📚 **Related Files**

### **Backend (API)**
- `api/app/Http/Controllers/Api/V1/AuthController.php` - Auth endpoints
- `api/app/Policies/Auth/LoginPolicy.php` - Login authorization
- `api/app/Services/OtpService.php` - OTP generation/verification
- `api/app/Services/StepUpOtpService.php` - Step-up authentication
- `api/routes/api/auth.php` - Auth routes
- `api/config/auth.php` - Auth configuration

### **Frontend (Filament)**
- `api/app/Providers/Filament/AdminPanelProvider.php` - Super Admin panel
- `api/app/Filament/Resources/Admin/StaffUserResource.php` - Staff CRUD

### **Mobile Apps**
- `mobile/src/screens/Auth/OtpLoginScreen.tsx` - OTP login UI
- `mobile/src/store/auth.ts` - Auth state management
- `mobile/src/api/auth.ts` - API client
- `mobile/src/services/SecureStorage.ts` - Token storage

### **Database**
- `api/database/migrations/0001_01_01_000000_create_users_table.php`
- `api/database/factories/UserFactory.php`
- `api/database/seeders/SuperAdminSeeder.php`

---

## 🚀 **Quick Reference**

### **Phone Number Format**
```
✅ Valid:
  +919900000999
  +12025551234
  +447700900123

❌ Invalid:
  9900000999 (missing country code)
  +91 99000 00999 (spaces)
  (99) 0000-0999 (formatting)
```

### **Field Requirements by Role**

**Super Admin:**
```php
[
  'name' => 'required',
  'email' => 'required|unique',
  'password' => 'required|min:8',
  'phone' => 'optional',
  'tenant_id' => 'null',
]
```

**Staff (All Roles):**
```php
[
  'name' => 'required',
  'phone' => 'required|unique',
  'email' => 'optional',
  'password' => 'optional',
  'tenant_id' => 'required',
  'role_hint' => 'required',
]
```

**Students:**
```php
[
  'name' => 'required',
  'phone' => 'required|unique',
  'email' => 'optional',
  'password' => 'optional',
  'tenant_id' => 'required',
  'kind' => 'student',
]
```

---

## ⚠️ **Common Issues & Solutions**

### **Issue: Staff can't login via OTP**
**Check:**
1. ✅ Phone number in database matches exactly
2. ✅ User has correct `kind` field
3. ✅ User has `tenant_id` set
4. ✅ OTP not expired (5 min TTL)
5. ✅ Check logs: `storage/logs/laravel.log`

### **Issue: Super Admin can't access panel**
**Check:**
1. ✅ Email/password correct
2. ✅ User has 'Super Admin' role
3. ✅ User has `tenant_id = NULL`
4. ✅ Session driver configured
5. ✅ Clear cache: `php artisan optimize:clear`

### **Issue: OTP not received**
**Check:**
1. ✅ MSG91 API key configured
2. ✅ Phone number valid (E.164 format)
3. ✅ SMS service enabled for tenant
4. ✅ Check dev logs (OTP printed in local)

---

## 📞 **Support**

For authentication issues:
1. Check logs: `storage/logs/laravel.log`
2. Verify database: `users` table
3. Test API: Use curl/Postman
4. Check mobile logs: React Native debugger

---

**Last Updated:** October 8, 2025  
**Version:** 1.0  
**Author:** MAP-HMS Development Team

