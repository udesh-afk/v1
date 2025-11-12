<?php

namespace App\Domain\Leaves\Models;

use App\Models\Hostel;
use App\Models\Student;
use App\Models\Tenant;
use Database\Factories\Domain\Leaves\LeaveFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Leave extends Model
{
    use HasFactory;

    protected static function newFactory()
    {
        return LeaveFactory::new();
    }

    protected $fillable = [
        'tenant_id',
        'student_id',
        'hostel_id',
        'unique_id',
        'title',
        'description',
        'reason_for_leave',
        'from_date',
        'to_date',
        'emergency_contact',
        'status',
        'rejection_reason',
        'approved_by',
        'approved_at',
        'submitted_at',
        'idempotency_key',
    ];

    protected $casts = [
        'from_date' => 'date',
        'to_date' => 'date',
        'approved_at' => 'datetime',
        'submitted_at' => 'datetime',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($leave) {
            if (empty($leave->unique_id)) {
                $leave->unique_id = 'LEV-' . strtoupper(Str::random(8));
            }
            if (empty($leave->submitted_at)) {
                $leave->submitted_at = now();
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

