# Manual 403 Diagnosis and Resolution

## Current Status
- ✅ Fixed `ValidateTenantAccess` middleware path matching (removed leading slashes)
- ❌ 403 error still persists after login
- ✅ User has Super Admin role with correct guard_name
- ✅ Authentication is working correctly

## Next Steps: Manual Diagnosis

Since the tenant middleware fix didn't resolve the issue, we need to check other potential causes. Please run these commands via SSH:

### 1. Check for viewFilament Gate Definition
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app grep -A 10 -B 5 'viewFilament' /var/www/html/app/Providers/AuthServiceProvider.php"
```

**What to look for**: Check if there's a `Gate::define('viewFilament', ...)` that might be blocking access.

### 2. Check Filament AccessPolicy
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app cat /var/www/html/app/Policies/Filament/AccessPolicy.php"
```

**What to look for**: Verify the `access()` method returns `true` for Super Admin.

### 3. Check AdminPanelProvider for Additional Middleware
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app cat /var/www/html/app/Providers/Filament/AdminPanelProvider.php"
```

**What to look for**: Check if there are any custom middleware in the `->authMiddleware([])` array.

### 4. Check for Global Middleware Applied to Web Routes
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app grep -A 30 'withMiddleware' /var/www/html/bootstrap/app.php"
```

**What to look for**: Check if there's any global middleware being applied that might cause 403.

### 5. Test Direct Panel Access via Tinker
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan tinker"
```

Then in tinker:
```php
$user = \App\Models\User::find(24);
$panel = app(\Filament\Panel::class);
$panel->id('admin');
$user->canAccessPanel($panel);
// Should return true

// Check if viewFilament gate exists and passes
Gate::allows('viewFilament', $user);
// Should return true or null (if gate doesn't exist)
```

### 6. Enable More Detailed Logging
Add this to `app/Http/Middleware/Audit403.php` (if it exists) or create a temporary middleware:

```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
sudo docker exec -it map-hms-app nano /var/www/html/app/Http/Middleware/Audit403.php
```

Update the `handle` method to log before the response:
```php
public function handle(Request $request, Closure $next): Response
{
    \Log::info('Request to: ' . $request->path(), [
        'user_id' => auth()->id(),
        'user_roles' => auth()->user()?->roles->pluck('name')->toArray(),
    ]);
    
    try {
        $response = $next($request);
        
        if ($response->getStatusCode() === 403) {
            \Log::error('403 Response', [
                'path' => $request->path(),
                'user_id' => auth()->id(),
                'user_roles' => auth()->user()?->roles->pluck('name')->toArray(),
                'response_content' => $response->getContent(),
            ]);
        }
        
        return $response;
    } catch (\Exception $e) {
        \Log::error('Exception in Audit403', [
            'message' => $e->getMessage(),
            'trace' => $e->getTraceAsString(),
        ]);
        throw $e;
    }
}
```

Then test login and check logs:
```bash
sudo docker exec map-hms-app tail -100 /var/www/html/storage/logs/laravel.log
```

## Potential Quick Fixes to Try

### Fix 1: Remove viewFilament Gate Check (if it exists)
If the `viewFilament` gate is causing issues, temporarily disable it:

```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
sudo docker exec -it map-hms-app nano /var/www/html/app/Providers/AuthServiceProvider.php
```

Comment out or modify the `viewFilament` gate:
```php
// Gate::define('viewFilament', [FilamentAccessPolicy::class, 'access']);
Gate::define('viewFilament', function ($user) {
    return true; // Temporarily allow all
});
```

Then:
```bash
sudo docker exec map-hms-app php artisan cache:clear
sudo docker exec map-hms-app php artisan config:clear
```

### Fix 2: Disable Filament Authorization Temporarily
In `app/Models/User.php`, modify `canAccessPanel`:

```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
sudo docker exec -it map-hms-app nano /var/www/html/app/Models/User.php
```

```php
public function canAccessPanel(Panel $panel): bool
{
    \Log::info('canAccessPanel called', [
        'panel_id' => $panel->getId(),
        'user_id' => $this->id,
        'user_roles' => $this->roles->pluck('name')->toArray(),
    ]);
    
    // Temporarily return true for debugging
    return true;
}
```

### Fix 3: Check Filament Panel Configuration
Ensure the admin panel doesn't have tenant requirements:

```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
sudo docker exec map-hms-app grep -A 5 'tenant(' /var/www/html/app/Providers/Filament/AdminPanelProvider.php
```

Should show: `->tenant(null)`

If it shows anything else, change it to:
```php
->tenant(null)
```

## What to Report Back

After running the diagnostic commands, please share:
1. Output from the `viewFilament` gate check
2. Output from the tinker test
3. Any relevant log entries showing 403 errors
4. Whether any of the quick fixes resolved the issue

This will help me identify the exact cause and provide the definitive solution.



