<?php

use App\Http\Controllers\Api\V1\GateEntryController;
use App\Http\Controllers\GateController;

Route::prefix('gate')->group(function () {
    // Gate entries (new API)
    Route::get('/entries', [GateEntryController::class, 'index']);
    Route::post('/entries', [GateEntryController::class, 'store']);
    Route::get('/entries/{entry}', [GateEntryController::class, 'show']);
    Route::put('/entries/{entry}', [GateEntryController::class, 'update']);
    Route::delete('/entries/{entry}', [GateEntryController::class, 'destroy']);
    
    // Gate in/out (legacy API for tests)
    Route::post('/in', [GateController::class, 'in']);
    Route::post('/out', [GateController::class, 'out']);
    
    Route::get('/outpasses/today', [GateController::class, 'getOutpassesToday']);
    Route::get('/visitors/today', [GateController::class, 'listVisitors']);
    Route::post('/visitors/{id}/allow', [GateController::class, 'allowVisitor']);
    Route::post('/visitors/{id}/deny', [GateController::class, 'denyVisitor']);
});
