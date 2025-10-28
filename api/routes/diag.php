<?php

// Diagnostic routes - only active when DEBUG_403=true
if (env('DEBUG_403', false)) {
    Route::middleware(['auth:web'])->group(function () {
        Route::get('/__diag/admin', [App\Http\Controllers\DiagController::class, 'admin']);
    });
    
    Route::get('/__diag/session-ping', [App\Http\Controllers\DiagController::class, 'sessionPing']);
}



