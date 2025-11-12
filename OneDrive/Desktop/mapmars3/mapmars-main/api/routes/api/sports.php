<?php

use App\Http\Controllers\Api\V1\SportsEventController;
use App\Http\Controllers\Api\V1\SportsEquipmentLoanController;

Route::prefix('sports')->middleware(['auth:sanctum'])->group(function () {
    // Sports Events
    Route::get('/events', [SportsEventController::class, 'index']);
    Route::post('/events', [SportsEventController::class, 'store']);
    Route::get('/events/{sportsEvent}', [SportsEventController::class, 'show']);
    Route::put('/events/{sportsEvent}', [SportsEventController::class, 'update']);
    Route::delete('/events/{sportsEvent}', [SportsEventController::class, 'destroy']);
    
    // Sports Event Enrollments
    Route::post('/events/{sportsEvent}/enrollments', [SportsEventController::class, 'enroll']);
    Route::get('/events/{sportsEvent}/enrollments/{enrollment}', [SportsEventController::class, 'showEnrollment']);
    Route::put('/events/{sportsEvent}/enrollments/{enrollment}', [SportsEventController::class, 'updateEnrollment']);
    
    // Sports Equipment Loans
    Route::get('/equipment-loans', [SportsEquipmentLoanController::class, 'index']);
    Route::post('/equipment-loans', [SportsEquipmentLoanController::class, 'store']);
    Route::get('/equipment-loans/{loan}', [SportsEquipmentLoanController::class, 'show']);
    Route::put('/equipment-loans/{loan}', [SportsEquipmentLoanController::class, 'update']);
    Route::delete('/equipment-loans/{loan}', [SportsEquipmentLoanController::class, 'destroy']);
    
    // Equipment Loan Actions
    Route::post('/equipment-loans/{loan}/return', [SportsEquipmentLoanController::class, 'return']);
    Route::post('/equipment-loans/{loan}/mark-lost', [SportsEquipmentLoanController::class, 'markLost']);
    Route::post('/equipment-loans/{loan}/mark-damaged', [SportsEquipmentLoanController::class, 'markDamaged']);
    Route::post('/equipment-loans/{loan}/extend', [SportsEquipmentLoanController::class, 'extend']);
});
