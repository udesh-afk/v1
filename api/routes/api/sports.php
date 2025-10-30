<?php

use App\Http\Controllers\Api\V1\SportsEventController;
use App\Http\Controllers\Api\V1\SportsFacilityController;
use App\Http\Controllers\Api\V1\FacilityBookingController;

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
    
    // Sports Facilities
    Route::get('/facilities', [SportsFacilityController::class, 'index']);
    Route::post('/facilities', [SportsFacilityController::class, 'store']);
    Route::get('/facilities/{facility}', [SportsFacilityController::class, 'show']);
    Route::put('/facilities/{facility}', [SportsFacilityController::class, 'update']);
    Route::delete('/facilities/{facility}', [SportsFacilityController::class, 'destroy']);

    // Facility Availability
    Route::get('/facilities/{facility}/availability', [SportsFacilityController::class, 'availability']);

    // Facility Bookings
    Route::get('/facility-bookings', [FacilityBookingController::class, 'index']);
    Route::post('/facility-bookings', [FacilityBookingController::class, 'store']);
    Route::get('/facility-bookings/{booking}', [FacilityBookingController::class, 'show']);
    Route::put('/facility-bookings/{booking}', [FacilityBookingController::class, 'update']);
    Route::delete('/facility-bookings/{booking}', [FacilityBookingController::class, 'destroy']);
    Route::post('/facility-bookings/{booking}/cancel', [FacilityBookingController::class, 'cancel']);
});
