<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Crypt;

class OfflineAction extends Model
{
    protected $fillable = [
        'action_id',
        'tenant_id',
        'user_id',
        'action_type',
        'action_data',
        'device_id',
        'status',
        'retry_count',
        'queued_at',
        'processed_at',
        'failed_at',
        'error_message',
        'metadata',
    ];

    protected $casts = [
        'action_data' => 'array',
        'metadata' => 'array',
        'queued_at' => 'datetime',
        'processed_at' => 'datetime',
        'failed_at' => 'datetime',
    ];

    /**
     * Get the tenant that owns the offline action.
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    /**
     * Get the user that owns the offline action.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Generate a new action ID.
     */
    public static function generateActionId(): string
    {
        return 'action_' . uniqid() . '_' . time();
    }

    /**
     * Encrypt action data before storing.
     */
    public function setActionDataAttribute($value): void
    {
        $this->attributes['action_data'] = Crypt::encryptString(json_encode($value));
    }

    /**
     * Decrypt action data when retrieving.
     */
    public function getActionDataAttribute($value): array
    {
        return json_decode(Crypt::decryptString($value), true);
    }

    /**
     * Create a new offline action.
     */
    public static function createAction(
        string $tenantId,
        int $userId,
        string $actionType,
        array $actionData,
        string $deviceId = null,
        array $metadata = []
    ): self {
        return self::create([
            'action_id' => self::generateActionId(),
            'tenant_id' => $tenantId,
            'user_id' => $userId,
            'action_type' => $actionType,
            'action_data' => $actionData,
            'device_id' => $deviceId,
            'status' => 'pending',
            'queued_at' => now(),
            'metadata' => $metadata,
        ]);
    }

    /**
     * Mark the action as processing.
     */
    public function markAsProcessing(): void
    {
        $this->update(['status' => 'processing']);
    }

    /**
     * Mark the action as completed.
     */
    public function markAsCompleted(): void
    {
        $this->update([
            'status' => 'completed',
            'processed_at' => now(),
        ]);
    }

    /**
     * Mark the action as failed.
     */
    public function markAsFailed(string $errorMessage): void
    {
        $this->update([
            'status' => 'failed',
            'failed_at' => now(),
            'error_message' => $errorMessage,
            'retry_count' => $this->retry_count + 1,
        ]);
    }

    /**
     * Reset the action for retry.
     */
    public function resetForRetry(): void
    {
        $this->update([
            'status' => 'pending',
            'error_message' => null,
        ]);
    }

    /**
     * Get pending actions for processing.
     */
    public static function getPendingActions(string $tenantId = null, int $limit = 100): \Illuminate\Database\Eloquent\Collection
    {
        $query = self::where('status', 'pending')
            ->where('queued_at', '<=', now())
            ->orderBy('queued_at', 'asc');

        if ($tenantId) {
            $query->where('tenant_id', $tenantId);
        }

        return $query->limit($limit)->get();
    }

    /**
     * Get failed actions that can be retried.
     */
    public static function getRetryableActions(string $tenantId = null, int $maxRetries = 3): \Illuminate\Database\Eloquent\Collection
    {
        $query = self::where('status', 'failed')
            ->where('retry_count', '<', $maxRetries)
            ->where('failed_at', '<=', now()->subMinutes(5)) // Wait 5 minutes before retry
            ->orderBy('failed_at', 'asc');

        if ($tenantId) {
            $query->where('tenant_id', $tenantId);
        }

        return $query->get();
    }

    /**
     * Get action statistics for a tenant.
     */
    public static function getActionStats(string $tenantId, int $days = 30): array
    {
        $startDate = now()->subDays($days);
        
        return [
            'total_actions' => self::where('tenant_id', $tenantId)
                ->where('queued_at', '>=', $startDate)
                ->count(),
            'completed_actions' => self::where('tenant_id', $tenantId)
                ->where('queued_at', '>=', $startDate)
                ->where('status', 'completed')
                ->count(),
            'failed_actions' => self::where('tenant_id', $tenantId)
                ->where('queued_at', '>=', $startDate)
                ->where('status', 'failed')
                ->count(),
            'pending_actions' => self::where('tenant_id', $tenantId)
                ->where('queued_at', '>=', $startDate)
                ->where('status', 'pending')
                ->count(),
        ];
    }
}
