<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

/*
|--------------------------------------------------------------------------
| Tenant Routes
|--------------------------------------------------------------------------
|
| These routes are loaded for each tenant's subdomain (e.g., jnu.yourapp.com)
| Middleware automatically initializes tenant context and switches to tenant database.
|
| Each tenant has their own isolated database - NO tenant_id filtering needed!
|
*/

// API Routes for Tenants (Subdomain access)
Route::middleware([
    'api',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
    'tenant.validate',
])->prefix('v1')->group(function () {
    
    // Health check
    Route::get('/healthz', function () {
        return response()->json([
            'status' => 'ok',
            'tenant' => tenant('code'),
            'timestamp' => now()->toISOString(),
        ]);
    });
    
    // All tenant-specific API routes
    require __DIR__.'/api/attendance.php';
    require __DIR__.'/api/auth.php';
    require __DIR__.'/api/gate.php';
    require __DIR__.'/api/laundry.php';
    require __DIR__.'/api/sports.php';
    require __DIR__.'/api/tickets.php';
    require __DIR__.'/api/outpass.php';

    // Dashboard - role-specific metrics
    Route::get('/dashboard', [App\Http\Controllers\Api\V1\DashboardController::class, 'index']);
    require __DIR__.'/api/stepup.php';
    require __DIR__.'/api/onboarding.php';
    require __DIR__.'/api/notices.php';
    require __DIR__.'/modules/attendance_v2.php';
    require __DIR__.'/api/rector.php';
    
    // Student-facing API routes
    require __DIR__.'/api/student.php';
    
    // Staff-facing API routes
    require __DIR__.'/api/warden.php';
    require __DIR__.'/api/supervisor.php';
    
    // Admin routes are still available per tenant
    // Each tenant has their own admins in their database
    require __DIR__.'/api/admin.php';
});

// Web Routes for Tenants (Campus Manager Panel via subdomain)
Route::middleware([
    'web',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {
    Route::get('/', function () {
        $tenant = tenant();
        return view('welcome', [
            'tenant_name' => $tenant->name,
            'tenant_code' => $tenant->code,
        ]);
    });
});
