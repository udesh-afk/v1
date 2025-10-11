<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

class Notice extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        // 'tenant_id', // REMOVED - automatic isolation
'campus_id',
        'hostel_id',
        'title',
        'body',
        'status',
        'audience',
        'channels',
        'publish_at',
        'published_at',
        'expires_at',
    ];

    protected $casts = [
        'channels' => 'array',
        'publish_at' => 'datetime',
        'published_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    /**
     * Get the tenant this model belongs to.
     * With database-per-tenant, tenant context is automatic.
     */
    public function tenant(): ?\App\Models\Tenant
    {
        return tenancy()->tenant;
    }

    public function campus(): BelongsTo
    {
        return $this->belongsTo(Campus::class);
    }

    public function hostel(): BelongsTo
    {
        return $this->belongsTo(Hostel::class);
    }

    public function attachments(): BelongsToMany
    {
        return $this->belongsToMany(Attachment::class, 'notice_attachments')
            ->withTimestamps();
    }

    /**
     * Check if notice is active (published and within date range)
     */
    public function isActive(): bool
    {
        if ($this->status !== 'published') {
            return false;
        }

        $now = now();
        $publishAt = $this->publish_at ?? $this->published_at;
        $expiresAt = $this->expires_at;

        // Must be published after publish_at
        if ($publishAt && $now->lt($publishAt)) {
            return false;
        }

        // Must not be expired
        if ($expiresAt && $now->gte($expiresAt)) {
            return false;
        }

        return true;
    }

    /**
     * Publish the notice immediately
     */
    public function publish(): bool
    {
        $this->status = 'published';
        $this->published_at = now();
        $this->publish_at = now();

        return $this->save();
    }

    /**
     * Schedule the notice for future publication
     */
    public function scheduleFor(Carbon $publishAt): bool
    {
        $this->status = 'scheduled';
        $this->publish_at = $publishAt;

        return $this->save();
    }

    /**
     * Get the effective audience for this notice
     */
    public function getEffectiveAudience(): array
    {
        $audience = [$this->audience];

        // Add specific hostel if specified
        if ($this->hostel_id) {
            $audience[] = 'hostel_' . $this->hostel_id;
        }

        // Add campus if specified
        if ($this->campus_id) {
            $audience[] = 'campus_' . $this->campus_id;
        }

        return array_unique($audience);
    }

    /**
     * Check if notice should be sent via push notification
     */
    public function shouldSendPush(): bool
    {
        return in_array('push', $this->channels ?? []);
    }

    /**
     * Check if notice should be sent via email
     */
    public function shouldSendEmail(): bool
    {
        return in_array('email', $this->channels ?? []);
    }
}
