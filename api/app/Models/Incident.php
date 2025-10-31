<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Incident extends Model
{
    use HasFactory;

    protected $fillable = [
        // 'tenant_id', // REMOVED - automatic isolation
'hostel_id',
        'type',
        'student_id',
        'note',
        'status',
        'opened_by',
        'opened_at',
        'closed_by',
        'closed_at',
        'closure_note',
        'metadata',
    ];

    protected $casts = [
        'opened_at' => 'datetime',
        'closed_at' => 'datetime',
        'metadata' => 'array',
    ];

    /**
     * Get the tenant this model belongs to.
     * With database-per-tenant, tenant context is automatic.
     */
    public function tenant(): ?\App\Models\Tenant
    {
        return tenancy()->tenant;
    }

    public function hostel(): BelongsTo
    {
        return $this->belongsTo(Hostel::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function opener(): BelongsTo
    {
        return $this->belongsTo(User::class, 'opened_by');
    }

    public function closer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by');
    }

    /**
     * Incident types
     */
    public const TYPE_LATE_RETURN = 'LateReturn';
    public const TYPE_MISSED_ATTENDANCE = 'MissedAttendance';
    public const TYPE_EMERGENCY_EXIT = 'EmergencyExit';
    public const TYPE_SECURITY = 'Security';

    /**
     * Close the incident
     */
    public function close(int $closedBy, string $closureNote): void
    {
        $this->update([
            'status' => 'Closed',
            'closed_by' => $closedBy,
            'closed_at' => now(),
            'closure_note' => $closureNote,
        ]);
    }

    /**
     * Check if incident is open
     */
    public function isOpen(): bool
    {
        return $this->status === 'Open';
    }

    /**
     * Check if incident is closed
     */
    public function isClosed(): bool
    {
        return $this->status === 'Closed';
    }
}

