# 🎯 Next Steps: Complete Database-Per-Tenant Migration

## 📊 Current Status: Phase 1 Complete (40%)

✅ **Foundation is solid!** You can continue development now or complete the migration.

---

## 🚀 Two Paths Forward

### Path A: Continue Development (Recommended)

**You can build features RIGHT NOW while migration completes in background!**

#### Development Guidelines:
1. **New tables** - Don't add `tenant_id` column
2. **New migrations** - Put in `database/migrations/tenant/`
3. **New models** - Don't use `TenantScoped` trait
4. **Queries** - No need to filter by `tenant_id`

#### Example:
```php
// ✅ Correct way for new feature
Schema::create('events', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->dateTime('starts_at');
    // NO tenant_id!
    $table->timestamps();
});
```

#### What to Avoid:
```php
// ❌ Don't do this anymore
Schema::create('events', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained(); // ❌ Not needed!
    $table->string('name');
});
```

**Complete remaining migration when convenient** (Phases 2-4 below)

---

### Path B: Complete Migration Now (~5-8 hours)

**Finish all phases to fully activate database-per-tenant.**

---

## 📋 Phase 2: Update Models & Migrations (~2-3 hours)

### Step 1: Update Models (30-60 minutes)

**Remove `tenant_id` from these models:**

```bash
# Campus
# Hostel
# Student
# Room, RoomBed, RoomAllocation, RoomBlock
# OutPass, OutPassHistory
# GateEntry, GateDevice, GuestVisit
# AttendanceSession
# Ticket, TicketComment
# Notice, LaundryRequest, SportsBooking
# Payment, Report
# ... (~30 models total)
```

**For each model:**

```php
// BEFORE:
class Campus extends Model
{
    use TenantScoped;  // ❌ Remove this
    
    protected $fillable = [
        'tenant_id',  // ❌ Remove this
        'code',
        'name',
    ];
}

// AFTER:
class Campus extends Model
{
    // No TenantScoped trait needed!
    
    protected $fillable = [
        'code',
        'name',
    ];
}
```

**Quick command to help:**
```bash
# Search for models with tenant_id
cd /Users/paragmasteh/Downloads/MAP/api
grep -r "tenant_id" app/Models/ --include="*.php"
```

---

### Step 2: Move Migrations (1-2 hours)

**Copy 58 migrations** from `database/migrations/` to `database/migrations/tenant/`

**For each migration:**

1. Copy file
2. Remove `tenant_id` lines
3. Update indexes
4. Add comment

**Example:**

```php
// BEFORE: database/migrations/2025_09_26_202626_create_campuses_table.php
Schema::create('campuses', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();  // ❌ Remove
    $table->string('code');
    $table->string('name');
    $table->timestamps();
    
    $table->unique(['tenant_id', 'code']);  // ❌ Remove tenant_id
});

// AFTER: database/migrations/tenant/2025_09_26_202626_create_campuses_table.php
Schema::create('campuses', function (Blueprint $table) {
    $table->id();
    // NO tenant_id - automatic isolation by database!
    $table->string('code');
    $table->string('name');
    $table->timestamps();
    
    $table->unique('code');  // ✅ Just code is unique per tenant DB
});
```

**See `MIGRATION_SPLIT_GUIDE.md` for complete list of migrations to move.**

**Quick script to help:**
```bash
# List all migrations that need tenant_id removed
cd /Users/paragmasteh/Downloads/MAP/api
grep -l "tenant_id" database/migrations/*.php
```

---

## 📋 Phase 3: Commands & Routing (~1-2 hours)

### Step 1: Create Tenant Provisioning Command (30 minutes)

**File:** `app/Console/Commands/TenantCreateCommand.php`

