<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SportsEnrollment extends Model
{
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'sports_event_id',
        'student_id',
        'status',
        'enrolled_at',
        'attended_at',
        'metadata',
    ];

    protected $casts = [
        'enrolled_at' => 'datetime',
        'attended_at' => 'datetime',
        'metadata' => 'array',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(SportsEvent::class, 'sports_event_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
