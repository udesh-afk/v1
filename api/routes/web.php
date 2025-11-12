<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Auth;
use Laravel\Horizon\Horizon;
use App\Http\Controllers\TestController;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

// Root route - handle admin domain redirect here
// Registered first to take precedence over Filament routes
Route::get('/', function () {
    try {
        $host = request()->getHost();
        
        // Check if admin domain
        if (str_contains(strtolower($host), 'admin.mapservices.in') || 
            str_contains(strtolower($host), 'admin.localhost')) {
            // Redirect admin domain to login
            return redirect('/admin/login', 302);
        }
        
        // For non-admin domains, show welcome page
        return view('welcome');
    } catch (\Exception $e) {
        // If anything fails, try redirect anyway for admin domain
        if (str_contains(strtolower(request()->getHost() ?? ''), 'admin')) {
            return redirect('/admin/login', 302);
        }
        return response('Error', 500);
    }
})->middleware('web');


Route::middleware([
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {
    Route::prefix('rector')->group(function () {
        Route::get('/', function () {
            $user = Auth::user();

            if ($user && $user->hasRole('Rector')) {
                return redirect()->route('filament.rector.pages.dashboard');
            }

            if ($user) {
                Auth::logout();
                request()->session()->invalidate();
                request()->session()->regenerateToken();
            }

            return redirect()->route('filament.rector.auth.login');
        })->name('rector.home');
    });

    Route::prefix('college-mgmt')->group(function () {
        Route::get('/dashboard', function () {
            $user = Auth::user();

            if ($user && $user->hasRole('College Management')) {
                // Let Filament handle the dashboard
                return redirect()->route('filament.college-mgmt.pages.dashboard');
            }

            return redirect()->route('filament.college-mgmt.auth.login');
        })->name('filament.college-mgmt.pages.dashboard');

        Route::get('/', function () {
            $user = Auth::user();

            if ($user && $user->hasRole('College Management')) {
                // User is authenticated and has the right role, let Filament handle the dashboard
                return redirect()->route('filament.college-mgmt.pages.dashboard');
            }

            if ($user) {
                Auth::logout();
                request()->session()->invalidate();
                request()->session()->regenerateToken();
            }

            return redirect()->route('filament.college-mgmt.auth.login');
        })->name('college-mgmt.home');
    });
});

Route::get('/test', [TestController::class, 'index']);

// Demo landing page
Route::get('/demo', function () {
    return view('demo');
});

// Local-only SSO shim for panel tests
if (app()->environment('local')) {
    Route::get('/_dev/sso/{panel}/{tenant}', function (string $panel, string $tenantKey) {
        $map = [
            'campus-manager' => 'cm1@stxaviers.edu',
            'rector' => 'rector@stxaviers.edu',
            'college-mgmt' => 'admin1@stxaviers.edu',
        ];
        $email = $map[$panel] ?? null;
        if (!$email) abort(404);

        $tenantModel = null;
        if (class_exists('Stancl\\Tenancy\\Database\\Models\\Tenant')) {
            $T = \Stancl\Tenancy\Database\Models\Tenant::query();
            $tenantModel = $T->find($tenantKey);
            if (!$tenantModel) {
                // try by data->code or data->slug
                $tenantModel = $T->where('data->code', $tenantKey)->orWhere('data->slug', $tenantKey)->first();
            }
            if (!$tenantModel) {
                // try by domain name without port
                $tenantModel = $T->whereHas('domains', function ($q) use ($tenantKey) {
                    $q->where('domain', 'like', "%$tenantKey%");
                })->first();
            }
        }
        if (!$tenantModel) abort(404, 'Tenant not found');

        // Initialize tenancy for the given tenant
        if (class_exists('Stancl\\Tenancy\\Facades\\Tenancy')) {
            \Stancl\Tenancy\Facades\Tenancy::initialize($tenantModel);
        }

        $user = \App\Models\User::where('email', $email)->first();
        if (!$user) abort(404);

        // Persist tenant for subsequent requests via dev middleware
        session(['dev_tenant_id' => $tenantModel->id]);

        // Login via the panel's Filament guard/context
        $panelInstance = \Filament\Facades\Filament::getPanel($panel);
        if (!$panelInstance) {
            abort(404, 'Panel not found');
        }
        $guard = $panelInstance->getAuthGuard() ?? 'web';
        auth($guard)->login($user);
        \Filament\Facades\Filament::setCurrentPanel($panelInstance);
        session()->migrate(true);

        // Redirect to panel root on current domain while tenancy is active
        return redirect("/{$panel}");
    })->name('dev.sso');

    Route::get('/_dev/logs/tail', function () {
        $path = storage_path('logs/laravel.log');
        if (!file_exists($path)) {
            return response('no log file', 200, ['Content-Type' => 'text/plain; charset=utf-8']);
        }
        $lines = (int) request('lines', 300);
        $content = file_get_contents($path);
        $tail = substr($content, -20000);
        $parts = explode("\n", $tail);
        $tailLines = array_slice($parts, -$lines);
        return response(implode("\n", $tailLines), 200, ['Content-Type' => 'text/plain; charset=utf-8']);
    })->name('dev.logs.tail');

    Route::get('/_dev/tenant/resolve/{key}', function (string $key) {
        $T = \App\Models\Tenant::query();
        $tenant = $T->where('id', $key)
            ->orWhere('code', $key)
            ->orWhere('data->code', $key)
            ->orWhere('data->slug', $key)
            ->orWhere('subdomain', $key)
            ->first();
        if (!$tenant) return response()->json(['error' => 'not_found'], 404);
        return response()->json([
            'id' => $tenant->id,
            'code' => $tenant->code,
            'name' => $tenant->name,
            'subdomain' => $tenant->subdomain ?? null,
        ]);
    })->name('dev.tenant.resolve');

    Route::get('/_dev/tenant/list', function () {
        $tenants = \App\Models\Tenant::query()
            ->select(['id','code','name'])
            ->orderBy('created_at', 'asc')
            ->limit(20)
            ->get();
        return response()->json($tenants);
    })->name('dev.tenant.list');
}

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
