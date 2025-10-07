<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes v1
|--------------------------------------------------------------------------
|
| Main API route registration file that includes all module-specific routes.
| Each module is defined in its own file for better organization and
| maintainability.
|
*/

Route::prefix('v1')->middleware(['api'])->group(function () {
    // Include attendance V2 routes FIRST to avoid conflicts
    require __DIR__.'/../modules/attendance_v2.php';
    require __DIR__.'/attendance.php';
    require __DIR__.'/auth.php';
    require __DIR__.'/gate.php';
    require __DIR__.'/laundry.php';
    require __DIR__.'/sports.php';
    require __DIR__.'/tickets.php';
    require __DIR__.'/outpass.php';
    require __DIR__.'/onboarding.php';
    require __DIR__.'/admin.php';
});
