<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\StepUpOtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class StepUpOtpController extends Controller
{
    public function __construct(
        private readonly StepUpOtpService $stepUpOtpService
    ) {}

    public function request(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'action' => [
                'required',
                'string',
                'in:' . StepUpOtpService::PURPOSE_RECTOR_APPROVAL . ',' . StepUpOtpService::PURPOSE_SENSITIVE_ACTION,
            ],
            'channel' => [
                'sometimes',
                'string',
                'in:sms',
            ],
        ]);

        $user = $request->user();
        $action = $validated['action'];
        $channel = $validated['channel'] ?? 'sms';

        try {
            $result = $this->stepUpOtpService->startOtp($user, $action, $channel);

            return response()->json([
                'message' => 'OTP sent successfully',
                'data' => $result,
            ], Response::HTTP_OK);
        } catch (\Exception $e) {
            throw ValidationException::withMessages([
                'otp' => [$e->getMessage()],
            ]);
        }
    }

    public function verify(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'action' => [
                'required',
                'string',
                'in:' . StepUpOtpService::PURPOSE_RECTOR_APPROVAL . ',' . StepUpOtpService::PURPOSE_SENSITIVE_ACTION,
            ],
            'code' => [
                'required',
                'string',
                'size:6',
                'regex:/^\d{6}$/',
            ],
        ]);

        $user = $request->user();
        $action = $validated['action'];
        $code = $validated['code'];

        $isValid = $this->stepUpOtpService->verifyOtp($user, $action, $code);

        if (!$isValid) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/invalid_otp',
                'title' => 'Invalid OTP',
                'status' => Response::HTTP_UNPROCESSABLE_ENTITY,
                'detail' => 'The provided OTP is invalid or expired.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return response()->json([
            'message' => 'OTP verified successfully',
            'data' => [
                'verified' => true,
                'action' => $action,
                'expires_in_minutes' => 10, // Recent verification TTL
            ],
        ], Response::HTTP_OK);
    }

    public function status(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'action' => [
                'required',
                'string',
                'in:' . StepUpOtpService::PURPOSE_RECTOR_APPROVAL . ',' . StepUpOtpService::PURPOSE_SENSITIVE_ACTION,
            ],
        ]);

        $user = $request->user();
        $action = $validated['action'];

        $isRecentlyVerified = $this->stepUpOtpService->isRecentlyVerified($user, $action);
        $isStepUpRequired = $this->stepUpOtpService->isStepUpRequired($user, $action);

        return response()->json([
            'data' => [
                'action' => $action,
                'step_up_required' => $isStepUpRequired,
                'recently_verified' => $isRecentlyVerified,
                'can_proceed' => !$isStepUpRequired,
            ],
        ], Response::HTTP_OK);
    }
}
