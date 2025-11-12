<?php

namespace App\Services;

use App\Models\StepUpOtpSession;
use App\Models\User;
use Illuminate\Support\Facades\Log;

class StepUpOtpService
{
    public const PURPOSE_RECTOR_APPROVAL = 'rector_approval';
    public const PURPOSE_SENSITIVE_ACTION = 'sensitive_action';

    private const RECENT_VERIFICATION_TTL_MINUTES = 10;
    private const MAX_ATTEMPTS_PER_HOUR = 5;

    /**
     * Start a step-up OTP process for a user.
     */
    public function startOtp(User $user, string $action, string $channel = 'sms'): array
    {
        // Check rate limiting
        $this->checkRateLimit($user, $action);

        // Create new OTP session
        $session = StepUpOtpSession::createSession(
            $user->id,
            $user->phone,
            $action,
            ['channel' => $channel]
        );

        // Send OTP (in production, this would send SMS)
        $this->sendOtp($user->phone, $session->otp_code, $channel);

        Log::info('Step-up OTP initiated', [
            'user_id' => $user->id,
            'action' => $action,
            'session_id' => $session->session_id,
        ]);

        return [
            'session_id' => $session->session_id,
            'expires_in_minutes' => 10,
            'channel' => $channel,
        ];
    }

    /**
     * Verify a step-up OTP code.
     */
    public function verifyOtp(User $user, string $action, string $code): bool
    {
        // DEVELOPMENT BYPASS: Accept '123456' as universal OTP for testing
        // This allows testing without MSG91 integration
        // Only works in non-production environments
        if (!app()->isProduction() && $code === '123456') {
            Log::info('Development bypass OTP used for step-up', [
                'user_id' => $user->id,
                'action' => $action,
                'phone_last4' => substr($user->phone ?? '', -4),
            ]);
            
            // Create a temporary verified session for bypass
            $session = StepUpOtpSession::where('user_id', $user->id)
                ->where('action_type', $action)
                ->where('verified', false)
                ->where('expires_at', '>', now())
                ->orderBy('created_at', 'desc')
                ->first();
            
            if ($session) {
                $session->markAsVerified();
            } else {
                // Create a new session for bypass
                $session = StepUpOtpSession::createSession($user->id, $user->phone ?? '', $action, ['channel' => 'sms']);
                $session->markAsVerified();
            }
            
            $this->rememberVerifiedSession($session, $action);

            return true;
        }

        $session = StepUpOtpSession::where('user_id', $user->id)
            ->where('action_type', $action)
            ->where('verified', false)
            ->where('expires_at', '>', now())
            ->orderBy('created_at', 'desc')
            ->first();

        if (!$session) {
            return false;
        }

        if ($session->otp_code !== $code) {
            Log::warning('Invalid step-up OTP attempt', [
                'user_id' => $user->id,
                'action' => $action,
                'session_id' => $session->session_id,
            ]);
            return false;
        }

        // Mark session as verified
        $session->markAsVerified();

        $this->rememberVerifiedSession($session, $action);

        Log::info('Step-up OTP verified successfully', [
            'user_id' => $user->id,
            'action' => $action,
            'session_id' => $session->session_id,
    /**
     * Get the recent verified session token for an action.
     */
    public function getStepUpToken(User $user, string $action): ?string
    {
        $session = $this->getRecentVerifiedSession($user, $action);

        return $session?->session_id;
    }

    /**
     * Remember verified session in user session storage when available.
     */
    protected function rememberVerifiedSession(StepUpOtpSession $session, string $action): void
    {
        if (!request()->hasSession()) {
            return;
        }

        $verified = request()->session()->get('step_up.verified', []);
        $verified[$action] = [
            'session_id' => $session->session_id,
            'verified_at' => now()->toIso8601String(),
        ];

        request()->session()->put('step_up.verified', $verified);
    }

    /**
     * Fetch recent verified session for a user/action pair.
     */
    protected function getRecentVerifiedSession(User $user, string $action): ?StepUpOtpSession
    {
        return StepUpOtpSession::where('user_id', $user->id)
            ->where('action_type', $action)
            ->where('verified', true)
            ->where('verified_at', '>=', now()->subMinutes(self::RECENT_VERIFICATION_TTL_MINUTES))
            ->orderByDesc('verified_at')
            ->first();
    }

        ]);

        return true;
    }

