<?php

namespace App\Domain\GuestEntries\Models;

use App\Models\Hostel;
use App\Models\Student;
use App\Models\Tenant;
use Database\Factories\Domain\GuestEntries\GuestEntryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class GuestEntry extends Model
{
    use HasFactory;

    protected static function newFactory()
    {
        return GuestEntryFactory::new();
    }

    protected $fillable = [
        'student_id',
        'hostel_id',
        'unique_id',
        'title',
        'description',
        'guests',
        'primary_contact_mobile',
        'visit_date',
        'check_in_time',
        'check_out_time',
        'purpose_to_visit',
        'status',
        'rejection_reason',
        'approved_by',
        'approved_at',
        'submitted_at',
        'idempotency_key',
    ];

    protected $casts = [
        'guests' => 'array',
        'visit_date' => 'date',
        'check_in_time' => 'string', // Stored as time string (HH:mm)
        'check_out_time' => 'string', // Stored as time string (HH:mm)
        'approved_at' => 'datetime',
        'submitted_at' => 'datetime',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($guestEntry) {
            if (empty($guestEntry->unique_id)) {
                $guestEntry->unique_id = 'GST-' . strtoupper(Str::random(8));
            }
            if (empty($guestEntry->title)) {
                $guestEntry->title = 'Parents Visit';
            }
            if (empty($guestEntry->submitted_at)) {
                $guestEntry->submitted_at = now();
            }
        });
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function hostel(): BelongsTo
    {
        return $this->belongsTo(Hostel::class);
    }
}

