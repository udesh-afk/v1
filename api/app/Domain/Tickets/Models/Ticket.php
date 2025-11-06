<?php

namespace App\Domain\Tickets\Models;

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
        'tenant_id',      // Required for RLS in shared database
        'title',
        'description',
        'category',
        'priority',
        'status',
        'location',
        'due_date',
        'tags',
        'created_by',
        'assigned_to',
    ];

    protected $casts = [
        'tags' => 'array',
        'due_date' => 'datetime',
    ];

    // Relationships
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    // Note: Migration schema doesn't include hostel_id column
    // If hostel relationship is needed, it should be added via a separate migration

    // Note: Migration schema uses created_by and assigned_to, not reporter_student_id/reporter_user_id
    // If reporter relationships are needed, they should be added via a separate migration

    public function assigneeUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function createdByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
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
        if (! $this->due_date) {
            return true;
        }

        return now()->lte($this->due_date);
    }

    public function isBreached(): bool
    {
        return ! $this->isWithinSla();
    }

    public function getReporterNameAttribute(): string
    {
        // Use created_by relationship since reporter fields don't exist in migration
        return $this->createdByUser?->name ?? 'Unknown';
    }

    public function getReporterTypeAttribute(): string
    {
        // Use created_by relationship since reporter fields don't exist in migration
        return $this->createdByUser ? 'user' : 'unknown';
    }

    // Scopes
    public function scopeMine($query, User $user)
    {
        return $query->where(function ($q) use ($user) {
            $q->where('created_by', $user->id)
                ->orWhere('assigned_to', $user->id);
        });
    }

    // Note: Migration schema doesn't include hostel_id column
    // If hostel filtering is needed, it should be added via a separate migration
    // public function scopeInHostels($query, array $hostelIds)
    // {
    //     return $query->whereIn('hostel_id', $hostelIds);
    // }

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
            $q->whereNull('due_date')
                ->orWhere('due_date', '>=', now());
        });
    }

    public function scopeBreached($query)
    {
        return $query->where('due_date', '<', now());
    }
}
