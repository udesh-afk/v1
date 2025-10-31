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
use Filament\Models\Contracts\FilamentUser;
use Illuminate\Support\Collection;

/**
 * User Model (Central Database)
 *
 * These records live in the central database and are scoped by tenant_id.
 * Tenant-specific databases may also contain user-like tables for mobile apps,
 * but provisioning and admin flows rely on this central model.
 */
class User extends Authenticatable implements FilamentUser
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens;
    use HasFactory;
    use HasRoles;
    use Notifiable;
    // NOTE: NO TenantScoped trait needed - isolation is automatic by database

    /**
     * The database connection that should be used by the model.
     * 
     * Users are ALWAYS in the central database, even when tenancy is active.
     * Use default connection (pgsql in production, sqlite in local dev)
     */
    protected $connection = null; // Will use DB_CONNECTION from .env

    protected $fillable = [
        'tenant_id',
        'phone',
        'username',
        'name',
        'email',
        'password',
        'kind',
        'profile_photo_path',
        'gender',
        'dob',
        'id_type',
        'id_number',
        'address',
        'status',
        'date_of_joining',
        'emergency_contact_name',
        'emergency_contact_phone',
        'archived',
        'archived_at',
    ];

    protected $casts = [
        'tenant_id' => 'string',
        'address' => 'array',
        'dob' => 'date',
        'date_of_joining' => 'date',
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

    public function canAccessPanel(Panel $panel): bool
    {
        // Normalize kinds/roles for safety
        $kind = strtolower((string) $this->kind);
        $isSuper = $this->hasRole('Super Admin');

        return match ($panel->getId()) {
            'admin' => $isSuper, // only Super Admin
            'campus-manager' => $isSuper || $kind === 'campus_manager' || $this->hasRole('Campus Manager'),
            'rector' => $isSuper || $this->hasRole('Rector'),
            'college-mgmt' => $isSuper || $this->hasRole('College Management') || $this->hasRole('College Mgmt'),
            default => false,
        };
    }

    /**
     * Filament multi-tenant helper expected by Filament\FilamentManager.
     * Our users belong to exactly one tenant via `tenant_id` in the central DB,
     * so return a collection with that single tenant.
     */
    public function getTenants(): Collection
    {
        $tenant = $this->tenant()->first();
        return collect($tenant ? [$tenant] : []);
    }
}
