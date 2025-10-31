<?php

use App\Http\Controllers\Api\V1\OnboardingController;

Route::prefix('onboarding')->middleware(['auth:sanctum'])->group(function () {
    Route::post('/wizards', [OnboardingController::class, 'store']);
    Route::get('/wizards/{wizard}', [OnboardingController::class, 'show']);
    Route::post('/wizards/{wizard}/ready-check', [OnboardingController::class, 'readyCheck']);
    Route::post('/wizards/{wizard}/provision', [OnboardingController::class, 'provision']);
});
