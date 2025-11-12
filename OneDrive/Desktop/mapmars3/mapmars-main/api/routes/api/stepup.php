<?php

use App\Http\Controllers\Api\V1\StepUpOtpController;

Route::prefix('stepup')->middleware('auth:sanctum')->group(function () {
    Route::post('/start', [StepUpOtpController::class, 'start']);
    Route::post('/verify', [StepUpOtpController::class, 'verify']);
    Route::get('/status', [StepUpOtpController::class, 'status']);
});
