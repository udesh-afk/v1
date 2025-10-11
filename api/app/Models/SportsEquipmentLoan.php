<?php

namespace App\Models;

use App\Enums\SportsEquipmentLoanStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SportsEquipmentLoan extends Model
{
    use HasFactory;

    protected $fillable = [
        // 'tenant_id', // REMOVED - automatic isolation
'student_id',
        'item_name',
        'item_description',
        'quantity',
        'checked_out_at',
        'due_at',
        'returned_at',
        'condition_notes',
        'return_condition_notes',
        'status',
        'metadata',
    ];

    protected $casts = [
        'checked_out_at' => 'datetime',
        'due_at' => 'datetime',
        'returned_at' => 'datetime',
        'metadata' => 'array',
        'status' => SportsEquipmentLoanStatus::class,
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    // Lifecycle methods
    public function isActive(): bool
    {
        return $this->status->isActive();
    }

    public function isCompleted(): bool
    {
        return $this->status->isCompleted();
    }

    public function isFailed(): bool
    {
        return $this->status->isFailed();
    }

    public function isOverdue(): bool
    {
        return $this->isActive() && $this->due_at && now()->isAfter($this->due_at);
    }

    public function getDaysOverdue(): int
    {
        if (!$this->isOverdue()) {
            return 0;
        }

        return $this->due_at->diffInDays(now());
    }

    public function getDaysUntilDue(): int
    {
        if (!$this->isActive() || !$this->due_at) {
            return 0;
        }

        return now()->diffInDays($this->due_at, false);
    }

    public function markAsReturned(?string $conditionNotes = null): bool
    {
        $this->returned_at = now();
        $this->return_condition_notes = $conditionNotes;
        $this->status = SportsEquipmentLoanStatus::RETURNED;
        return $this->save();
    }

    public function markAsLost(?string $notes = null): bool
    {
        $this->status = SportsEquipmentLoanStatus::LOST;
        
        if ($notes) {
            $this->condition_notes = ($this->condition_notes ?? '') . "\nLost: " . $notes;
        }
        
        return $this->save();
    }

    public function extendDueDate(\DateTime $newDueDate, ?string $reason = null): bool
    {
        if (!$this->isActive()) {
            return false;
        }

        $this->due_at = $newDueDate;
        
        if ($reason) {
            $this->condition_notes = ($this->condition_notes ?? '') . "\nExtended: " . $reason;
        }
        
        return $this->save();
    }

    public function getLoanDuration(): ?int
    {
        if (!$this->checked_out_at || !$this->returned_at) {
            return null;
        }

        return $this->checked_out_at->diffInMinutes($this->returned_at);
    }

    public function getExpectedDuration(): ?int
    {
        if (!$this->checked_out_at || !$this->due_at) {
            return null;
        }

        return $this->checked_out_at->diffInMinutes($this->due_at);
    }
}
