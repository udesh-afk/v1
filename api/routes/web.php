<?php

use Illuminate\Support\Facades\Route;
use Laravel\Horizon\Horizon;
use App\Http\Controllers\TestController;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

Route::get('/', function () {
    return view('welcome');
});

Route::middleware([
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {
    Route::prefix('campus-manager')->group(function () {
        Route::get('/', fn () => redirect()->route('filament.campus-manager.pages.dashboard', ['tenant' => tenant()]))->name('campus-manager.home');
    });

    Route::prefix('rector')->group(function () {
        Route::get('/', fn () => redirect()->route('filament.rector.pages.dashboard', ['tenant' => tenant()]))->name('rector.home');
    });

    Route::prefix('college-mgmt')->group(function () {
        Route::get('/', fn () => redirect()->route('filament.college-mgmt.pages.dashboard', ['tenant' => tenant()]))->name('college-mgmt.home');
    });
});

Route::get('/test', [TestController::class, 'index']);

// Demo landing page
Route::get('/demo', function () {
    return view('demo');
});

// Health check endpoint
Route::get('/healthz', function () {
    $checks = [];
    
    // Database check
    try {
        \DB::connection()->getPdo();
        \DB::select('SELECT 1');
        $checks['db'] = 'ok';
    } catch (\Exception $e) {
        $checks['db'] = 'failed';
    }
    
    // Cache check
    try {
        \Cache::put('healthz', 'ok', 5);
        $checks['cache'] = \Cache::get('healthz') === 'ok' ? 'ok' : 'failed';
    } catch (\Exception $e) {
        $checks['cache'] = 'failed';
    }
    
    // Queue check
    try {
        $queueConnection = config('queue.default');
        if ($queueConnection === 'sync') {
            $checks['queue'] = 'sync';
        } else {
            // Test queue connection
            \Queue::connection($queueConnection)->size('default');
            $checks['queue'] = 'ok';
        }
    } catch (\Exception $e) {
        $checks['queue'] = 'failed';
    }
    
    $healthy = $checks['db'] === 'ok' && $checks['cache'] === 'ok' && $checks['queue'] !== 'failed';
    
    // Get version information
    $gitSha = env('GIT_SHA');
    if (!$gitSha) {
        try {
            $gitSha = trim(exec('git --git-dir ' . base_path('.git') . ' log --pretty="%h" -n1 HEAD'));
        } catch (\Exception $e) {
            $gitSha = 'unknown';
        }
    }
    
    $version = [
        'app' => config('app.version', 'v1.0'),
        'git' => $gitSha,
    ];
    
    return response()->json([
        'ok' => $healthy,
        'checks' => $checks,
        'version' => $version,
        'time' => now()->toIso8601String(),
    ], $healthy ? 200 : 503);
})->name('healthz');

// Reports download route
Route::get('/admin/reports/download/{report}', function ($reportId) {
    $report = \DB::table('reports')->find($reportId);
    
    if (!$report || $report->tenant_id !== auth()->user()->tenant_id) {
        abort(404);
    }
    
    if ($report->status !== 'done' || !$report->storage_path) {
        abort(404);
    }
    
    return \Storage::download($report->storage_path);
})->middleware(['auth', 'web'])->name('admin.reports.download');

// Tenant Impersonation Routes (Super Admin only)
Route::middleware(['auth', 'web'])->prefix('admin')->group(function () {
    Route::get('/impersonate/{tenant}', [\App\Http\Controllers\Admin\TenantImpersonationController::class, 'start'])
        ->middleware('can:impersonate,tenant')
        ->name('admin.impersonate');
    
    Route::get('/stop-impersonation', [\App\Http\Controllers\Admin\TenantImpersonationController::class, 'stop'])
        ->name('admin.stop-impersonation');
});

// Protect Horizon with Super Admin role
Horizon::auth(function ($request) {
    // Allow access in testing environment
    if (app()->environment('testing')) {
        return true;
    }
    
    // Require authentication and Super Admin role
    return auth()->check() && auth()->user()->hasRole('Super Admin');
});
