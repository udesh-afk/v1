<?php

use App\Http\Controllers\Api\V1\StepUpOtpController;

Route::prefix('stepup')->middleware(['auth:sanctum'])->group(function () {
    Route::post('/otp/start', [StepUpOtpController::class, 'start']);
    Route::post('/otp/verify', [StepUpOtpController::class, 'verify']);
    Route::get('/otp/status', [StepUpOtpController::class, 'status']);
});
