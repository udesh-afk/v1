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
| Middleware automatically initializes tenant context and sets PostgreSQL session
| variable for Row Level Security (RLS) policies.
|
| All tenant data is in single shared database with tenant_id scoping.
|
*/

// API Routes for Tenants (Subdomain access)
Route::middleware([
    'api',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
    \App\Http\Middleware\SetPostgresSessionTenant::class, // Set PostgreSQL session variable for RLS
    'tenant.validate',
])->prefix('api/v1')->group(function () {
    
    // Health check
    Route::get('/healthz', function () {
        return response()->json([
            'status' => 'ok',
            'tenant' => tenant('code'),
            'timestamp' => now()->toISOString(),
        ]);
    });
    
    // Demo session endpoints (for client demonstrations)
    Route::prefix('demo')->group(function () {
        Route::get('/nonce', [App\Http\Controllers\Api\V1\DemoSessionController::class, 'nonce']);
        Route::post('/session', [App\Http\Controllers\Api\V1\DemoSessionController::class, 'issue'])
            ->middleware('throttle:20,1'); // Rate limit: 20 requests per minute
    });
    
    // All tenant-specific API routes
    require __DIR__.'/api/attendance.php';
    require __DIR__.'/api/auth.php';
    require __DIR__.'/api/gate.php';
    require __DIR__.'/api/laundry.php';
    require __DIR__.'/api/sports.php';
    require __DIR__.'/api/tickets.php';
    require __DIR__.'/api/outpass.php';
    require __DIR__.'/api/notifications.php';

    // Dashboard - role-specific metrics (requires authentication)
    Route::middleware('auth:sanctum')->get('/dashboard', [App\Http\Controllers\Api\V1\DashboardController::class, 'index']);
    require __DIR__.'/api/stepup.php';
    require __DIR__.'/api/onboarding.php';
    require __DIR__.'/api/notices.php';
    require __DIR__.'/modules/attendance_v2.php';
    require __DIR__.'/api/rector.php';
    
    // Audit & PII Reveal
    Route::prefix('audit')->middleware(['auth:sanctum'])->group(function () {
        Route::post('/pii/reveal', [App\Http\Controllers\Api\V1\AuditController::class, 'revealPii'])
            ->name('api.audit.pii.reveal');
        Route::get('/pii/logs', [App\Http\Controllers\Api\V1\AuditController::class, 'getPiiLogs'])
            ->name('api.audit.pii.logs');
    });
    
    // Student-facing API routes
    require __DIR__.'/api/student.php';
    
    // Staff-facing API routes
    require __DIR__.'/api/warden.php';
    require __DIR__.'/api/supervisor.php';
    
    // Security and Visitor Management
    Route::prefix('security')->group(function () {
        Route::apiResource('incidents', App\Http\Controllers\Api\V1\Staff\SecurityIncidentController::class);
        Route::post('incidents/{incident}/assign', [App\Http\Controllers\Api\V1\Staff\SecurityIncidentController::class, 'assign']);
        Route::post('incidents/{incident}/close', [App\Http\Controllers\Api\V1\Staff\SecurityIncidentController::class, 'close']);
        Route::get('incidents/dashboard/stats', [App\Http\Controllers\Api\V1\Staff\SecurityIncidentController::class, 'dashboard']);
    });
    
    Route::prefix('visitors')->group(function () {
        Route::apiResource('visitors', App\Http\Controllers\Api\V1\Staff\VisitorController::class);
        Route::post('visitors/{visitor}/allow', [App\Http\Controllers\Api\V1\Staff\VisitorController::class, 'allow']);
        Route::post('visitors/{visitor}/deny', [App\Http\Controllers\Api\V1\Staff\VisitorController::class, 'deny']);
        Route::post('visitors/{visitor}/exit', [App\Http\Controllers\Api\V1\Staff\VisitorController::class, 'exit']);
        Route::get('visitors/today/list', [App\Http\Controllers\Api\V1\Staff\VisitorController::class, 'today']);
        Route::get('visitors/statistics', [App\Http\Controllers\Api\V1\Staff\VisitorController::class, 'statistics']);
    });
    
    // Ticket Management
    Route::prefix('tickets')->group(function () {
        Route::apiResource('tickets', App\Http\Controllers\Api\V1\Staff\TicketController::class);
        Route::post('tickets/{ticket}/assign', [App\Http\Controllers\Api\V1\Staff\TicketController::class, 'assign']);
        Route::post('tickets/{ticket}/comments', [App\Http\Controllers\Api\V1\Staff\TicketController::class, 'addComment']);
        Route::get('tickets/dashboard/stats', [App\Http\Controllers\Api\V1\Staff\TicketController::class, 'dashboard']);
    });
    
    // Offline queue sync (Guard + Warden)
    require __DIR__.'/api/offline.php';
    
    // Admin routes are available per tenant
    // All tenant admins are in single shared database with tenant_id scoping
    require __DIR__.'/api/admin.php';
});

// Web Routes for Tenants (Campus Manager Panel via subdomain)
Route::middleware([
    'web',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
    \App\Http\Middleware\SetPostgresSessionTenant::class, // Set PostgreSQL session variable for RLS
])->group(function () {
    Route::get('/', function () {
        $tenant = tenant();
        return view('welcome', [
            'tenant_name' => $tenant->name,
            'tenant_code' => $tenant->code,
        ]);
    });
});
