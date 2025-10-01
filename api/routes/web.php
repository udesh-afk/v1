<?php

use Illuminate\Support\Facades\Route;
use Laravel\Horizon\Horizon;

Route::get('/', function () {
    return view('welcome');
});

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
        $checks['database'] = 'ok';
    } catch (\Exception $e) {
        $checks['database'] = 'failed';
    }
    
    // Cache check
    try {
        \Cache::put('healthz', 'ok', 5);
        $checks['cache'] = \Cache::get('healthz') === 'ok' ? 'ok' : 'failed';
    } catch (\Exception $e) {
        $checks['cache'] = 'failed';
    }
    
    // Queue check
    $checks['queue'] = config('queue.default') !== 'sync' ? 'ok' : 'sync';
    
    $healthy = $checks['database'] === 'ok' && $checks['cache'] === 'ok';
    
    return response()->json([
        'status' => $healthy ? 'healthy' : 'unhealthy',
        'timestamp' => now()->toIso8601String(),
        'checks' => $checks,
    ], $healthy ? 200 : 503);
})->name('healthz');

// Protect Horizon with Super Admin role
Horizon::auth(function ($request) {
    // Allow access in testing environment
    if (app()->environment('testing')) {
        return true;
    }
    
    // Require authentication and Super Admin role
    return auth()->check() && auth()->user()->hasRole('Super Admin');
});
