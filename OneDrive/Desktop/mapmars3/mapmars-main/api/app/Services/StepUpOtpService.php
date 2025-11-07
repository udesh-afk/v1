<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;

class StepUpOtpService
{
    public const PURPOSE_RECTOR_APPROVAL = 'rector_approval';
    public const PURPOSE_SENSITIVE_ACTION = 'sensitive_action';
    
    public const OTP_LENGTH = 6;
    public const OTP_TTL_MINUTES = 5;
    public const RECENT_VERIFICATION_TTL_MINUTES = 10;
    public const RATE_LIMIT_ATTEMPTS = 5;
    public const RATE_LIMIT_DECAY_MINUTES = 15;

    public function startOtp(User $user, string $purpose, string $channel = 'sms'): array
    {
        // Check rate limiting
        $key = "stepup_otp:{$user->id}:{$purpose}";
        if (RateLimiter::tooManyAttempts($key, self::RATE_LIMIT_ATTEMPTS)) {
            $seconds = RateLimiter::availableIn($key);
            throw new \Exception("Too many OTP attempts. Try again in {$seconds} seconds.");
        }

        // Generate OTP
        $code = $this->generateOtp();
        $cacheKey = $this->getOtpCacheKey($user->id, $purpose);
        
        // Store hashed OTP
        Cache::put($cacheKey, password_hash($code, PASSWORD_BCRYPT), now()->addMinutes(self::OTP_TTL_MINUTES));
        
        // Hit rate limiter
        RateLimiter::hit($key, self::RATE_LIMIT_DECAY_MINUTES * 60);

        // Send OTP via configured channel
        $this->sendOtp($user, $code, $purpose, $channel);

        Log::info('Step-up OTP started', [
            'user_id' => $user->id,
            'purpose' => $purpose,
            'channel' => $channel,
            'phone' => $user->phone,
        ]);

        $isTesting = app()->environment(['local', 'testing']) || app()->runningUnitTests();
        
        return [
            'success' => true,
            'message' => 'OTP sent successfully',
            'expires_in_seconds' => self::OTP_TTL_MINUTES * 60,
            // In development/testing, include the OTP for testing
            'otp' => $isTesting ? $code : null,
        ];
    }

    public function verifyOtp(User $user, string $purpose, string $code): bool
    {
        $cacheKey = $this->getOtpCacheKey($user->id, $purpose);
        $hashedOtp = Cache::get($cacheKey);

        if (!$hashedOtp) {
            Log::warning('Step-up OTP verification failed - no OTP found', [
                'user_id' => $user->id,
                'purpose' => $purpose,
            ]);
            return false;
        }

        $isValid = password_verify($code, $hashedOtp);

        if ($isValid) {
            // Remove OTP from cache
            Cache::forget($cacheKey);
            
            // Store recent verification flag
            $recentKey = $this->getRecentVerificationCacheKey($user->id, $purpose);
            Cache::put($recentKey, true, now()->addMinutes(self::RECENT_VERIFICATION_TTL_MINUTES));

            Log::info('Step-up OTP verified successfully', [
                'user_id' => $user->id,
                'purpose' => $purpose,
            ]);
        } else {
            Log::warning('Step-up OTP verification failed - invalid code', [
                'user_id' => $user->id,
                'purpose' => $purpose,
            ]);
        }

        return $isValid;
    }

    public function isRecentlyVerified(User $user, string $purpose): bool
    {
        $recentKey = $this->getRecentVerificationCacheKey($user->id, $purpose);
        return (bool) Cache::get($recentKey, false);
    }

    public function clearRecentVerification(User $user, string $purpose): void
    {
        $recentKey = $this->getRecentVerificationCacheKey($user->id, $purpose);
        Cache::forget($recentKey);
    }

    public function isStepUpRequired(User $user, string $action): bool
    {
        // Check if user has recently verified for this action
        if ($this->isRecentlyVerified($user, $action)) {
            return false;
        }

        // Define actions that require step-up OTP
        $stepUpActions = [
            self::PURPOSE_RECTOR_APPROVAL,
            self::PURPOSE_SENSITIVE_ACTION,
        ];

        return in_array($action, $stepUpActions, true);
    }

    private function generateOtp(): string
    {
        return str_pad((string) random_int(0, 10 ** self::OTP_LENGTH - 1), self::OTP_LENGTH, '0', STR_PAD_LEFT);
    }

    private function getOtpCacheKey(int $userId, string $purpose): string
    {
        return "stepup_otp:{$userId}:{$purpose}";
    }

    private function getRecentVerificationCacheKey(int $userId, string $purpose): string
    {
        return "stepup_verified:{$userId}:{$purpose}";
    }

    private function sendOtp(User $user, string $code, string $purpose, string $channel): void
    {
        if ($channel === 'sms' && $user->phone) {
            $this->sendSmsOtp($user->phone, $code, $purpose);
        } else {
            // In development/testing, just log the OTP
            Log::info('Step-up OTP generated', [
                'user_id' => $user->id,
                'phone' => $user->phone,
                'code' => $code,
                'purpose' => $purpose,
                'channel' => $channel,
            ]);
        }
    }

    private function sendSmsOtp(string $phone, string $code, string $purpose): void
    {
        $apiKey = config('services.msg91.key');
        
        if (!$apiKey) {
            Log::warning('MSG91 API key not configured, skipping SMS send', [
                'phone' => $phone,
                'purpose' => $purpose,
            ]);
            return;
        }

        // TODO: Implement actual MSG91 SMS sending
        // For now, just log the action
        Log::info('Step-up OTP SMS would be sent', [
            'phone' => $phone,
            'code' => $code,
            'purpose' => $purpose,
            'api_key_configured' => !empty($apiKey),
        ]);
    }
}
