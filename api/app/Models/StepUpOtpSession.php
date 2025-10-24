<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Carbon\Carbon;

class StepUpOtpSession extends Model
{
    protected $fillable = [
        'session_id',
        'user_id',
        'phone_number',
        'otp_code',
        'expires_at',
        'verified',
        'verified_at',
        'action_type',
        'metadata',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'verified_at' => 'datetime',
        'verified' => 'boolean',
        'metadata' => 'array',
    ];

    protected $hidden = [
        'otp_code',
    ];

    /**
     * Get the user that owns the step-up OTP session.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Check if the session is expired.
     */
    public function isExpired(): bool
    {
        return $this->expires_at->isPast();
    }

    /**
     * Check if the session is verified.
     */
    public function isVerified(): bool
    {
        return $this->verified && $this->verified_at !== null;
    }

    /**
     * Mark the session as verified.
     */
    public function markAsVerified(): void
    {
        $this->update([
            'verified' => true,
            'verified_at' => now(),
        ]);
    }

    /**
     * Generate a new session ID.
     */
    public static function generateSessionId(): string
    {
        return 'stepup_' . uniqid() . '_' . time();
    }

    /**
     * Generate a 6-digit OTP code.
     */
    public static function generateOtpCode(): string
    {
        return str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    /**
     * Create a new step-up OTP session.
     */
    public static function createSession(
        int $userId,
        string $phoneNumber,
        string $actionType = null,
        array $metadata = []
    ): self {
        return self::create([
            'session_id' => self::generateSessionId(),
            'user_id' => $userId,
            'phone_number' => $phoneNumber,
            'otp_code' => self::generateOtpCode(),
            'expires_at' => now()->addMinutes(10), // 10 minutes expiry
            'action_type' => $actionType,
            'metadata' => $metadata,
        ]);
    }
}
