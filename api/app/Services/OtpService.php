<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class OtpService
{
    public function start(int $userId, string $purpose, string $channel, string $to): string
    {
        $code = (string) random_int(100000, 999999);
        $key = $this->cacheKey($userId, $purpose);
        Cache::put($key, password_hash($code, PASSWORD_BCRYPT), now()->addMinutes(5));

        if ($channel === 'sms' && ($api = config('services.msg91.key'))) {
            // Minimal MSG91 SMS (Transactional Template required on DLT)
            // Pseudo-call: replace with your MSG91 client wrapper
            Log::info('MSG91 send', compact('to','purpose'));
        } else {
            Log::info('OTP noop', compact('userId','purpose','code'));
        }

        return $code; // return only in non-prod; hide in prod
    }

    public function verify(int $userId, string $purpose, string $code): bool
    {
        $hash = Cache::get($this->cacheKey($userId, $purpose));
        if (! $hash) return false;
        $ok = password_verify($code, $hash);
        if ($ok) {
            Cache::forget($this->cacheKey($userId, $purpose));
            Cache::put($this->recentKey($userId, $purpose), 1, now()->addMinutes(10));
        }
        return $ok;
    }

    public function recentlyVerified(int $userId, string $purpose): bool
    {
        return (bool) Cache::get($this->recentKey($userId, $purpose), false);
    }

    private function cacheKey(int $userId, string $purpose): string { return "otp:$userId:$purpose"; }
    private function recentKey(int $userId, string $purpose): string { return "otpok:$userId:$purpose"; }
}
