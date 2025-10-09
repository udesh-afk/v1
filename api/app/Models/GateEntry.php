<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GateEntry extends Model
{
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'campus_id',
        'hostel_id',
        'guard_id',
        'student_id',
        'event',
        'occurred_at',
        'source',
        'was_offline',
        'synced_at',
        'notes',
        'metadata',
        'client_reference',
    ];

    protected $casts = [
        'occurred_at' => 'datetime',
        'synced_at' => 'datetime',
        'was_offline' => 'boolean',
        'metadata' => 'array',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function campus(): BelongsTo
    {
        return $this->belongsTo(Campus::class);
    }

    public function hostel(): BelongsTo
    {
        return $this->belongsTo(Hostel::class);
    }

    public function guardUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'guard_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
