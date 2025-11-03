<?php

use App\Http\Controllers\Api\V1\Staff\WardenController;

/*
|--------------------------------------------------------------------------
| Warden API Routes
|--------------------------------------------------------------------------
|
| Warden-specific endpoints for hostel management.
| Requires authentication and Warden role.
|
*/

Route::middleware(['auth:sanctum'])->prefix('warden')->group(function () {
    
    // Room management
    Route::get('/rooms', [WardenController::class, 'rooms']);
    
    // Student management
    Route::get('/students', [WardenController::class, 'students']);
    
    // Request/Ticket management
    Route::get('/requests', [WardenController::class, 'requests']);
    
    // Daily checklist
    Route::get('/checklist', [WardenController::class, 'checklist']);
    
    // Unmarked students tracking (Phase 1.5)
    Route::get('/unmarked', [WardenController::class, 'unmarkedStudents']);
    
});

