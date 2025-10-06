<?php

use App\Http\Controllers\Api\V1\GateEntryController;
use App\Http\Controllers\GateController;

Route::prefix('gate')->group(function () {
    Route::get('/entries', [GateEntryController::class, 'index']);
    Route::post('/entries', [GateEntryController::class, 'store']);
    Route::get('/entries/{entry}', [GateEntryController::class, 'show']);
    Route::put('/entries/{entry}', [GateEntryController::class, 'update']);
    Route::delete('/entries/{entry}', [GateEntryController::class, 'destroy']);
    
    Route::get('/outpasses/today', [GateController::class, 'getOutpassesToday']);
    Route::get('/visitors/today', [GateController::class, 'getVisitorsToday']);
});
