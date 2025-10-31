<?php

use App\Http\Controllers\Api\V1\Student\GatePassController;
use App\Http\Controllers\Api\V1\Student\AttendanceController;
use App\Http\Controllers\Api\V1\Student\NoticeController;
use App\Http\Controllers\Api\V1\Student\ProfileController;

/*
|--------------------------------------------------------------------------
| Student API Routes
|--------------------------------------------------------------------------
|
| Student-facing API endpoints for mobile app.
| All routes require authentication and student role.
|
*/

Route::middleware(['auth:sanctum'])->group(function () {
    
    // Profile endpoint (alias to /auth/me for mobile compatibility)
    Route::get('/profile', [ProfileController::class, 'show']);
    
    // Gate Passes (OutPass from student perspective)
    Route::prefix('gate-passes')->group(function () {
        Route::get('/', [GatePassController::class, 'index']);
        Route::post('/', [GatePassController::class, 'store']);
        Route::get('/{id}', [GatePassController::class, 'show']);
    });
    
    // Student Attendance (read-only view)
    Route::prefix('attendance')->group(function () {
        Route::get('/', [AttendanceController::class, 'index']);
        Route::get('/stats', [AttendanceController::class, 'stats']);
    });
    
    // Notices (public student-visible notices)
    Route::prefix('notices')->group(function () {
        Route::get('/', [NoticeController::class, 'index']);
        Route::get('/{id}', [NoticeController::class, 'show']);
    });
    
});