```php
<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Tenant;

class TenantCreateCommand extends Command
{
    protected $signature = 'tenant:create {code} {name} {--addons=}';
    protected $description = 'Create a new tenant with subdomain';

    public function handle()
    {
        $code = $this->argument('code');
        $name = $this->argument('name');
        
        $tenant = Tenant::create([
            'code' => $code,
            'name' => $name,
            'addon_security' => str_contains($this->option('addons'), 'security'),
            'addon_sports' => str_contains($this->option('addons'), 'sports'),
            'addon_laundry' => str_contains($this->option('addons'), 'laundry'),
        ]);
        
        $tenant->domains()->create([
            'domain' => "{$code}.localhost",
        ]);
        
        $this->info("✅ Tenant created: {$name}");
        $this->info("   UUID: {$tenant->id}");
        $this->info("   Subdomain: {$code}.localhost");
        $this->info("   Database: database/tenants/tenant_{$tenant->id}.sqlite");
        
        return 0;
    }
}
```

**Register command in** `app/Console/Kernel.php` or let Laravel auto-discover.

---

### Step 2: Setup Tenant Routes (30 minutes)

**Update:** `routes/tenant.php`

```php
<?php

use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

// All tenant-specific API routes
Route::middleware([
    'api',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->prefix('v1')->group(function () {
    
    // Auth routes
    Route::post('/auth/login', [\App\Http\Controllers\Api\V1\AuthController::class, 'login']);
    Route::post('/auth/verify-otp', [\App\Http\Controllers\Api\V1\AuthController::class, 'verifyOtp']);
    
    // Protected routes
    Route::middleware('auth:sanctum')->group(function () {
        
        // Students
        Route::apiResource('students', \App\Http\Controllers\Api\V1\StudentController::class);
        
        // OutPasses
        Route::apiResource('outpasses', \App\Http\Controllers\Api\V1\OutPassController::class);
        
        // Gate
        Route::apiResource('gate-entries', \App\Http\Controllers\Api\V1\GateEntryController::class);
        
        // ... copy all other API routes here
        
    });
});
```

**Update:** `routes/api.php` (Keep only central routes)

```php
<?php

use Illuminate\Support\Facades\Route;

// Central API routes (Super Admin only)
Route::prefix('v1/admin')->middleware(['auth:sanctum', 'super-admin'])->group(function () {
    
    // Tenant management
    Route::get('/tenants', [\App\Http\Controllers\Api\V1\Admin\TenantController::class, 'index']);
    Route::post('/tenants', [\App\Http\Controllers\Api\V1\Admin\TenantController::class, 'store']);
    
});
```

---

## 📋 Phase 4: Testing (~2-3 hours)

### Step 1: Run Migrations

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Clear caches
php artisan config:clear
php artisan cache:clear

# Run central database migrations
php artisan migrate

# Verify central tables created
php artisan tinker
DB::table('tenants')->count();  # Should be 0 initially
exit
```

---

### Step 2: Create Test Tenant

```bash
# Create tenant
php artisan tenant:create test "Test University" --addons=security,sports

# Verify tenant created
php artisan tinker
\App\Models\Tenant::first();
exit

# Check tenant database file created
ls database/tenants/
# Should see: tenant_{uuid}.sqlite
```

---

### Step 3: Run Tenant Migrations

```bash
# Run migrations on ALL tenant databases
php artisan tenants:migrate

# Or on specific tenant
php artisan tenants:migrate --tenants={uuid}
```

---

### Step 4: Seed Tenant Data

```bash
php artisan tinker

# Get tenant
$tenant = \App\Models\Tenant::first();

# Switch to tenant context
$tenant->run(function() {
    // Create test user in tenant database
    $user = \App\Models\User::create([
        'phone' => '+911234567890',
        'name' => 'Test User',
        'email' => 'test@example.com',
        'kind' => 'Student',
    ]);
    
    echo "Created user: {$user->name}\n";
    echo "Users in tenant DB: " . \App\Models\User::count();
});

exit
```

---

### Step 5: Test Subdomain Access

**Update `/etc/hosts`:**
```bash
echo "127.0.0.1 test.localhost" | sudo tee -a /etc/hosts
```

**Test API:**
```bash
# Test tenant subdomain
curl -H "Host: test.localhost" http://localhost:8000/v1/students

# Should initialize tenancy and query tenant database
```

**Test in browser:**
```
http://test.localhost:8000/v1/students
```

---

### Step 6: Verify Isolation

```bash
php artisan tinker

// Create 2 tenants
$tenant1 = \App\Models\Tenant::create([
    'code' => 'jnu',
    'name' => 'JNU',
]);
$tenant1->domains()->create(['domain' => 'jnu.localhost']);

