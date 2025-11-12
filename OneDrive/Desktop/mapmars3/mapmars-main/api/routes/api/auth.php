<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DeviceController;
use App\Http\Controllers\Api\V1\AttachmentController;
use App\Http\Controllers\Api\V1\OtpController;
use App\Http\Controllers\Api\V1\PaymentsController;
use App\Http\Controllers\Api\V1\StudentMeController;

Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/send-otp', [AuthController::class, 'sendOtp']);
    Route::post('/verify-otp', [AuthController::class, 'verifyOtp']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::get('/me', [AuthController::class, 'me'])->middleware('auth:sanctum');
});

Route::prefix('devices')->group(function () {
    Route::post('/register', [DeviceController::class, 'register']);
});

Route::prefix('attachments')->group(function () {
    Route::post('/presign', [AttachmentController::class, 'presign']);
});

Route::prefix('otp')->group(function () {
    Route::post('/start', [OtpController::class, 'start']);
    Route::post('/verify', [OtpController::class, 'verify']);
});

Route::prefix('payments')->group(function () {
    Route::post('/', [PaymentsController::class, 'store']);
    Route::get('/', [PaymentsController::class, 'index']);
});

Route::prefix('student')->group(function () {
    Route::get('/me', [StudentMeController::class, 'show']);
});
