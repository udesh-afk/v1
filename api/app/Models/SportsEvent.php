<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SportsEvent extends Model
{
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'campus_id',
        'hostel_id',
        'sport',
        'name',
        'scheduled_at',
        'venue',
        'status',
        'capacity',
        'metadata',
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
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

    public function enrollments(): HasMany
    {
        return $this->hasMany(SportsEnrollment::class);
    }
}
