<?php

namespace App\Http\Middleware;

use App\Services\StepUpOtpService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireRecentOtp
{
    public function __construct(
        private readonly StepUpOtpService $stepUpOtpService
    ) {}

    public function handle(Request $request, Closure $next, string $purpose = 'rector_approval'): Response
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthorized',
                'title' => 'Authentication Required',
                'status' => 401,
                'detail' => 'User must be authenticated to access this resource.',
            ], 401);
        }

        if (!$this->stepUpOtpService->isRecentlyVerified($user, $purpose)) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/step_up_required',
                'title' => 'Step-Up Authentication Required',
                'status' => 428,
                'detail' => 'This action requires additional verification. Please verify OTP.',
                'step_up_required' => true,
                'action' => $purpose,
            ], 428);
        }

        return $next($request);
    }
}



