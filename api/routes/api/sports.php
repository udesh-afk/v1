<?php

use App\Http\Controllers\Api\V1\SportsEventController;
use App\Http\Controllers\Api\V1\SportsEquipmentController;
use App\Http\Controllers\Api\V1\SportsController;

Route::prefix('sports')->group(function () {
    Route::get('/events', [SportsEventController::class, 'index']);
    Route::post('/events', [SportsEventController::class, 'store']);
    Route::get('/events/{event}', [SportsEventController::class, 'show']);
    Route::put('/events/{event}', [SportsEventController::class, 'update']);
    Route::delete('/events/{event}', [SportsEventController::class, 'destroy']);
    
    Route::get('/equipment', [SportsEquipmentController::class, 'index']);
    Route::post('/equipment', [SportsEquipmentController::class, 'store']);
    Route::get('/equipment/{equipment}', [SportsEquipmentController::class, 'show']);
    Route::put('/equipment/{equipment}', [SportsEquipmentController::class, 'update']);
    Route::delete('/equipment/{equipment}', [SportsEquipmentController::class, 'destroy']);
    
    Route::get('/', [SportsController::class, 'index']);
    Route::get('/{id}', [SportsController::class, 'show']);
    Route::post('/{id}/enroll', [SportsController::class, 'enroll']);
    Route::post('/{id}/unenroll', [SportsController::class, 'unenroll']);
});
