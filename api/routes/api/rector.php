<?php

use App\Http\Controllers\Api\V1\RectorDashboardController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rector Dashboard & Approvals API Routes
|--------------------------------------------------------------------------
|
| Campus-wide aggregation endpoints for Rector role.
| Requires authentication and Rector role.
|
*/

Route::middleware(['auth:sanctum'])->prefix('rector')->group(function () {
    
    // Executive Dashboard - Campus-wide metrics
    Route::get('/dashboard', [RectorDashboardController::class, 'dashboard'])
        ->name('api.rector.dashboard');
    
    // Approval Queue - All pending out-passes
    Route::get('/approvals', [RectorDashboardController::class, 'approvals'])
        ->name('api.rector.approvals');
    
    // Bulk Approval - Approve multiple out-passes at once
    Route::post('/approvals/bulk', [RectorDashboardController::class, 'bulkApprove'])
        ->name('api.rector.approvals.bulk');
    
    // Incidents Timeline
    Route::get('/incidents', [RectorDashboardController::class, 'incidents'])
        ->name('api.rector.incidents');
    
    // Hostel Health & Compliance
    Route::get('/hostels/health', [RectorDashboardController::class, 'hostelHealth'])
        ->name('api.rector.hostels.health');
    
    // Analytics & Reports
    Route::get('/analytics', [RectorDashboardController::class, 'analytics'])
        ->name('api.rector.analytics');
});

