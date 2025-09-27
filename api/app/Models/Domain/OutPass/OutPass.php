<?php

namespace App\Models\Domain\OutPass;

use App\Enums\OutPassStatus;
use App\Enums\OutPassType;
use App\Models\Hostel;
use App\Models\Student;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Auth;

class OutPass extends Model
{
    /** @use HasFactory<\Database\Factories\Domain\OutPass\OutPassFactory> */
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'student_id',
        'hostel_id',
        'reason',
        'overnight',
        'status',
        'requested_at',
        'decided_at',
        'valid_until',
        'note',
        'idempotency_key',
        'decision_by',
    ];

    protected $casts = [
        'reason' => OutPassType::class,
        'status' => OutPassStatus::class,
        'overnight' => 'boolean',
        'requested_at' => 'datetime',
        'decided_at' => 'datetime',
        'valid_until' => 'datetime',
    ];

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

    public function histories(): HasMany
    {
        return $this->hasMany(OutPassHistory::class);
    }

    public function recordHistory(?OutPassStatus $from, OutPassStatus $to, ?string $note = null, ?int $actorId = null, ?string $label = null, ?string $description = null): void
    {
        $this->histories()->create([
            'tenant_id' => $this->tenant_id,
            'acted_by' => $actorId ?? Auth::id(),
            'from_status' => $from?->value,
            'to_status' => $to->value,
            'note' => $note,
            'timeline_label' => $label,
            'timeline_description' => $description,
            'changed_at' => now(),
        ]);
    }
}
