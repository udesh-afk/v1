<?php

use App\Http\Controllers\TicketCommentController;
use App\Http\Controllers\TicketController;

Route::prefix('tickets')->group(function () {
    Route::get('/', [TicketController::class, 'index']);
    Route::post('/', [TicketController::class, 'store']);
    Route::get('/{ticket}', [TicketController::class, 'show']);
    Route::put('/{ticket}', [TicketController::class, 'update']);
    Route::delete('/{ticket}', [TicketController::class, 'destroy']);
    
    // Ticket status transitions
    Route::post('/{ticket}/status', [TicketController::class, 'updateStatus']);
    
    // Ticket comments
    Route::get('/{ticket}/comments', [TicketCommentController::class, 'index']);
    Route::post('/{ticket}/comments', [TicketCommentController::class, 'store']);
});
