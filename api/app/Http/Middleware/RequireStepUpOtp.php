<?php

namespace App\Http\Middleware;

use App\Services\StepUpOtpService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireStepUpOtp
{
    public function __construct(
        private readonly StepUpOtpService $stepUpOtpService
    ) {}

    public function handle(Request $request, Closure $next, string $action): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthorized',
                'title' => 'Authentication Required',
                'status' => 401,
                'detail' => 'User must be authenticated to perform this action.',
            ], 401);
        }

        // Check if step-up OTP is required for this action
        if (!$this->stepUpOtpService->isStepUpRequired($user, $action)) {
            return $next($request);
        }

        // Check for step-up OTP verification in request
        $otpCode = $request->header('X-Step-Up-OTP');
        
        if (!$otpCode) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/step_up_required',
                'title' => 'Step-Up Authentication Required',
                'status' => 428,
                'detail' => 'This action requires step-up authentication. Please provide OTP.',
                'action' => $action,
                'step_up_required' => true,
            ], 428);
        }

        // Verify the OTP
        if (!$this->stepUpOtpService->verifyOtp($user, $action, $otpCode)) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/invalid_otp',
                'title' => 'Invalid OTP',
                'status' => 422,
                'detail' => 'The provided OTP is invalid or expired.',
                'action' => $action,
            ], 422);
        }

        return $next($request);
    }
}
