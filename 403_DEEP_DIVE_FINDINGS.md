# 403 Error Deep Dive - Critical Findings

## 🔍 Investigation Summary

After extensive debugging including:
- ✅ Fixed User model database connection (`sqlite` → `pgsql`)
- ✅ Added `authGuard('web')` to AdminPanelProvider
- ✅ Added debug logging to SuperAdminAccess middleware
- ✅ Verified roles load correctly in tinker (`hasRole('Super Admin')` = `true`)
- ✅ Temporarily disabled SuperAdminAccess middleware
- ✅ Made `viewFilament` gate return `true` unconditionally
- ✅ Cleared all caches multiple times
- ✅ Restarted container multiple times

**Result: 403 error PERSISTS**

---

## 🚨 Critical Discovery

The 403 error occurs **EVEN WHEN**:
1. ❌ SuperAdminAccess middleware is disabled
2. ❌ viewFilament gate returns `true` unconditionally
3. ❌ `canAccessPanel()` is not being called (no logs)
4. ✅ Login succeeds (redirects to `/admin`)
5. ✅ User roles load correctly in tinker
6. ✅ Database connection is correct (`pgsql`)

**This means the 403 is coming from Filament's internal authorization, NOT from our custom code.**

---

## 🎯 Root Cause Hypothesis

The issue is likely one of the following:

### 1. **Filament's Authenticate Middleware**
Filament has its own `Authenticate` middleware that checks `canAccessPanel()` **before** our middleware runs. If the User model instance created during authentication still has the old connection, it will fail.

### 2. **OPcache/Preloading Issue**
PHP's OPcache might be caching the old User model code with `$connection = 'sqlite'`. Container restarts don't always clear OPcache.

### 3. **Multiple PHP-FPM Workers**
If there are multiple PHP-FPM workers, some might still have the old code loaded in memory.

### 4. **File Sync Issue**
The files we're updating might not be the actual files being executed (e.g., mounted volume, symlink, or different path).

---

## 🔧 Recommended Actions

### Action 1: Verify File Changes Are Actually Applied
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# Check MD5 hash of User.php
sudo docker exec map-hms-app md5sum /var/www/html/app/Models/User.php

# Check if it contains the fix
sudo docker exec map-hms-app grep "protected \$connection" /var/www/html/app/Models/User.php
```

**Expected**: Should show `protected $connection = null;`

### Action 2: Clear OPcache Aggressively
```bash
# Create a script to clear OPcache
sudo docker exec map-hms-app php -r "if (function_exists('opcache_reset')) { opcache_reset(); echo 'OPcache cleared'; } else { echo 'OPcache not enabled'; }"

# Restart PHP-FPM (if using FPM)
sudo docker exec map-hms-app pkill -USR2 php-fpm || echo "PHP-FPM not running or different process name"

# Full container restart
sudo docker restart map-hms-app
```

### Action 3: Add Logging to Filament's Authenticate Middleware
The 403 might be thrown by Filament's `Authenticate` middleware. We need to intercept it:

```bash
# Create a custom Authenticate middleware that logs
sudo docker exec map-hms-app cat > /var/www/html/app/Http/Middleware/FilamentAuthDebug.php << 'EOF'
<?php
namespace App\Http\Middleware;

use Closure;
use Filament\Facades\Filament;
use Illuminate\Http\Request;

class FilamentAuthDebug
{
    public function handle(Request $request, Closure $next)
    {
        $user = auth()->user();
        $panel = Filament::getCurrentPanel();
        
        if ($user && $panel) {
            \Log::info('Filament Auth Check', [
                'user_id' => $user->id,
                'email' => $user->email,
                'panel' => $panel->getId(),
                'connection' => $user->getConnectionName(),
                'can_access' => method_exists($user, 'canAccessPanel') ? $user->canAccessPanel($panel) : 'method_not_found',
            ]);
        }
        
        return $next($request);
    }
}
EOF

# Add it to AdminPanelProvider middleware (before Authenticate)
# This requires manual editing
```

### Action 4: Check if There's a Cached Route or Config
```bash
# Check for cached files
sudo docker exec map-hms-app ls -la /var/www/html/bootstrap/cache/

