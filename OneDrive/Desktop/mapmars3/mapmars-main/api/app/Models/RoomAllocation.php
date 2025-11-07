<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RoomAllocation extends Model
{
    /** @use HasFactory<\Database\Factories\RoomAllocationFactory> */
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'student_id',
        'room_bed_id',
        'hostel_id',
        'effective_from',
        'effective_to',
        'is_active',
        'note',
    ];

    protected $casts = [
        'effective_from' => 'datetime',
        'effective_to' => 'datetime',
        'is_active' => 'boolean',
    ];

    protected $attributes = [
        'is_active' => true,
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id');
    }

    public function roomBed(): BelongsTo
    {
        return $this->belongsTo(RoomBed::class);
    }

    public function hostel(): BelongsTo
    {
        return $this->belongsTo(Hostel::class);
    }

    public function room()
    {
        return $this->hasOneThrough(
            \App\Models\Room::class,
            \App\Models\RoomBed::class,
            'id', // Foreign key on room_beds table
            'id', // Foreign key on rooms table
            'room_bed_id', // Local key on room_allocations table
            'room_id' // Local key on room_beds table
        );
    }
}
