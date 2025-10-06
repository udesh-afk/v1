<?php

use App\Http\Controllers\Api\V1\OnboardingController;

Route::prefix('onboarding')->group(function () {
    Route::post('/wizard', [OnboardingController::class, 'startWizard']);
    Route::get('/wizard/{wizard}', [OnboardingController::class, 'getWizard']);
    Route::post('/wizard/{wizard}/provision', [OnboardingController::class, 'provisionWizard']);
    Route::get('/wizard/{wizard}/ready', [OnboardingController::class, 'checkReady']);
});
