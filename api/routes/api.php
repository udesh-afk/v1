<?php

use App\Http\Controllers\Api\V1\OutPassController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware('auth:sanctum')->group(function (): void {
        Route::apiResource('outpasses', OutPassController::class)->only(['index', 'store', 'show', 'update']);
        Route::post('outpasses/{outpass}/cancel', [OutPassController::class, 'cancel'])->name('outpasses.cancel');
});
