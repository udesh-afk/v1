<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class FilamentOtpService
{
    /**
     * Send OTP to user's phone for web panel login
     */
    public function sendOtp(string $phone): array
    {
        // Ensure tenant context is set
        $tenant = tenant();
        if (!$tenant) {
            throw new \Exception('Tenant context required. Access via tenant subdomain.');
        }

        // Find user by phone AND tenant_id (required for RLS and proper isolation)
        $user = User::where('phone', $phone)
            ->where('tenant_id', $tenant->id)
            ->first();

        if (!$user) {
            throw new \Exception('No account exists with this phone number for this tenant');
        }

        // Check if user has web access (Campus Manager, Rector, College Mgmt)
        if (!$this->canAccessWeb($user)) {
            throw new \Exception('You do not have access to the web panel. Please use the mobile app.');
        }

        // Check if user is archived
        if ($user->archived) {
            throw new \Exception('This account has been deactivated');
        }

        $automationSecret = config('otp.automation_secret');
        $requestSecret = request()->header('X-Automation-Secret');
        $isAutomation = $automationSecret && $requestSecret && hash_equals($automationSecret, $requestSecret);

        // Generate OTP (fixed when automation mode enabled)
        $otp = $isAutomation
            ? config('otp.automation_code', '000000')
            : sprintf('%06d', mt_rand(0, 999999));
        
        // Store OTP in cache for 5 minutes (skip if automation mode to avoid cache store issues)
        if (! $isAutomation) {
            $cacheKey = "otp:web:login:{$user->id}";
            Cache::put($cacheKey, password_hash($otp, PASSWORD_DEFAULT), now()->addMinutes(5));
        }

        // Send OTP via SMS (in production, use MSG91)
        // Log OTP only in local environment for debugging
        if (app()->environment('local') || $isAutomation) {
            Log::info("Web Panel OTP for {$user->phone} ({$user->name}): {$otp}");
        } else {
            // In production, log without sensitive OTP code
            Log::info("Web Panel OTP sent to user", [
                'user_id' => $user->id,
                'user_name' => $user->name,
                'phone_last4' => substr($user->phone, -4),
            ]);
        }

        return [
            'user_id' => $user->id,
            'user_name' => $user->name,
            'otp' => (app()->environment('local') || $isAutomation) ? $otp : null,
            'expires_in' => 300,
        ];
    }

    /**
     * Verify OTP and return authenticated user
     */
    public function verifyOtp(string $phone, string $otp): User
    {
        // Ensure tenant context is set
        $tenant = tenant();
        if (!$tenant) {
            throw new \Exception('Tenant context required. Access via tenant subdomain.');
        }

        // Find user by phone AND tenant_id (required for RLS and proper isolation)
        $user = User::where('phone', $phone)
            ->where('tenant_id', $tenant->id)
            ->first();

        if (!$user) {
            throw new \Exception('User not found');
        }

        $automationSecret = config('otp.automation_secret');
        $requestSecret = request()->header('X-Automation-Secret');
        $isAutomation = $automationSecret && $requestSecret && hash_equals($automationSecret, $requestSecret);

        // DEVELOPMENT BYPASS: Accept '123456' as universal OTP
        // This allows testing without MSG91 integration
        if ((app()->environment('local') && $otp === '123456') || ($isAutomation && $otp === config('otp.automation_code', '000000'))) {
            Log::info("Automation bypass OTP used", [
                'user_id' => $user->id,
                'user_name' => $user->name,
                'phone_last4' => substr($user->phone, -4),
            ]);
            
            // Clear any cached OTP
            if (! $isAutomation) {
                $cacheKey = "otp:web:login:{$user->id}";
                Cache::forget($cacheKey);
            }
            
            // Final checks
            if ($user->archived) {
                throw new \Exception('This account has been deactivated');
            }

            if (!$this->canAccessWeb($user)) {
                throw new \Exception('You do not have access to the web panel');
            }

            return $user;
        }

        // Verify OTP from cache (production flow)
        $cacheKey = "otp:web:login:{$user->id}";
        $storedHash = Cache::get($cacheKey);

        if (!$storedHash) {
            throw new \Exception('OTP has expired. Please request a new one.');
        }

        if (!password_verify($otp, $storedHash)) {
            throw new \Exception('Invalid OTP. Please try again.');
        }

        // Clear OTP from cache (single use)
        Cache::forget($cacheKey);

        // Final checks
        if ($user->archived) {
            throw new \Exception('This account has been deactivated');
        }

        if (!$this->canAccessWeb($user)) {
            throw new \Exception('You do not have access to the web panel');
        }

        return $user;
    }

    /**
     * Check if user can access web panels
     */
    private function canAccessWeb(User $user): bool
    {
        // Check if user has roles that can access web
        return $user->hasAnyRole(['Campus Manager', 'Rector', 'College Mgmt']);
    }
}

