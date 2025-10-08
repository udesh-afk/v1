<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'user_id',
        'hostel_id',
        'map_student_id',
        'student_uid',
        'roll_no',
        'program',
        'year_of_study',
        'admission_year',
        'guardian',
        'medical_notes',
        'correspondence_address',
    ];

    protected $casts = [
        'guardian' => 'encrypted:array', // PII - encrypted at rest
        'medical_notes' => 'encrypted:array', // PHI - encrypted at rest
        'correspondence_address' => 'array',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function roomAllocations(): HasMany
    {
        return $this->hasMany(RoomAllocation::class, 'student_id', 'user_id');
    }
}
