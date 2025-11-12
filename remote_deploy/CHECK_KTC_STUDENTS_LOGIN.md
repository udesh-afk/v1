# Check KTC Students Login Status

## Overview
This command checks if all students under KTC (Kaveri Tech College) tenant can login to the mobile app.

## What It Checks
- ✅ User account exists for each student
- ✅ Phone number is configured
- ✅ Tenant assignment is correct
- ✅ Student role is assigned
- ✅ LoginPolicy allows login
- ✅ User is not archived
- ✅ Tenant status allows access

## How to Run

### On Production Server (Recommended)

**SSH into the production server:**
```bash
ssh user@your-server
cd /var/www/map-hms
```

**Run the Artisan command:**
```bash
php artisan ktc:check-students-login
```

### On Local Machine (if database configured)

```bash
cd mapmars/api
php artisan ktc:check-students-login
```

## Output

The command will show:
- Total number of KTC students
- For each student:
  - ✅ or ❌ status
  - Phone number
  - Email
  - Roll number
  - User ID
  - Tenant ID
  - Status (Active/Archived)
  - Roles assigned
  - Whether LoginPolicy allows login
- Summary with counts
- List of any issues found

## Example Output

```
🔍 Checking KTC Students Login Status
=====================================

✅ Found tenant: Kaveri Tech College (KTC)
   Tenant ID: abc123...
   Status: active
   Can Access: Yes ✅

📊 Found 10 students

Checking each student...
--------------------------------------------------------------------------------
✅ [1] Rajesh Kumar
   Phone: +919876543210
   Email: rajesh.kumar@ktc.edu
   Roll No: KTC2024001
   User ID: 123
   Tenant ID: abc123...
   Status: Active
   Is Active: Yes
   Archived: No
   Roles: Student
   Tenant Match: Yes ✅
   LoginPolicy: Allowed ✅

...

================================================================================
📊 SUMMARY
================================================================================
Total Students: 10
Can Login: 10 ✅
Cannot Login: 0 ❌

✅ Check complete!
```

## Fixing Issues

If students cannot login, common issues and fixes:

1. **Missing Student role**
   ```bash
   php artisan tinker
   $user = User::find($userId);
   $user->assignRole('Student');
   ```

2. **No tenant_id assigned**
   ```bash
   php artisan tinker
   $user = User::find($userId);
   $user->tenant_id = $tenantId;
   $user->save();
   ```

3. **User is archived**
   ```bash
   php artisan tinker
   $user = User::find($userId);
   $user->archived = false;
   $user->save();
   ```

## Files Created

- `app/Console/Commands/CheckKtcStudentsLogin.php` - Artisan command
- `remote_deploy/check_ktc_students_login.php` - Standalone script (for reference)

