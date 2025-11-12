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

// Central Health check (admin domain)
Route::get('/v1/healthz', function () {
    return response()->json([
        'status' => 'ok',
        'context' => 'central',
        'timestamp' => now()->toISOString(),
    ]);
});

// Resolve tenancy middleware only if package provides it (tests disable tenancy)
$preventAccessFromTenantDomains = class_exists(\Stancl\Tenancy\Middleware\PreventAccessFromTenantDomains::class)
    ? \Stancl\Tenancy\Middleware\PreventAccessFromTenantDomains::class
    : null;

// Tenant onboarding routes (Super Admin only)
Route::prefix('v1/tenants')->middleware(array_values(array_filter([
    'api',
    $preventAccessFromTenantDomains,
    'auth:sanctum',
    \App\Http\Middleware\IdempotencyMiddleware::class,
])))->group(function () {
    Route::post('/', [App\Http\Controllers\Api\V1\TenantOnboardingController::class, 'store']);
    Route::put('/{tenant}/wizard', [App\Http\Controllers\Api\V1\TenantOnboardingController::class, 'updateWizard']);
    Route::post('/{tenant}/activate', [App\Http\Controllers\Api\V1\TenantOnboardingController::class, 'activate']);
    Route::get('/', [App\Http\Controllers\Api\V1\TenantOnboardingController::class, 'index'])->withoutMiddleware([\App\Http\Middleware\IdempotencyMiddleware::class]);
});

// Tenant listing for mobile app
Route::get('/v1/tenants', [App\Http\Controllers\Api\V1\TenantController::class, 'index']);

// Upload routes (Super Admin only)
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/v1/uploads/presigned', [App\Http\Controllers\Api\V1\UploadController::class, 'presigned']);
});

