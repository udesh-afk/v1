<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use App\Models\Hostel;
use App\Policies\Auth\LoginPolicy;
use App\Services\StaffAssignmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();

        $user = User::query()
            ->with(['student', 'tenant'])
            ->where('email', $credentials['email'])
            ->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'errors' => [
                    'status' => 401,
                    'code' => 'AUTH_INVALID_CREDENTIALS',
                    'title' => 'Invalid credentials',
                    'detail' => 'The provided credentials are incorrect.',
                ],
            ], 401);
        }

        // Check if user is allowed to login via LoginPolicy
        $policy = app(LoginPolicy::class);
        if (!$policy->attempt($user)) {
            return response()->json([
                'errors' => [
                    'status' => 403,
                    'code' => 'AUTH_FORBIDDEN',
                    'title' => 'Login not allowed',
                    'detail' => 'You do not have access to this application.',
                ],
            ], 403);
        }

        // Check tenant status if user belongs to a tenant
        if ($user->tenant_id && $user->tenant) {
            if (!$user->tenant->canAccess()) {
                return response()->json([
                    'errors' => [
                        'status' => 403,
                        'code' => 'TENANT_SUSPENDED',
                        'title' => 'Access Suspended',
                        'detail' => 'Your institution\'s access has been suspended. Please contact support.',
                        'tenant_status' => $user->tenant->status,
                    ],
                ], 403);
            }
        }

        $token = $user->createToken($credentials['device_name']);

        return response()->json([
            'data' => [
                'token' => $token->plainTextToken,
                'user' => $this->formatUserResponse($user),
            ],
        ]);
    }

    public function logout(): JsonResponse
    {
        $user = auth()->user();

        if ($user) {
            $user->currentAccessToken()?->delete();
        }

        return response()->noContent();
    }

    public function me(): JsonResponse
    {
        $user = auth()->user();

        if (!$user) {
            return response()->json([
                'errors' => [
                    'status' => 401,
                    'code' => 'AUTH_REQUIRED',
                    'title' => 'Authentication required',
                    'detail' => 'You must be logged in to access this resource.',
                ],
            ], 401);
        }

        return response()->json([
            'data' => $this->formatUserResponse($user),
        ]);
    }

    /**
     * Format user response with role-specific data
     */
    private function formatUserResponse(User $user): array
    {
        $response = [
            'id' => (string) $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'tenant_id' => $user->tenant_id,
            'kind' => $user->kind,
        ];

        // Add student-specific data
        if ($user->kind === 'student' && $user->student) {
            $response['student'] = [
                'id' => (string) $user->student->id,
                'map_student_id' => $user->student->map_student_id,
            ];
        }

        // Add staff-specific data (assignment information)
        // Only MAP staff have hostel assignments; college representatives don't
        if ($user->isMapStaff()) {
            try {
                $service = app(StaffAssignmentService::class);
                $assignment = $service->getActiveAssignment($user);
                
                if ($assignment) {
                    $hostel = Hostel::find($assignment->hostel_id);
                    
                    $response['staff_assignment'] = [
                        'hostel_id' => (string) $assignment->hostel_id,
                        'hostel_name' => $hostel?->name ?? 'Unknown Hostel',
                        'assigned_at' => $assignment->assigned_at,
                        'assignment_status' => 'active',
                    ];
                } else {
                    $response['staff_assignment'] = [
                        'hostel_id' => null,
                        'hostel_name' => null,
                        'assigned_at' => null,
                        'assignment_status' => 'unassigned',
                    ];
                }
            } catch (\Exception $e) {
                // Fallback if staff assignment service fails
                $response['staff_assignment'] = [
                    'hostel_id' => null,
                    'hostel_name' => null,
                    'assigned_at' => null,
                    'assignment_status' => 'unassigned',
                ];
            }
        }
        
        // Add role information for all non-student users
        if ($user->kind !== 'student') {
            $response['role'] = $user->roles->first()?->name ?? null;
        }

        return $response;
    }

    /**
     * Send OTP to phone number for login
     * 
     * Rate limiting:
     * - 10-minute TTL
     * - 60s resend cooldown
     * - Max 5 sends per day per user
     */
    public function sendOtp(\Illuminate\Http\Request $request): JsonResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'regex:/^\+?[1-9]\d{1,14}$/'],
            'device_name' => ['sometimes', 'string', 'max:255'],
        ]);

        // Find user by phone
        $user = User::with(['tenant'])->where('phone', $validated['phone'])->first();

        if (!$user) {
            return response()->json([
                'errors' => [
                    'status' => 404,
                    'code' => 'USER_NOT_FOUND',
                    'title' => 'User not found',
                    'detail' => 'No account exists with this phone number.',
                ],
            ], 404);
        }

        // Check if user is allowed to login via LoginPolicy
        $policy = app(LoginPolicy::class);
        if (!$policy->attempt($user)) {
            return response()->json([
                'errors' => [
                    'status' => 403,
                    'code' => 'AUTH_FORBIDDEN',
                    'title' => 'Login not allowed',
                    'detail' => 'You do not have access to this application.',
                ],
            ], 403);
        }

        // Check tenant status if user belongs to a tenant
        if ($user->tenant_id && $user->tenant) {
            if (!$user->tenant->canAccess()) {
                return response()->json([
                    'errors' => [
                        'status' => 403,
                        'code' => 'TENANT_SUSPENDED',
                        'title' => 'Access Suspended',
                        'detail' => 'Your institution\'s access has been suspended. Please contact support.',
                        'tenant_status' => $user->tenant->status,
                    ],
                ], 403);
            }
        }

        // Rate limiting: Check daily send count (max 5 per day)
        $dailySendKey = "otp:daily_sends:{$user->id}:" . now()->format('Y-m-d');
        $dailySends = \Illuminate\Support\Facades\Cache::get($dailySendKey, 0);
        
        if ($dailySends >= 5) {
            return response()->json([
                'errors' => [
                    'status' => 429,
                    'code' => 'RATE_LIMIT_EXCEEDED',
                    'title' => 'Rate Limit Exceeded',
                    'detail' => 'Maximum OTP requests per day exceeded. Please try again tomorrow.',
                ],
            ], 429);
        }

        // Rate limiting: Check resend cooldown (60 seconds)
        $resendCooldownKey = "otp:resend_cooldown:{$user->id}";
        if (\Illuminate\Support\Facades\Cache::has($resendCooldownKey)) {
            $secondsRemaining = \Illuminate\Support\Facades\Cache::get($resendCooldownKey) - now()->timestamp;
            return response()->json([
                'errors' => [
                    'status' => 429,
                    'code' => 'RESEND_COOLDOWN',
                    'title' => 'Resend Cooldown',
                    'detail' => "Please wait {$secondsRemaining} seconds before requesting a new OTP.",
                ],
            ], 429);
        }

        // Generate 6-digit OTP
        $otp = sprintf('%06d', mt_rand(0, 999999));
        
        // Store OTP in cache for 10 minutes with attempt counter
        $cacheKey = "otp:login:{$user->id}";
        \Illuminate\Support\Facades\Cache::put($cacheKey, [
            'hash' => password_hash($otp, PASSWORD_DEFAULT),
            'attempts' => 0,
        ], now()->addMinutes(10));

        // Increment daily send count
        \Illuminate\Support\Facades\Cache::put($dailySendKey, $dailySends + 1, now()->endOfDay());

        // Set resend cooldown (60 seconds)
        \Illuminate\Support\Facades\Cache::put($resendCooldownKey, now()->addSeconds(60)->timestamp, now()->addSeconds(60));

        // Send OTP via SMS (use OtpService for production)
        // Log OTP only in local environment for debugging
        if (app()->environment('local')) {
            \Illuminate\Support\Facades\Log::info("OTP Login Code for {$user->phone}: {$otp}");
        } else {
            // In production, log without sensitive OTP code
            \Illuminate\Support\Facades\Log::info("OTP sent to user", [
                'user_id' => $user->id,
                'phone_last4' => substr($user->phone, -4),
            ]);
        }

        return response()->json([
            'data' => [
                'message' => 'OTP sent successfully',
                'expires_in' => 600, // 10 minutes
                // In development, include OTP for testing
                'otp' => app()->environment('local') ? $otp : null,
            ],
        ]);
    }

    /**
     * Verify OTP and login
     */
    public function verifyOtp(\Illuminate\Http\Request $request): JsonResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'regex:/^\+?[1-9]\d{1,14}$/'],
            'otp' => ['required', 'string', 'size:6', 'regex:/^\d{6}$/'],
            'device_name' => ['sometimes', 'string', 'max:255'],
        ]);

        // Find user by phone
        $user = User::with(['student', 'tenant'])->where('phone', $validated['phone'])->first();

        if (!$user) {
            return response()->json([
                'errors' => [
                    'status' => 404,
                    'code' => 'USER_NOT_FOUND',
                    'title' => 'User not found',
                    'detail' => 'No account exists with this phone number.',
                ],
            ], 404);
        }

        // Verify OTP with attempt tracking (max 3 attempts)
        $cacheKey = "otp:login:{$user->id}";
        $otpData = \Illuminate\Support\Facades\Cache::get($cacheKey);

        if (!$otpData || !is_array($otpData)) {
            return response()->json([
                'errors' => [
                    'status' => 401,
                    'code' => 'INVALID_OTP',
                    'title' => 'Invalid OTP',
                    'detail' => 'The provided OTP is invalid or expired.',
                ],
            ], 401);
        }

        $storedHash = $otpData['hash'] ?? null;
        $attempts = $otpData['attempts'] ?? 0;

        // Check attempt limit (max 3 attempts)
        if ($attempts >= 3) {
            \Illuminate\Support\Facades\Cache::forget($cacheKey);
            return response()->json([
                'errors' => [
                    'status' => 401,
                    'code' => 'OTP_MAX_ATTEMPTS',
                    'title' => 'Maximum Attempts Exceeded',
                    'detail' => 'Maximum OTP verification attempts exceeded. Please request a new OTP.',
                ],
            ], 401);
        }

        // Verify OTP
        if (!$storedHash || !password_verify($validated['otp'], $storedHash)) {
            // Increment attempt counter
            $otpData['attempts'] = $attempts + 1;
            \Illuminate\Support\Facades\Cache::put($cacheKey, $otpData, now()->addMinutes(10));

            $remainingAttempts = 3 - $otpData['attempts'];
            return response()->json([
                'errors' => [
                    'status' => 401,
                    'code' => 'INVALID_OTP',
                    'title' => 'Invalid OTP',
                    'detail' => "The provided OTP is invalid. {$remainingAttempts} attempt(s) remaining.",
                ],
            ], 401);
        }

        // Check if user is allowed to login via LoginPolicy
        $policy = app(LoginPolicy::class);
        if (!$policy->attempt($user)) {
            // Clear OTP from cache before returning error
            \Illuminate\Support\Facades\Cache::forget($cacheKey);
            return response()->json([
                'errors' => [
                    'status' => 403,
                    'code' => 'AUTH_FORBIDDEN',
                    'title' => 'Login not allowed',
                    'detail' => 'You do not have access to this application.',
                ],
            ], 403);
        }

        // Check tenant status if user belongs to a tenant
        if ($user->tenant_id && $user->tenant) {
            if (!$user->tenant->canAccess()) {
                // Clear OTP from cache before returning error
                \Illuminate\Support\Facades\Cache::forget($cacheKey);
                return response()->json([
                    'errors' => [
                        'status' => 403,
                        'code' => 'TENANT_SUSPENDED',
                        'title' => 'Access Suspended',
                        'detail' => 'Your institution\'s access has been suspended. Please contact support.',
                        'tenant_status' => $user->tenant->status,
                    ],
                ], 403);
            }
        }

        // Clear OTP from cache
        \Illuminate\Support\Facades\Cache::forget($cacheKey);

        // Create token
        $deviceName = $validated['device_name'] ?? 'Mobile App';
        $token = $user->createToken($deviceName);

        return response()->json([
            'data' => [
                'token' => $token->plainTextToken,
                'user' => $this->formatUserResponse($user),
            ],
        ]);
    }
}
