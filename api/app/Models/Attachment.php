<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Attachment extends Model
{
    use HasFactory;

    protected $fillable = [
        // 'tenant_id', // REMOVED - automatic isolation
'user_id',
        'filename',
        'mime_type',
        'size',
        'key',
        'status',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
        'size' => 'integer',
    ];

    /**
     * Get the tenant this model belongs to.
     * With database-per-tenant, tenant context is automatic.
     */
    public function tenant(): ?\App\Models\Tenant
    {
        return tenancy()->tenant;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function notices(): BelongsToMany
    {
        return $this->belongsToMany(Notice::class, 'notice_attachments')
            ->withTimestamps();
    }

    public function tickets(): BelongsToMany
    {
        return $this->belongsToMany(\App\Domain\Tickets\Models\Ticket::class, 'ticket_attachments')
            ->withTimestamps();
    }
}
