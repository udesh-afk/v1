<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use App\Policies\Auth\LoginPolicy;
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

        $policy = app(LoginPolicy::class);
        if ($user !== null && ! $policy->attempt($user)) {
            return response()->json([
                'errors' => [
                    'status' => 403,
                    'code' => 'AUTH_FORBIDDEN',
                    'title' => 'Login not allowed',
                    'detail' => 'You do not have access to this application.',
                ],
            ], 403);
        }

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

        $token = $user->createToken($credentials['device_name']);

        return response()->json([
            'data' => [
                'token' => $token->plainTextToken,
                'user' => [
                    'id' => (string) $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'tenant_id' => $user->tenant_id,
                    'kind' => $user->kind,
                    'student' => $user->student ? [
                        'id' => (string) $user->student->id,
                        'map_student_id' => $user->student->map_student_id,
                    ] : null,
                ],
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
}