$tenant2 = \App\Models\Tenant::create([
    'code' => 'du',
    'name' => 'DU',
]);
$tenant2->domains()->create(['domain' => 'du.localhost']);

// Run migrations on both
php artisan tenants:migrate

// Add user to tenant 1
$tenant1->run(function() {
    \App\Models\User::create([
        'phone' => '+911111111111',
        'name' => 'JNU Student',
        'kind' => 'Student',
    ]);
});

// Add user to tenant 2
$tenant2->run(function() {
    \App\Models\User::create([
        'phone' => '+912222222222',
        'name' => 'DU Student',
        'kind' => 'Student',
    ]);
});

// Verify isolation
$tenant1->run(function() {
    echo "Tenant 1 users: " . \App\Models\User::count() . "\n";  // Should be 1
});

$tenant2->run(function() {
    echo "Tenant 2 users: " . \App\Models\User::count() . "\n";  // Should be 1
});

exit
```

✅ **If each tenant sees only 1 user, isolation is working!**

---

## ✅ Verification Checklist

- [ ] Central database has `tenants` and `domains` tables
- [ ] Tenant database files exist in `database/tenants/`
- [ ] Tenant databases have all business tables (without tenant_id)
- [ ] Can create tenant via command
- [ ] Subdomain routing works
- [ ] Tenant queries return isolated data
- [ ] Two tenants can't see each other's data
- [ ] Filament panels load correctly
- [ ] API endpoints work on tenant subdomains
- [ ] Mobile app can access tenant APIs

---

## 🆘 Troubleshooting

### Issue: Tenant database not created
```bash
# Check tenancy config
php artisan tinker
config('tenancy.database.managers');

# Manually trigger database creation
$tenant = \App\Models\Tenant::first();
event(new \Stancl\Tenancy\Events\TenantCreated($tenant));
```

### Issue: Migrations fail on tenant database
```bash
# Check migration path
php artisan tinker
app(\App\Providers\TenancyServiceProvider::class)->configureTenantMigrations();

# Run with verbose output
php artisan tenants:migrate --tenants={uuid} -vvv
```

### Issue: Subdomain not resolving
```bash
# Check /etc/hosts
cat /etc/hosts | grep localhost

# Check tenant domains
php artisan tinker
\App\Models\Tenant::with('domains')->get();
```

### Issue: "tenant_id column not found"
- **Cause:** Model still has `tenant_id` in fillable
- **Fix:** Remove from model's `$fillable` array

### Issue: Cross-tenant data visible
- **Cause:** Not running in tenant context
- **Fix:** Ensure `InitializeTenancyByDomain` middleware active

---

## 📚 Additional Resources

### Files to Reference:
- `TENANCY_QUICK_START.md` - Quick reference guide
- `TENANCY_MIGRATION_STATUS.md` - Complete roadmap
- `MIGRATION_SPLIT_GUIDE.md` - Which migrations go where
- `TENANCY_IMPLEMENTATION_SUMMARY.md` - Full technical details

### stancl/tenancy Docs:
- https://tenancyforlaravel.com/docs/v3/
- https://tenancyforlaravel.com/docs/v3/console-commands/
- https://tenancyforlaravel.com/docs/v3/tenant-migrations/

---

## 🎯 Summary

### Completed (Phase 1):
- ✅ Package installed & configured
- ✅ Tenant models created
- ✅ Database structure setup
- ✅ Migration infrastructure ready
- ✅ Documentation complete

### Next (Choose your path):

**Path A (Continue Development):**
- Keep building features
- Avoid `tenant_id` in new tables
- Complete migration later

**Path B (Complete Migration):**
- Phase 2: Update models & migrations (2-3 hours)
- Phase 3: Commands & routing (1-2 hours)
- Phase 4: Testing (2-3 hours)
- **Total: 5-8 hours**

---

## 💬 Get Help

**To continue, just say:**
- "Complete Phase 2 - update all models"
- "Move migrations to tenant directory"
- "Create provisioning commands"
- "Test tenancy setup"
- "I'm stuck on [specific issue]"

---

**You're 40% done! Great progress! 🎉**

Choose your path and let's complete this migration! 🚀