# Remove all cache files manually
sudo docker exec map-hms-app rm -f /var/www/html/bootstrap/cache/*.php

# Clear again
sudo docker exec map-hms-app php artisan optimize:clear
```

### Action 5: Test with a Brand New User
Create a new Super Admin user to rule out user-specific issues:

```bash
sudo docker exec map-hms-app php artisan tinker --execute="
\$u = new \\App\\Models\\User();
\$u->email = 'test@mapservices.in';
\$u->name = 'Test Admin';
\$u->password = bcrypt('Test@123');
\$u->save();
\$u->assignRole('Super Admin');
echo 'Created test user: test@mapservices.in / Test@123' . PHP_EOL;
echo 'Connection: ' . \$u->getConnectionName() . PHP_EOL;
echo 'Has Super Admin: ' . (\$u->hasRole('Super Admin') ? 'YES' : 'NO') . PHP_EOL;
"
```

Then test login with `test@mapservices.in` / `Test@123`.

---

## 🧪 Diagnostic Script

Run this comprehensive diagnostic:

```bash
#!/bin/bash
echo "=== 403 Diagnostic ==="

echo "1. Check User model connection:"
sudo docker exec map-hms-app grep "protected \$connection" /var/www/html/app/Models/User.php

echo -e "\n2. Check if OPcache is enabled:"
sudo docker exec map-hms-app php -r "echo opcache_get_status() ? 'ENABLED' : 'DISABLED';"

echo -e "\n3. Check PHP-FPM processes:"
sudo docker exec map-hms-app ps aux | grep php

echo -e "\n4. Check file modification time:"
sudo docker exec map-hms-app stat /var/www/html/app/Models/User.php | grep Modify

echo -e "\n5. Test role loading:"
sudo docker exec map-hms-app php artisan tinker --execute="
\$u = \\App\\Models\\User::where('email','admin@mapservices.in')->first();
echo 'Connection: ' . \$u->getConnectionName() . PHP_EOL;
echo 'Has Role: ' . (\$u->hasRole('Super Admin') ? 'YES' : 'NO') . PHP_EOL;
"

echo -e "\n6. Check cache files:"
sudo docker exec map-hms-app ls -lh /var/www/html/bootstrap/cache/

echo -e "\n7. Test canAccessPanel:"
sudo docker exec map-hms-app php artisan tinker --execute="
\$u = \\App\\Models\\User::where('email','admin@mapservices.in')->first();
\$panel = \\Filament\\Facades\\Filament::getPanel('admin');
echo 'canAccessPanel: ' . (\$u->canAccessPanel(\$panel) ? 'YES' : 'NO') . PHP_EOL;
"
```

---

## 💡 Alternative Approach: Bypass Filament Authorization Temporarily

If all else fails, temporarily bypass Filament's authorization to confirm the app works:

```php
// In AdminPanelProvider.php, add:
->authMiddleware([
    // Authenticate::class,  // ← Comment this out temporarily
])
```

If this fixes the 403, we know for certain it's Filament's Authenticate middleware causing the issue.

---

## 📊 Current Status

| Component | Status | Notes |
|-----------|--------|-------|
| User Model Connection | ✅ Fixed | `protected $connection = null;` |
| Role Loading (Tinker) | ✅ Works | `hasRole('Super Admin')` = `true` |
| canAccessPanel (Tinker) | ✅ Works | Returns `true` |
| SuperAdminAccess Middleware | ⚠️ Disabled | Still 403 |
| viewFilament Gate | ⚠️ Returns true | Still 403 |
| Web Request | ❌ 403 Error | After successful login |
| canAccessPanel Logs | ❌ Not Called | Method never executes |

---

## 🎯 Next Steps

1. **Run the diagnostic script** to gather more information
2. **Clear OPcache** aggressively
3. **Create a test user** and try logging in
4. **Temporarily disable Filament's Authenticate middleware** to isolate the issue
5. **Check Docker volume mounts** to ensure files are in the right place

---

## 🔄 Rollback Plan

If you need to revert all changes:

```bash
# Re-enable SuperAdminAccess middleware
sudo docker exec map-hms-app sed -i 's/\\/\\/ SuperAdminAccess::class,/SuperAdminAccess::class,/' /var/www/html/app/Providers/Filament/AdminPanelProvider.php

# Revert viewFilament gate
sudo docker exec map-hms-app sed -i 's/return true; \\/\\/ TEMP DEBUG//' /var/www/html/app/Providers/AuthServiceProvider.php

# Restart
sudo docker restart map-hms-app
```

---

## 📞 Escalation

This issue requires **direct server access** or **screen sharing** to:
1. Watch the actual request flow in real-time
2. Add breakpoints or xdebug
3. Verify file system state
4. Check if there are multiple codebases or symlinks

The fact that:
- Tinker works perfectly
- Web requests fail
- Middleware/gates disabled still fail
- No logs are generated

Suggests a **fundamental disconnect** between the tinker environment and the web request environment.

---

## ✅ Confirmed Working

- ✅ Database connection: `pgsql`
- ✅ Role assignment: User has "Super Admin" role
- ✅ Role loading: `hasRole('Super Admin')` returns `true` in tinker
- ✅ Panel access: `canAccessPanel()` returns `true` in tinker
- ✅ Login: Credentials work, session is created

## ❌ Not Working

- ❌ Web access after login: 403 Forbidden
- ❌ Authorization logs: Not being generated
- ❌ Middleware bypass: Doesn't help

**Conclusion: The issue is deeper than application code - likely OPcache, file sync, or Filament's internal auth flow.**


