# 🔐 Super Admin Access - READY!

## ✅ Your Super Admin Account is Ready

The Laravel API server is running at: **http://localhost:8000**

---

## 🌐 Access Filament Admin Panel (RECOMMENDED)

### Login Details:
- **URL:** http://localhost:8000/admin
- **Email:** `admin@map.dev`
- **Password:** `SuperAdmin123!`

### What You Can Do:
- ✅ Manage all tenants
- ✅ Create/edit users (staff, wardens, students)
- ✅ Configure campuses and hostels
- ✅ View audit logs
- ✅ Manage out-passes
- ✅ Configure feature flags
- ✅ View all reports and analytics
- ✅ Full system access (no tenant restrictions)

---

## 📱 Mobile API (SuperAdmin NOT Allowed)

⚠️ **Important:** SuperAdmin cannot use the mobile API endpoints.

The LoginPolicy restricts mobile API to these roles only:
- Student
- Guard
- Warden
- HK Supervisor
- RM Supervisor
- Laundry Manager
- Sports Manager

**Why?** SuperAdmin is for web-based system administration through Filament, not mobile app usage.

---

## 🧪 Test Other Roles (Mobile API)

If you need to test mobile API, use these pre-seeded accounts:

### Campus Manager
```bash
# Phone: +910000000001
curl -X POST http://localhost:8000/api/v1/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"+910000000001","device_name":"Test"}'
```

### Or Create Test Users

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Seed demo data (creates students, guards, wardens, etc.)
php artisan db:seed --class=DemoTenantSeeder
```

---

## 🔍 Verify Super Admin Details

```bash
cd /Users/paragmasteh/Downloads/MAP/api

php artisan tinker --execute="
\$admin = \App\Models\User::with(['roles', 'permissions', 'tenant'])->find(1);
echo '═══════════════════════════════════════' . PHP_EOL;
echo '👤 Super Admin Details' . PHP_EOL;
echo '═══════════════════════════════════════' . PHP_EOL;
echo 'ID: ' . \$admin->id . PHP_EOL;
echo 'Name: ' . \$admin->name . PHP_EOL;
echo 'Email: ' . \$admin->email . PHP_EOL;
echo 'Phone: ' . \$admin->phone . PHP_EOL;
echo 'Kind: ' . \$admin->kind . PHP_EOL;
echo 'Tenant: ' . \$admin->tenant->name . PHP_EOL;
echo 'Roles: ' . \$admin->roles->pluck('name')->join(', ') . PHP_EOL;
echo 'Archived: ' . (\$admin->archived ? 'Yes' : 'No') . PHP_EOL;
echo '═══════════════════════════════════════' . PHP_EOL;
"
```

---

## 🚀 Quick Actions

### 1. Access Filament Now
```bash
# Open in default browser (macOS)
open http://localhost:8000/admin

# Or manually visit: http://localhost:8000/admin
# Login: admin@map.dev / SuperAdmin123!
```

### 2. Check Server Status
```bash
curl -s http://localhost:8000/api/v1/config | jq .
```

### 3. View All Users (via Tinker)
```bash
cd /Users/paragmasteh/Downloads/MAP/api

php artisan tinker --execute="
\$users = \App\Models\User::with('roles')->limit(10)->get();
foreach(\$users as \$u) {
  echo \$u->id . ' | ' . \$u->name . ' | ' . \$u->phone . ' | ' . \$u->kind . PHP_EOL;
}
"
```

### 4. Create Additional Test Users
```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Create a student for mobile testing
php artisan tinker
```

In Tinker:
```php
$tenant = \App\Models\Tenant::first();
$campus = \App\Models\Campus::firstOrCreate(
    ['code' => 'MAIN'],
    ['tenant_id' => $tenant->id, 'name' => 'Main Campus']
);
$hostel = \App\Models\Hostel::firstOrCreate(
    ['code' => 'BH1'],
    ['tenant_id' => $tenant->id, 'campus_id' => $campus->id, 'name' => 'Boys Hostel 1', 'gender' => 'M']
);

$student = \App\Models\User::firstOrCreate(
    ['phone' => '+919876543210'],
    [
        'tenant_id' => $tenant->id,
        'name' => 'Test Student',
        'email' => 'student@test.com',
        'kind' => 'Student'
    ]
);

\App\Models\Student::firstOrCreate(
    ['user_id' => $student->id],
    [
        'tenant_id' => $tenant->id,
        'campus_id' => $campus->id,
        'hostel_id' => $hostel->id,
        'roll_number' => 'TEST001',
        'year' => 1,
        'room_number' => '101'
    ]
);

$student->assignRole('Student');
echo "✅ Test student created: +919876543210";
exit
```

---

## 🛠️ Restart API Server (if needed)

```bash
# Kill existing server
pkill -f "php artisan serve"

# Start fresh
cd /Users/paragmasteh/Downloads/MAP/api
php artisan serve --port=8000
```

---

## 📊 Access Different Admin Resources

Once logged into Filament (http://localhost:8000/admin), you'll see:

### Main Navigation:
- **Dashboard** - System overview
- **Users** - All system users
- **Tenants** - Manage organizations
- **Campuses** - Campus management
- **Hostels** - Hostel management
- **Students** - Student records
- **Out-Passes** - Out-pass requests
- **Attendance** - Attendance tracking
- **Incidents** - Incident reports
- **Audit Logs** - System audit trail
- **Settings** - System configuration

---

## 🎯 What's Next?

1. **Login to Filament:** http://localhost:8000/admin
2. **Explore the dashboard** and available resources
3. **Create test data** if needed (campuses, hostels, users)
4. **Test functionality** based on what you're working on

---

## 📞 Need to Reset Password?

```bash
cd /Users/paragmasteh/Downloads/MAP/api

php artisan tinker --execute="
\$admin = \App\Models\User::where('email', 'admin@map.dev')->first();
\$admin->password = bcrypt('NewPassword123!');
\$admin->save();
echo '✅ Password updated to: NewPassword123!';
"
```

---

## ✨ You're All Set!

**Your Super Admin access is ready:**
- 🌐 URL: http://localhost:8000/admin
- 📧 Email: admin@map.dev
- 🔑 Password: SuperAdmin123!

**Happy testing! 🚀**


