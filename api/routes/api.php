<?php

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Modular API route registration. Each module is defined in its own file
| for better organization and maintainability.
|
*/

// Health check endpoint
Route::get('/v1/healthz', function () {
    return response()->json([
        'status' => 'ok',
        'timestamp' => now()->toISOString(),
    ]);
});

Route::prefix('v1')->group(function () {
    require __DIR__.'/api/attendance.php';
    require __DIR__.'/api/auth.php';
    require __DIR__.'/api/gate.php';
    require __DIR__.'/api/laundry.php';
    require __DIR__.'/api/sports.php';
    require __DIR__.'/api/tickets.php';
    require __DIR__.'/api/outpass.php';
    require __DIR__.'/api/stepup.php';
    require __DIR__.'/api/onboarding.php';
    require __DIR__.'/api/admin.php';
    require __DIR__.'/api/notices.php';
    // Include attendance V2 routes
    require __DIR__.'/modules/attendance_v2.php';
});
