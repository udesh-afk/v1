<?php

use App\Providers\AuthServiceProvider;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            // Load health check routes
            require __DIR__.'/../routes/health.php';
            
            // Load diagnostic routes when DEBUG_403 is enabled
            if (env('DEBUG_403', false)) {
                require __DIR__.'/../routes/diag.php';
            }
            
            // Load tenancy diagnostic routes when ENABLE_TENANCY_DIAG is enabled
            if (env('ENABLE_TENANCY_DIAG', false)) {
                require __DIR__.'/../routes/tenancy_diag.php';
            }
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Add Request ID middleware globally
        $middleware->append(\App\Http\Middleware\RequestId::class);
        $middleware->append(\App\Http\Middleware\PropagateRequestId::class);
        
        // Add idempotency middleware globally
        $middleware->append(\App\Http\Middleware\Idempotency::class);
        
        // Add idempotency and tenant status middleware to API routes
        $middleware->alias([
            'idempotency' => \App\Http\Middleware\IdempotencyMiddleware::class,
            'tenant.status' => \App\Http\Middleware\CheckTenantStatus::class,
            'tenant.validate' => \App\Http\Middleware\ValidateTenantAccess::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        if (app()->environment('local')) {
            $exceptions->report(function (Throwable $e) {
                try {
                    $trace = $e->getTrace();
                    $top = $trace[0] ?? [];
                    \Log::error('DEV_EXCEPTION', [
                        'class' => get_class($e),
                        'message' => $e->getMessage(),
                        'file' => $e->getFile(),
                        'line' => $e->getLine(),
                        'top' => [
                            'file' => $top['file'] ?? null,
                            'line' => $top['line'] ?? null,
                            'function' => $top['function'] ?? null,
                            'class' => $top['class'] ?? null,
                        ],
                    ]);
                } catch (Throwable $ignored) {}
            });
        }
    })
    ->withProviders([
        AuthServiceProvider::class,
    ])
    ->create();
