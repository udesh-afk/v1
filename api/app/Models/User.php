<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;
use Filament\Panel;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens;

    use HasFactory;
    use HasRoles;
    use Notifiable;

    protected $fillable = [
        'tenant_id',
        'phone',
        'name',
        'email',
        'password',
        'kind',
        'archived',
        'archived_at',
    ];

    protected $casts = [
        'archived' => 'boolean',
        'archived_at' => 'datetime',
        'password' => 'hashed',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function student(): HasOne
    {
        return $this->hasOne(Student::class);
    }

    public function roomAllocation(): HasMany
    {
        return $this->hasMany(RoomAllocation::class, 'student_id');
    }

    public function staffHostels()
    {
        return $this->belongsToMany(\App\Models\Hostel::class, 'staff_assignments')
            ->withPivot(['assigned_at','revoked_at'])
            ->wherePivotNull('revoked_at');
    }

    public function tenantRelation()
    {
        return $this->belongsTo(\App\Models\Tenant::class, 'tenant_id');
    }

    public function canAccessPanel(Panel $panel): bool
    {
        // Normalize kinds/roles for safety
        $kind = strtolower((string) $this->kind);
        $isSuper = $this->hasRole('Super Admin');

        return match ($panel->getId()) {
            'admin' => $isSuper, // only Super Admin
            'campus-manager' => $isSuper || $kind === 'campus_manager' || $this->hasRole('Campus Manager') || $this->hasRole('Rector'),
            default => false,
        };
    }
}
