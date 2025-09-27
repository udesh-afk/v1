<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LaundryRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'campus_id',
        'hostel_id',
        'student_id',
        'laundry_cycle_id',
        'service_type',
        'status',
        'bag_count',
        'requested_at',
        'ready_at',
        'completed_at',
        'special_instructions',
        'metadata',
    ];

    protected $casts = [
        'requested_at' => 'datetime',
        'ready_at' => 'datetime',
        'completed_at' => 'datetime',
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

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function cycle(): BelongsTo
    {
        return $this->belongsTo(LaundryCycle::class, 'laundry_cycle_id');
    }
}
