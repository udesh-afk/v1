<?php

use App\Http\Controllers\Api\V1\LaundryCycleController;
use App\Http\Controllers\Api\V1\LaundryController;

Route::prefix('laundry')->group(function () {
    Route::get('/cycles', [LaundryCycleController::class, 'index']);
    Route::post('/cycles', [LaundryCycleController::class, 'store']);
    Route::get('/cycles/{cycle}', [LaundryCycleController::class, 'show']);
    Route::put('/cycles/{cycle}', [LaundryCycleController::class, 'update']);
    Route::delete('/cycles/{cycle}', [LaundryCycleController::class, 'destroy']);
    
    Route::get('/', [LaundryController::class, 'index']);
    Route::get('/{id}', [LaundryController::class, 'show']);
    Route::post('/{id}/status', [LaundryController::class, 'status']);
});
