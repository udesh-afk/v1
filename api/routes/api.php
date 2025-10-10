<?php

/*
|--------------------------------------------------------------------------
| Central API Routes (Super Admin Only)
|--------------------------------------------------------------------------
|
| These routes run on the CENTRAL database (not tenant databases).
| Used for Super Admin operations like tenant management.
|
| Tenant-specific routes have been moved to routes/tenant.php
| and are accessed via subdomains (e.g., jnu.yourapp.com/v1/...)
|
*/

use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware\PreventAccessFromTenantDomains;

// Central Health check (admin domain)
Route::get('/v1/healthz', function () {
    return response()->json([
        'status' => 'ok',
        'context' => 'central',
        'timestamp' => now()->toISOString(),
    ]);
});

// Upload routes (Super Admin only)
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/v1/uploads/presigned', [App\Http\Controllers\Api\V1\UploadController::class, 'presigned']);
});

// Super Admin Routes (Central Database)
Route::prefix('v1/super-admin')->middleware([
    'api',
    PreventAccessFromTenantDomains::class,
    // Add auth middleware when ready
])->group(function () {
    
    // Tenant Management
    Route::get('/tenants', function () {
        return \App\Models\Tenant::with('domains')->get();
    });
    
    Route::post('/tenants', function (\Illuminate\Http\Request $request) {
        $validated = $request->validate([
            'code' => 'required|string|unique:tenants,code',
            'name' => 'required|string',
            'addon_security' => 'boolean',
            'addon_sports' => 'boolean',
            'addon_laundry' => 'boolean',
        ]);
        
        $tenant = \App\Models\Tenant::create($validated);
        $tenant->domains()->create([
            'domain' => $validated['code'] . '.localhost',
        ]);
        
        return response()->json($tenant->load('domains'), 201);
    });
    
    // More super admin routes...
});

// NOTE: All tenant-specific API routes have moved to routes/tenant.php
// Access them via tenant subdomains: https://{tenant}.yourapp.com/v1/...
