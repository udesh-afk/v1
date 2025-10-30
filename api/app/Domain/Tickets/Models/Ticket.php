<?php

namespace App\Domain\Tickets\Models;

use App\Models\Hostel;
use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Ticket extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        // In tenant DB, no tenant_id column by design (isolation by connection)
        'hostel_id',
        'category',
        'priority',
        'status',
        'reporter_student_id',
        'reporter_user_id',
        'assignee_user_id',
        'title',
        'description',
        'photos',
        'sla_due_at',
        'closed_at',
        'created_by_user_id',
        'updated_by_user_id',
    ];

    protected $casts = [
        'photos' => 'array',
        'sla_due_at' => 'datetime',
        'closed_at' => 'datetime',
    ];

    // Relationships
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function hostel(): BelongsTo
    {
        return $this->belongsTo(Hostel::class);
    }

    public function reporterStudent(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'reporter_student_id');
    }

    public function reporterUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reporter_user_id');
    }

    public function assigneeUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_user_id');
    }

    public function createdByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    public function updatedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by_user_id');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(TicketComment::class)->orderBy('created_at');
    }

    // Helper methods
    public function canTransitionTo(string $nextStatus): bool
    {
        $allowedTransitions = [
            'open' => ['in_progress', 'on_hold', 'closed'],
            'in_progress' => ['on_hold', 'resolved', 'closed'],
            'on_hold' => ['in_progress', 'closed'],
            'resolved' => ['closed', 'open'],
            'closed' => ['open'],
        ];

        return in_array($nextStatus, $allowedTransitions[$this->status] ?? []);
    }

    public function getAllowedTransitions(): array
    {
        $allowedTransitions = [
            'open' => ['in_progress', 'on_hold', 'closed'],
            'in_progress' => ['on_hold', 'resolved', 'closed'],
            'on_hold' => ['in_progress', 'closed'],
            'resolved' => ['closed', 'open'],
            'closed' => ['open'],
        ];

        return $allowedTransitions[$this->status] ?? [];
    }

    public function isWithinSla(): bool
    {
        if (! $this->sla_due_at) {
            return true;
        }

        return now()->lte($this->sla_due_at);
    }

    public function isBreached(): bool
    {
        return ! $this->isWithinSla();
    }

    public function getReporterNameAttribute(): string
    {
        if ($this->reporterStudent) {
            return $this->reporterStudent->user->name ?? 'Unknown Student';
        }

        if ($this->reporterUser) {
            return $this->reporterUser->name ?? 'Unknown User';
        }

        return 'Unknown';
    }

    public function getReporterTypeAttribute(): string
    {
        if ($this->reporterStudent) {
            return 'student';
        }

        if ($this->reporterUser) {
            return 'staff';
        }

        return 'unknown';
    }

    // Scopes
    public function scopeMine($query, User $user)
    {
        return $query->where(function ($q) use ($user) {
            $q->where('reporter_student_id', function ($subQuery) use ($user) {
                $subQuery->select('id')
                    ->from('students')
                    ->where('user_id', $user->id);
            })
            ->orWhere('reporter_user_id', $user->id)
            ->orWhere('assignee_user_id', $user->id);
        });
    }

    public function scopeInHostels($query, array $hostelIds)
    {
        return $query->whereIn('hostel_id', $hostelIds);
    }

    public function scopeByStatus($query, array $statuses)
    {
        return $query->whereIn('status', $statuses);
    }

    public function scopeByCategory($query, array $categories)
    {
        return $query->whereIn('category', $categories);
    }

    public function scopeByPriority($query, array $priorities)
    {
        return $query->whereIn('priority', $priorities);
    }

    public function scopeSearch($query, string $search)
    {
        return $query->where('title', 'like', "%{$search}%")
            ->orWhere('description', 'like', "%{$search}%");
    }

    public function scopeWithinSla($query)
    {
        return $query->where(function ($q) {
            $q->whereNull('sla_due_at')
                ->orWhere('sla_due_at', '>=', now());
        });
    }

    public function scopeBreached($query)
    {
        return $query->where('sla_due_at', '<', now());
    }
}