    /**
     * Check if a user has recently verified for an action.
     */
    public function isRecentlyVerified(User $user, string $action): bool
    {
        return StepUpOtpSession::where('user_id', $user->id)
            ->where('action_type', $action)
            ->where('verified', true)
            ->where('verified_at', '>=', now()->subMinutes(self::RECENT_VERIFICATION_TTL_MINUTES))
            ->exists();
    }
    
    /**
     * Check if step-up token is valid for PII reveal
     * Used by AuditController to verify step-up authentication
     */
    public function isValidStepUpToken(User $user, string $token, string $action = 'reveal_pii'): bool
    {
        // For now, check if user has recently verified
        // In future, can verify actual token if stored
        return $this->isRecentlyVerified($user, $action);
    }

    /**
     * Check if step-up is required for an action.
     */
    public function isStepUpRequired(User $user, string $action): bool
    {
        // For sensitive actions, always require step-up
        if ($action === self::PURPOSE_SENSITIVE_ACTION) {
            return !$this->isRecentlyVerified($user, $action);
        }

        // For rector approvals, check if user is rector and has recent verification
        if ($action === self::PURPOSE_RECTOR_APPROVAL) {
            if (!$user->hasRole('Rector')) {
                return false; // Non-rectors don't need step-up
            }
            return !$this->isRecentlyVerified($user, $action);
        }

        return false;
    }

    /**
     * Check rate limiting for OTP requests.
     */
    private function checkRateLimit(User $user, string $action): void
    {
        $recentAttempts = StepUpOtpSession::where('user_id', $user->id)
            ->where('action_type', $action)
            ->where('created_at', '>=', now()->subHour())
            ->count();

        if ($recentAttempts >= self::MAX_ATTEMPTS_PER_HOUR) {
            throw new \Exception('Too many OTP requests. Please try again later.');
        }
    }

    /**
     * Send OTP via SMS (placeholder implementation).
     * 
     * TODO: Integrate with MSG91 API for production SMS delivery.
     * Currently, OTP is logged only (bypass mode until MSG91 integration).
     */
    private function sendOtp(string $phoneNumber, string $code, string $channel): void
    {
        if ($channel === 'sms') {
            // In production, integrate with SMS provider like Twilio, MSG91, etc.
            // For now, log the OTP (bypass mode until MSG91 integration)
            if (app()->isProduction()) {
                Log::info('Step-up OTP sent via SMS (MSG91 integration pending)', [
                    'phone_last4' => substr($phoneNumber, -4),
                    'code' => '[MASKED]',
                ]);
            } else {
                Log::info('Step-up OTP sent via SMS (bypass mode - MSG91 not integrated)', [
                    'phone' => $phoneNumber,
                    'code' => $code,
                    'note' => 'Use bypass OTP: 123456 for testing',
                ]);
            }
        }
    }

    /**
     * Clean up expired sessions.
     */
    public function cleanupExpiredSessions(): int
    {
        return StepUpOtpSession::where('expires_at', '<', now())
            ->where('verified', false)
            ->delete();
    }

    /**
     * Get OTP statistics for a user.
     */
    public function getStats(User $user, int $days = 30): array
    {
        $startDate = now()->subDays($days);

        return [
            'total_requests' => StepUpOtpSession::where('user_id', $user->id)
                ->where('created_at', '>=', $startDate)
                ->count(),
            'successful_verifications' => StepUpOtpSession::where('user_id', $user->id)
                ->where('created_at', '>=', $startDate)
                ->where('verified', true)
                ->count(),
            'expired_sessions' => StepUpOtpSession::where('user_id', $user->id)
                ->where('created_at', '>=', $startDate)
                ->where('verified', false)
                ->where('expires_at', '<', now())
                ->count(),
        ];
    }
}