// Super Admin Routes (Central Database)
Route::prefix('v1/super-admin')->middleware(array_values(array_filter([
    'api',
    $preventAccessFromTenantDomains,
    // Add auth middleware when ready
])))->group(function () {
    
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

// Mobile API routes (bypass tenancy for mobile app)
// These routes require X-Tenant-Code header and manually initialize tenancy + RLS
Route::prefix('v1/mobile')->group(function () {
    Route::post('/auth/send-otp', function (\Illuminate\Http\Request $request) {
        // Require tenant code header - no default fallback
        $tenantCode = $request->header('X-Tenant-Code');
        if (!$tenantCode) {
            return response()->json([
                'errors' => [
                    'status' => 400,
                    'code' => 'MISSING_TENANT_CODE',
                    'title' => 'Tenant Code Required',
                    'detail' => 'X-Tenant-Code header is required for mobile API requests.',
                ],
            ], 400);
        }
        
        $tenant = \App\Models\Tenant::where('code', $tenantCode)->first();
        
        if (!$tenant) {
            return response()->json([
                'errors' => [
                    'status' => 404,
                    'code' => 'TENANT_NOT_FOUND',
                    'title' => 'Invalid Tenant',
                    'detail' => 'The specified tenant code does not exist.',
                ],
            ], 404);
        }
        
        // Check tenant status before allowing access
        if (!$tenant->canAccess()) {
            return response()->json([
                'errors' => [
                    'status' => 403,
                    'code' => 'TENANT_SUSPENDED',
                    'title' => 'Access Suspended',
                    'detail' => 'Your institution\'s access has been suspended. Please contact support.',
                    'tenant_status' => $tenant->status,
                ],
            ], 403);
        }
        
        // Initialize tenancy and set PostgreSQL session variable for RLS
        tenancy()->initialize($tenant);
        \App\Http\Middleware\SetPostgresSessionTenant::setTenantSessionVariable($tenant->id);
        
        try {
            // Call the actual auth controller
            $controller = new \App\Http\Controllers\Api\V1\AuthController();
            return $controller->sendOtp($request);
        } finally {
            // Always cleanup: clear RLS session variable and end tenancy
            \App\Http\Middleware\SetPostgresSessionTenant::clearTenantSessionVariable();
            tenancy()->end();
        }
    });
    
    Route::post('/auth/verify-otp', function (\Illuminate\Http\Request $request) {
        // Require tenant code header - no default fallback
        $tenantCode = $request->header('X-Tenant-Code');
        if (!$tenantCode) {
            return response()->json([
                'errors' => [
                    'status' => 400,
                    'code' => 'MISSING_TENANT_CODE',
                    'title' => 'Tenant Code Required',
                    'detail' => 'X-Tenant-Code header is required for mobile API requests.',
                ],
            ], 400);
        }
        
        $tenant = \App\Models\Tenant::where('code', $tenantCode)->first();
        
        if (!$tenant) {
            return response()->json([
                'errors' => [
                    'status' => 404,
                    'code' => 'TENANT_NOT_FOUND',
                    'title' => 'Invalid Tenant',
                    'detail' => 'The specified tenant code does not exist.',
                ],
            ], 404);
        }
        
        // Check tenant status before allowing access
        if (!$tenant->canAccess()) {
            return response()->json([
                'errors' => [
                    'status' => 403,
                    'code' => 'TENANT_SUSPENDED',
                    'title' => 'Access Suspended',
                    'detail' => 'Your institution\'s access has been suspended. Please contact support.',
                    'tenant_status' => $tenant->status,
                ],
            ], 403);
        }
        
        // Initialize tenancy and set PostgreSQL session variable for RLS
        tenancy()->initialize($tenant);
        \App\Http\Middleware\SetPostgresSessionTenant::setTenantSessionVariable($tenant->id);
        
        try {
            // Call the actual auth controller
            $controller = new \App\Http\Controllers\Api\V1\AuthController();
            return $controller->verifyOtp($request);
        } finally {
            // Always cleanup: clear RLS session variable and end tenancy
            \App\Http\Middleware\SetPostgresSessionTenant::clearTenantSessionVariable();
            tenancy()->end();
        }
    });
    
    Route::get('/healthz', function () {
        $tenant = \App\Models\Tenant::first();
        return response()->json([
            'status' => 'ok',
            'tenant' => $tenant ? $tenant->code : 'none',
            'timestamp' => now()->toISOString(),
        ]);
    });
    
    // Step-up OTP routes
    Route::post('/stepup-otp/request', [App\Http\Controllers\Api\V1\StepUpOtpController::class, 'request']);
    Route::post('/stepup-otp/verify', [App\Http\Controllers\Api\V1\StepUpOtpController::class, 'verify']);
    Route::get('/stepup-otp/status', [App\Http\Controllers\Api\V1\StepUpOtpController::class, 'status']);
    
    // Gate Pass routes
    Route::post('/gate-pass/verify', [App\Http\Controllers\Api\V1\GatePassController::class, 'verify']);
    Route::post('/gate-pass/scan', [App\Http\Controllers\Api\V1\GatePassController::class, 'scan']);
    Route::get('/gate-pass/stats', [App\Http\Controllers\Api\V1\GatePassController::class, 'stats']);
    
    // Feature Flags routes
    Route::get('/tenant/feature-flags', [App\Http\Controllers\Api\V1\FeatureFlagsController::class, 'index']);
    Route::post('/tenant/feature-flags', [App\Http\Controllers\Api\V1\FeatureFlagsController::class, 'update']);
    Route::get('/tenant/feature-flags/defaults', [App\Http\Controllers\Api\V1\FeatureFlagsController::class, 'defaults']);
    Route::post('/tenant/feature-flags/initialize', [App\Http\Controllers\Api\V1\FeatureFlagsController::class, 'initialize']);
    
    // Offline Sync routes
    Route::post('/offline/sync', [App\Http\Controllers\Api\V1\OfflineSyncController::class, 'sync']);
    Route::get('/offline/status', [App\Http\Controllers\Api\V1\OfflineSyncController::class, 'status']);
    Route::post('/offline/process', [App\Http\Controllers\Api\V1\OfflineSyncController::class, 'process']);
});

// NOTE: All tenant-specific API routes have moved to routes/tenant.php
// Access them via tenant subdomains: https://{tenant}.yourapp.com/v1/...

// Dev-only stubs for Rector APIs to satisfy E2E when tenant routes are not yet implemented
Route::prefix('v1/rector')->group(function () {
    Route::get('/dashboard', [App\Http\Controllers\Api\V1\RectorDashboardController::class, 'dashboard'])
        ->name('api.rector.dashboard');
    Route::get('/approvals', [App\Http\Controllers\Api\V1\RectorDashboardController::class, 'approvals'])
        ->name('api.rector.approvals');
    Route::get('/incidents', [App\Http\Controllers\Api\V1\RectorDashboardController::class, 'incidents'])
        ->name('api.rector.incidents');
    Route::get('/hostels/health', [App\Http\Controllers\Api\V1\RectorDashboardController::class, 'hostelsHealth'])
        ->name('api.rector.hostels.health');
    Route::get('/analytics', [App\Http\Controllers\Api\V1\RectorDashboardController::class, 'analytics'])
        ->name('api.rector.analytics');
});
