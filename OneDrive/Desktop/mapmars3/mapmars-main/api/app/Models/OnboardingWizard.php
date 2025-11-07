<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OnboardingWizard extends Model
{
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'status',
        'payload',
        'ready_checks',
        'summary',
        'completed_at',
    ];

    protected $casts = [
        'payload' => 'array',
        'ready_checks' => 'array',
        'summary' => 'array',
        'completed_at' => 'datetime',
    ];

    protected $attributes = [
        'status' => 'draft',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }
}
