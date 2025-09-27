<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SportsEquipmentLoan extends Model
{
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'student_id',
        'item_name',
        'checked_out_at',
        'due_at',
        'returned_at',
        'condition_notes',
        'metadata',
    ];

    protected $casts = [
        'checked_out_at' => 'datetime',
        'due_at' => 'datetime',
        'returned_at' => 'datetime',
        'metadata' => 'array',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
