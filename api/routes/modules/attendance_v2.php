<?php

use App\Http\Controllers\AttendanceV2Controller;
use App\Support\Feature;

Route::middleware(['auth:sanctum'])->group(function () {
    // V2 routes - only available when feature flag is enabled
    if (Feature::isEnabled('attendance_v2')) {
        Route::prefix('api/v1/attendance')->group(function () {
            Route::get('/session/today', [AttendanceV2Controller::class, 'today']);
            Route::get('/sessions/{session}/rooms', [AttendanceV2Controller::class, 'rooms']);
            Route::get('/sessions/{session}/rooms/{room}/roster', [AttendanceV2Controller::class, 'roster']);
            Route::post('/sessions/{session}/rooms/{room}/mark', [AttendanceV2Controller::class, 'mark']);
            Route::post('/sessions/{session}/rooms/{room}/submit', [AttendanceV2Controller::class, 'submit']);
            Route::get('/sessions/{session}/rooms/{room}/students/{student}/reveal', [AttendanceV2Controller::class, 'revealUid']);
        });
    }
    
    // Legacy routes - return 410 Gone when legacy softkill is enabled
    Route::prefix('attendance')->group(function () {
        Route::get('/today', function () {
            if (Feature::isEnabled('attendance_legacy_softkill')) {
                return response()->json([
                    'message' => 'This endpoint is deprecated',
                    'location' => '/api/v1/attendance/session/today'
                ], 410);
            }
            // Fallback to legacy controller if softkill is disabled
            return app(\App\Http\Controllers\AttendanceController::class)->today(request());
        });
        
        Route::get('/history', function () {
            if (Feature::isEnabled('attendance_legacy_softkill')) {
                return response()->json([
                    'message' => 'This endpoint is deprecated',
                    'location' => '/api/v1/attendance/session/today'
                ], 410);
            }
            return app(\App\Http\Controllers\AttendanceController::class)->history(request());
        });
        
        Route::get('/room/{hostelId}', function ($hostelId) {
            if (Feature::isEnabled('attendance_legacy_softkill')) {
                return response()->json([
                    'message' => 'This endpoint is deprecated',
                    'location' => '/api/v1/attendance/session/today'
                ], 410);
            }
            return app(\App\Http\Controllers\AttendanceController::class)->room(request(), $hostelId);
        });
        
        Route::post('/mark', function () {
            if (Feature::isEnabled('attendance_legacy_softkill')) {
                return response()->json([
                    'message' => 'This endpoint is deprecated',
                    'location' => '/api/v1/attendance/session/today'
                ], 410);
            }
            return app(\App\Http\Controllers\AttendanceController::class)->mark(request());
        });
        
        Route::post('/submit', function () {
            if (Feature::isEnabled('attendance_legacy_softkill')) {
                return response()->json([
                    'message' => 'This endpoint is deprecated',
                    'location' => '/api/v1/attendance/session/today'
                ], 410);
            }
            return app(\App\Http\Controllers\AttendanceController::class)->submit(request());
        });
    });
});
